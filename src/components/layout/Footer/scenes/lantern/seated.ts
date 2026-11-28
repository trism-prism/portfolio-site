/* The footer's seated figure (rounds 75 to 81): one sheet of two clips,
   built by tools/facet/mugseat_build.py and exported by export_site.py.

   - rest:   one still frame (round 80: no breathing); the scene's steam
             rises from the mug;
   - cheers: the mug raised in the right arm alone, facing the viewer, once,
             when the pointer arrives on the figure or it is tapped.

   (Round 81 removed the sip.) Pure: which sheet frame shows for a clip at a
   time. The scene (index.ts) keeps the clock. */

import sheets from "@assets/mascot/sheets.json";

export const SEATED = sheets.loops.mugseat;

export type Clip = keyof typeof SEATED.clips;

const total = (clip: Clip) =>
   SEATED.clips[clip].hold.reduce((a, b) => a + b, 0);

/** Milliseconds a one-shot clip lasts; the rest loop's period. */
export const clipLength = (clip: Clip) => total(clip);

/** The sheet frame showing `ms` into `clip`, and whether a one-shot clip has
    finished (the rest loop never does). */
export const clipFrame = (clip: Clip, ms: number) => {
   const { start, hold } = SEATED.clips[clip];
   const len = total(clip);
   const done = clip !== "rest" && ms >= len;
   let t =
      clip === "rest"
         ? Math.max(0, ms) % len
         : Math.min(Math.max(0, ms), len - 1);
   for (let i = 0; i < hold.length; i++) {
      if (t < hold[i]) return { frame: start + i, done };
      t -= hold[i];
   }
   return { frame: start + hold.length - 1, done };
};
