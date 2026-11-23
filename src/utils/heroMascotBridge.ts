/* The hero's mascot, as the intro sees it (intro round 3).

   The mascot lives on the hero and never moves: the intro raises it above
   the night and drives it from here, so it casts the spark from where it
   stands on the site and is still standing there when the page arrives.
   The hero registers the handle once its sheets are loaded and it is
   placed; the intro waits for it. */

export type MascotPose = { clip: "idle" | "cast"; frame: number };

export interface MascotHandle {
   /** Where the raised hand is, in viewport CSS px: the spark forms here. */
   hand(): { x: number; y: number };
   /** Its upper body, in viewport CSS px: the light reaches it here first. */
   chest(): { x: number; y: number };
   setPose(pose: MascotPose): void;
   /** 0 in the night, 1 lit; between, it crosses in dither steps. */
   setLight(light: number): void;
   /** Back to rest: lit, playing its idle loop. */
   rest(): void;
}

let current: MascotHandle | null = null;
let held = false;

/** The intro holds the mascot from the first frame: a mascot that registers
    while held starts in the night, on its first idle frame. */
export const holdMascot = () => {
   held = true;
};
export const isMascotHeld = () => held;

/** The intro is over (or never ran). */
export const releaseMascot = () => {
   held = false;
   current?.rest();
};

const waiting = new Set<(handle: MascotHandle) => void>();

export const registerMascot = (handle: MascotHandle) => {
   current = handle;
   for (const resolve of waiting) resolve(handle);
   waiting.clear();
   return () => {
      if (current === handle) current = null;
   };
};

/** Resolves with the mascot once it's placed, or null after `timeoutMs`. */
export const whenMascot = (timeoutMs: number): Promise<MascotHandle | null> =>
   current
      ? Promise.resolve(current)
      : new Promise((resolve) => {
           const done = (handle: MascotHandle | null) => {
              clearTimeout(timer);
              waiting.delete(done);
              resolve(handle);
           };
           const timer = setTimeout(() => done(null), timeoutMs);
           waiting.add(done);
        });
