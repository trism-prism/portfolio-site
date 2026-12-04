import type { Keys } from "./sceneTokens";

/*
 * Beats shared by this site's covers (not upstream's: upstream's kit is
 * primitives.tsx and sceneTokens.ts, imported verbatim). Each is a pattern
 * upstream's kit covers repeat by hand, written once so every new cover
 * moves the same way (STYLE-SPEC K-1, round 42). All return keyframes for
 * the scene's own clock: `beat(held(0.3))`.
 */

/* The fade every state change uses, a fraction of the loop. */
export const RAMP = 0.04;

/* A state that fades in at `on` and stays until the loop clears. */
export const held = (
   on: number,
   hold: number,
   gone: number,
   extra: Omit<Keys, "times" | "opacity"> = {},
): Keys => ({
   times: [0, on, on + RAMP, hold, gone, 1],
   opacity: [0, 0, 1, 1, 0, 0],
   ...extra,
});

/* A bar that fills from its left edge between `from` and `to`, then holds
   until the loop clears. Give its group `style={{ originX: 0 }}`. */
export const filling = (
   from: number,
   to: number,
   hold: number,
   gone: number,
): Keys => ({
   times: [0, from, to, hold, gone, 1],
   opacity: [0, 1, 1, 1, 0, 0],
   scaleX: [0, 0, 1, 1, 1, 0],
   ease: "linear",
});
