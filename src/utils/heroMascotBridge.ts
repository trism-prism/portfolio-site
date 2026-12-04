/* The hero's mascot, as the intro sees it (intro rounds 3 and 4).

   The mascot lives on the hero: the intro raises it above the night and
   drives it from here, so it casts the spark from its place on the ground.
   Then the intro sends it off (depart): it waves, vanishes and reappears
   sitting on the name's T, on its own clock. The hero registers the handle
   once its sheets are loaded and it is placed; the intro waits for it. */

export type MascotPose = { clip: "idle" | "cast"; frame: number };

export interface MascotHandle {
   /** Where the raised hand is, in viewport CSS px: the spark forms here. */
   hand(): { x: number; y: number };
   /** Its upper body, in viewport CSS px: the light reaches it here first. */
   chest(): { x: number; y: number };
   setPose(pose: MascotPose): void;
   /** Under the name (phones): the rest of the hero waits until it has gone. */
   narrow(): boolean;
   /** Starts the routine: wave, vanish, reappear on the ledge. Once. */
   depart(): void;
   /** 0 in the night, 1 lit; between, it crosses in dither steps. */
   setLight(light: number): void;
   /** Back to rest: lit, on the ledge (or still finishing its routine). */
   rest(): void;
}

let current: MascotHandle | null = null;
let held = false;
// Released while no mascot was registered (a slow first load: the intro
// stopped waiting): the mascot that registers later was set up held, so it
// is sent to rest as soon as it arrives.
let restOnRegister = false;

/** The intro holds the mascot from the first frame: a mascot that registers
    while held starts in the night, on its first idle frame. */
export const holdMascot = () => {
   held = true;
   restOnRegister = false;
};
export const isMascotHeld = () => held;

/** The intro is over (or never ran). */
export const releaseMascot = () => {
   if (held && !current) restOnRegister = true;
   held = false;
   current?.rest();
};

const waiting = new Set<(handle: MascotHandle) => void>();

export const registerMascot = (handle: MascotHandle) => {
   current = handle;
   for (const resolve of waiting) resolve(handle);
   waiting.clear();
   if (restOnRegister) {
      restOnRegister = false;
      // After the caller finishes placing it (its place, its loop).
      queueMicrotask(() => {
         if (current === handle) handle.rest();
      });
   }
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
