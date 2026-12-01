import {
   cancelFrame,
   frame,
   frameData,
   time,
   type ValueAnimationOptions,
} from "motion/react";
import { isScrolling } from "./scrollQuiet";

/*
 * One shared 60 Hz clock for the scene loops (project covers, experience
 * scenes, Focus Areas art) on screens faster than 85 Hz (90 Hz and up).
 *
 * Those loops animate SVG parts, which Chrome cannot hand to the compositor,
 * so it repaints the page for them on every display refresh: 240 times a
 * second on a 240 Hz panel, a full CPU core while Projects is on screen. On
 * the shared clock they update 60 times a second, the rate a 60 Hz screen
 * shows them at. Screens at 85 Hz or less (60 and 75 Hz panels) keep Motion's
 * own frame loop, so nothing changes there, and scrolling, hover and every
 * other animation keep the display's full rate everywhere. While the page is
 * hidden the clock stops, and it starts again when the page is shown.
 *
 * Motion's JS loops join through `transition.driver` (sceneDriver); scene
 * slots step their WAAPI loops on the same ticks with useSceneClock.
 */

type Driver = NonNullable<ValueAnimationOptions["driver"]>;
type Update = Parameters<Driver>[0];

const STEP_MS = 1000 / 60;
// The cut sits at 85 Hz, well clear of 75 Hz: a 75 Hz frame is 13.33 ms, and
// timestamps rounded to 0.1 ms can read it as 13.3 ms, under 1000 / 75.
const HIGH_REFRESH_MS = 1000 / 85;
const SAMPLE_FRAMES = 12;

/* sampling: the display rate is still being measured, and loops started now
   keep Motion's frame loop; clock: a fast screen, loops share the 60 Hz
   clock; frames: 85 Hz or less, loops keep Motion's frame loop for good. */
type ClockMode = "sampling" | "clock" | "frames";
let mode: ClockMode = "sampling";
let decide: (useClock: boolean) => void = () => {};

/* Resolves once the display rate is known; true means the clock is in use. */
export const sceneClockReady = new Promise<boolean>((resolve) => {
   decide = (useClock) => {
      mode = useClock ? "clock" : "frames";
      resolve(useClock);
   };
});

/* True once the display is known to keep Motion's own frame loop. */
export const isSceneClockOff = () => mode === "frames";

// The shortest gap between frames is the refresh interval; load jank only
// makes gaps longer, which errs towards leaving Motion's loop in place.
if (typeof window === "undefined") {
   decide(false);
} else {
   const stamps: number[] = [];
   const sample = (stamp: number) => {
      stamps.push(stamp);
      if (stamps.length <= SAMPLE_FRAMES) {
         requestAnimationFrame(sample);
         return;
      }
      const gaps = stamps.slice(1).map((s, i) => s - stamps[i]);
      decide(Math.min(...gaps) < HIGH_REFRESH_MS);
   };
   requestAnimationFrame(sample);
}

const subscribers = new Map<Update, boolean>();
let timer = 0;
let due = 0;
let tickTime: number | undefined;

const run = () => {
   // Hidden page: stop the chain here; resumeOnShow starts it again.
   if (document.hidden) {
      timer = 0;
      return;
   }
   const now = performance.now();
   due += STEP_MS;
   // fell behind (a long task or a throttled timer): resume from now
   if (due < now) due = now + STEP_MS;
   timer = window.setTimeout(run, due - now);
   tickTime = now;
   // While the page scrolls, the loops hold still (scrollQuiet.ts); the
   // first tick after carries them on from the time that passed.
   if (isScrolling()) {
      tickTime = undefined;
      return;
   }
   for (const [update, keepAlive] of subscribers) {
      if (!keepAlive) subscribers.delete(update);
      update(now);
   }
   tickTime = undefined;
   if (!subscribers.size) {
      window.clearTimeout(timer);
      timer = 0;
   }
};

const startClock = () => {
   due = performance.now() + STEP_MS;
   timer = window.setTimeout(run, STEP_MS);
};

/* Calls `update` on every tick; `keepAlive: false` runs it once. */
export const onSceneTick = (update: Update, keepAlive = true) => {
   subscribers.set(update, keepAlive);
   if (!timer) startClock();
   return () => {
      subscribers.delete(update);
   };
};

// One listener for the page's lifetime: when the page is shown again, the
// chain that run stopped while it was hidden starts over.
const resumeOnShow = () => {
   if (!document.hidden && subscribers.size && !timer) startClock();
};
if (typeof document !== "undefined") {
   document.addEventListener("visibilitychange", resumeOnShow);
}

/* Motion's default driver, for screens that keep the frame loop. */
const frameDriver: Driver = (update) => {
   // held while the page scrolls, as the clock's ticks are
   const pass = ({ timestamp }: { timestamp: number }) => {
      if (!isScrolling()) update(timestamp);
   };
   return {
      start: (keepAlive = true) => frame.update(pass, keepAlive),
      stop: () => cancelFrame(pass),
      now: () => (frameData.isProcessing ? frameData.timestamp : time.now()),
   };
};

const clockDriver: Driver = (update) => {
   let stop = () => {};
   return {
      start: (keepAlive = true) => {
         stop();
         stop = onSceneTick(update, keepAlive);
      },
      stop: () => stop(),
      now: () => tickTime ?? performance.now(),
   };
};

/* The cover lab's clock (dev only, src/lab/CoverLab.tsx). Once the lab turns
   it on, every scene loop reads its time from here and moves only when the
   lab sets it, so a cover can be held at an exact loop time and the same time
   always draws the same frame (tools/review/covers.cjs). The site never turns
   it on. */
let labClock: { time: number; updates: Map<Update, boolean> } | null = null;

/* The lab's clock reads LAB_EPOCH + the lab time: Motion takes a start time
   of 0 as "not started", so the clock never passes through 0. */
const LAB_EPOCH = 100_000;
const labNow = () => LAB_EPOCH + (labClock?.time ?? 0);

export const enableLabClock = () => {
   labClock ??= { time: 0, updates: new Map() };
   /* Motion stamps a loop's start with its own clock (time.now()), and a loop
      whose keyframes resolve a frame late (the stroke draws: pathLength,
      pathOffset) keeps that stamp. On the page clock it sits seconds away
      from the lab's, so those strokes could lag their packets in lab clips.
      Motion's clock reads the lab's too. (Not MotionGlobalConfig's manual
      timing: that also moves every Web Animations loop into JS.) */
   time.now = labNow;
};

/* Moves every lab-driven loop to `ms`; loops started later begin from it. */
export const setLabTime = (ms: number) => {
   if (!labClock) return;
   labClock.time = ms;
   for (const [update, keepAlive] of labClock.updates) {
      if (!keepAlive) labClock.updates.delete(update);
      update(labNow());
   }
};

const labDriver: Driver = (update) => ({
   start: (keepAlive = true) => {
      labClock?.updates.set(update, keepAlive);
   },
   stop: () => {
      labClock?.updates.delete(update);
   },
   now: labNow,
});

/* `transition.driver` for every infinite scene loop. */
export const sceneDriver: Driver = (update) => {
   if (labClock) return labDriver(update);
   return mode === "clock" ? clockDriver(update) : frameDriver(update);
};
