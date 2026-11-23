import type { GlassFlash, LanternState } from "@components/lantern/lanternArt";

/* The hero's name lockup, as the intro sees it (style spec D-20).

   The lockup is the hero's real headline and never moves. During the intro
   it is raised above the night and driven from here: the lantern-dot is
   dark until the spark lights it, and the name warms from the lantern
   outward. The hero registers the handle once its fonts are measured; the
   intro waits for it. */

export interface LockupLight {
   /** How far the light has reached from the glass, in CSS px. */
   radius: number;
   /** The warm core near the glass, 0 (settled to plain ink) to 1. */
   warmth: number;
}

/** The lantern as the intro drives it: its state, the glass while the spark
    strikes it, and how far it has jolted on its chain (art px, up is negative). */
export interface LanternLook {
   state: LanternState;
   glass?: GlassFlash;
   dy?: number;
}

export interface LockupHandle {
   /** The lantern glass's centre, in viewport CSS px. */
   glass(): { x: number; y: number };
   /** The chain's column (left edge and width) and the top of the lockup's
       own stretch of chain, in viewport CSS px. */
   chain(): { x: number; width: number; top: number };
   /** The lockup's box (both lines), in viewport CSS px. */
   box(): DOMRect;
   /** The font size the lockup is set in, in CSS px. */
   fontSize(): number;
   setLantern(look: LanternState | LanternLook): void;
   /** null returns the name to its resting ink. */
   setLight(light: LockupLight | null): void;
}

let current: LockupHandle | null = null;
let held = false;

/** The intro holds the lockup dark from the first frame; a lockup that
    registers while held starts with its lantern unlit. */
export const holdLockup = () => {
   held = true;
};
export const isLockupHeld = () => held;

/** The intro is over (or never ran): lantern lit, the name in plain ink. */
export const releaseLockup = () => {
   held = false;
   current?.setLantern("lit");
   current?.setLight(null);
};
const waiting = new Set<(handle: LockupHandle) => void>();

export const registerLockup = (handle: LockupHandle) => {
   current = handle;
   for (const resolve of waiting) resolve(handle);
   waiting.clear();
   return () => {
      if (current === handle) current = null;
   };
};

/** Resolves with the lockup once it's measured, or null after `timeoutMs`. */
export const whenLockup = (timeoutMs: number): Promise<LockupHandle | null> =>
   current
      ? Promise.resolve(current)
      : new Promise((resolve) => {
           const done = (handle: LockupHandle | null) => {
              clearTimeout(timer);
              waiting.delete(done);
              resolve(handle);
           };
           const timer = setTimeout(() => done(null), timeoutMs);
           waiting.add(done);
        });
