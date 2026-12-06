import { createStore } from "./createStore";

/* Tiny shared flag: is the opening splash still covering the page?
   IntroSplash flips it; the hero holds its entrance until it clears, so the
   choreography plays as the curtain lifts instead of hidden underneath it. */

const introDone = createStore(true);

/* The mascot's routine after the reveal (wave, vanish, appear on the
   ledge) runs about 2.45 s since the wave slowed (mascotHome ROUTINE,
   2026-12-02); a little more, and the first screen is still. */
const SETTLE_MS = 2700;
let settled = true;
const settling: (() => void)[] = [];
let settleTimer = 0;

// Runs during IntroSplash's first render, before the hero subscribes, so it
// stays silent rather than waking listeners mid-render.
export const markIntroActive = () => {
   settled = false;
   window.clearTimeout(settleTimer);
   introDone.set(false, false);
};

export const markIntroDone = () => {
   if (!introDone.get() || !settled) {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
         settled = true;
         for (const go of settling.splice(0)) go();
      }, SETTLE_MS);
   }
   introDone.set(true);
};

/** True once no splash is covering the page (always true when none ran). */
export const useIntroDone = introDone.useValue;

/** Resolves once the intro and the routine after it are over, at once when
    no intro ran. Heavy off-screen work (the world's lower storeys, the
    footer's set, the sections built ahead) waits for it, so it never takes
    the intro's frames (Tristan, 2026-12-02: the intro stuttered). */
export const whenIntroSettled = () =>
   new Promise<void>((resolve) => {
      if (settled) resolve();
      else settling.push(resolve);
   });

/** Resolves once no splash is covering the page: as the night clears, before
    the routine after it (whenIntroSettled), at once when no intro ran. */
export const whenIntroDone = () =>
   new Promise<void>((resolve) => {
      if (introDone.get()) return resolve();
      const stop = introDone.subscribe(() => {
         if (!introDone.get()) return;
         stop();
         resolve();
      });
   });
