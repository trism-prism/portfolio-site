/* Where the mascot lives on the hero, and how it looks in the night (intro
   rounds 3 and 4). Pure, so it can be tested.

   It has two places:
   - the ground, where it casts the intro's spark. Wide screens: the bottom
     of the first screen, left of the name, so its raised hand points up at
     the lantern. Phones: under the name, in the night, before the rest of
     the hero arrives.
   - the ledge, where it rests: the top of the T's crossbar. After the cast
     it waves, vanishes, and reappears sitting there; without the intro it
     is simply there.
   Its size (round 90): a step below the lockup's 2x grid, as 2x read too big
   beside the other places, and 1x on phones (D-24). */

import { heroWall } from "@components/world/crystalPlatform";
import sheets from "@assets/mascot/sheets.json";

/** The size aimed for, in CSS px per art px. */
export const MASCOT_ART = 1;
/** Phones (round 4): drawn at 1x. */
export const MASCOT_ART_NARROW = 1;
/** Below this viewport width the mascot is drawn at 1x. */
export const NARROW_BELOW = 768;
/** CSS px per art px. On a scaled screen it is the size nearest the aim that
    keeps every art pixel a whole number of device pixels; at 100 % there is
    none between 1x and 2x, so the aim is drawn as it is. */
export const mascotArt = (vw: number, dpr = 1) => {
   // Answer 7: every character sprite at 1x, at every width.
   void dpr;
   return vw < NARROW_BELOW ? MASCOT_ART_NARROW : MASCOT_ART;
};

export const IDLE = {
   w: sheets.frameWidth,
   h: sheets.frameHeight,
   frames: sheets.loops.idle.frames,
   fps: sheets.loops.idle.fps,
   feet: sheets.loops.idle.feet, // the last opaque row of the idle frames
};
export const IDLE_WIND = {
   w: sheets.frameWidth,
   h: sheets.frameHeight,
   frames: sheets.loops["idle-wind"].frames,
   fps: sheets.loops["idle-wind"].fps,
};
/** The clips on the cast frame: every one holds the idle frame at idleAt. */
export const CAST = sheets.loops.cast;
export const WAVE = sheets.loops.wave;
export const SEAT = sheets.loops.seat;
/** The seated wave, when the pointer is on it (round 5): frame 0 is the seat at rest. */
export const SEATWAVE = sheets.loops.seatwave;
/** How far the seat sinks into the bar, in art px (round 6): the coat's hem
    overlaps the crossbar's top by a pixel, so it reads as resting on it, not
    hovering over it. */
export const SEAT_SINK = 3;
/** The seated pose's height above the ledge, in art px (hood top to seat). */
export const SEAT_HEIGHT = SEAT.seat.y - SEAT_SINK - 17;
/** The contact shadow under the seat: from this far left of the seat point
    to the ledge's front edge, in art px. */
export const SHADOW_BACK = 16;
/** Where on the crossbar the seat goes, as a share of its width from the left. */
export const LEDGE_AT = 0.42;

export interface MascotHome {
   mode: "beside" | "under";
   art: number;
   /** The idle frame's top left, in CSS px from the hero section's top left. */
   x: number;
   y: number;
}

const snap = (v: number, dpr: number) => Math.round(v * dpr) / dpr;

/**
 * The ground. `box`: the name's two lines; `avoid`: the hero's other
 * blocks (role, tagline, intro, links, buttons); all in CSS px from the
 * section's top left. `vh` is the viewport height: on wide screens the
 * mascot stands on the first screen's ground, left of every block level
 * with it, so it never stands on the text it waves beside.
 */
export const mascotHome = (
   vw: number,
   vh: number,
   box: { left: number; top: number; bottom: number; width: number },
   fs: number,
   dpr = 1,
   avoid: { left: number; top: number; bottom: number }[] = [],
): MascotHome => {
   const art = mascotArt(vw, dpr);
   const w = IDLE.w * art;
   const h = IDLE.h * art;
   const feet = IDLE.feet * art;
   // Beside the name (round 4; the architecture, round 5): on the crystal
   // platform fixed to the left tower's face, its feet level with the name's last line, so the
   // bolt crosses to the lantern instead of climbing the whole screen.
   const feetY = box.bottom;
   const top = feetY - feet;
   const edge = Math.min(
      box.left - 0.22 * fs,
      ...avoid
         .filter((r) => r.bottom > top && r.top < top + h)
         .map((r) => r.left - 16),
   );
   const tower = heroWall(vw) + 12;
   // Beside the name from 768 px (the art scale no longer tells desks from
   // phones: both are 1x since the Gemini round).
   if (vw >= NARROW_BELOW && tower + w <= edge) {
      const x = Math.floor(tower * dpr) / dpr;
      return { mode: "beside", art, x, y: snap(top, dpr) };
   }
   // Under the name, at its left edge, in the night: the rest of the hero
   // arrives once it has gone (lanternIntro's heroAtUnder).
   const underFeet = box.bottom + 0.3 * fs + feet;
   return {
      mode: "under",
      art,
      x: snap(box.left, dpr),
      y: snap(underFeet - feet, dpr),
   };
};

/**
 * The ledge: the top of the T's crossbar (`bar`, in CSS px from the
 * section's top left). Returns the cast frame's top left for the seated
 * clip, so its seat rests on the bar.
 */
export const mascotLedge = (
   bar: { left: number; right: number; top: number },
   art: number,
   dpr = 1,
) => {
   const x = bar.left + (bar.right - bar.left) * LEDGE_AT;
   return {
      x: snap(x - SEAT.seat.x * art, dpr),
      y: snap(bar.top - (SEAT.seat.y - SEAT_SINK) * art, dpr),
   };
};

/* The night on the mascot before the light reaches it: its colours dimmed,
   except the sword's, which glows (canon). */
export const DIM = [0.36, 0.4, 0.5];
/** The blade, in idle frame coordinates. */
export const BLADE_BOX = { x0: 23, x1: 31, y0: 72, y1: 108 };
export const BLADE_COLOURS = new Set(
   [
      "04c6f3",
      "008ac4",
      "ac67f4",
      "726bf6",
      "d1befb",
      "ea86e0",
      "f1f8fb",
      "fcb28e",
      "fdc9c2",
   ].map((h) => parseInt(h, 16)),
);

/** A dimmed copy of a sheet's pixels; `ox, oy` is the idle frame's top left
    inside each of the sheet's frames. */
export const nightCopy = (
   lit: Uint8ClampedArray,
   sheetW: number,
   fw: number,
   ox: number,
   oy: number,
) => {
   const dim = new Uint8ClampedArray(lit);
   for (let i = 0; i < lit.length; i += 4) {
      const p = i / 4;
      const fx = ((p % sheetW) % fw) - ox;
      const fy = Math.floor(p / sheetW) - oy;
      const rgb = (lit[i] << 16) | (lit[i + 1] << 8) | lit[i + 2];
      const blade =
         fx >= BLADE_BOX.x0 &&
         fx <= BLADE_BOX.x1 &&
         fy >= BLADE_BOX.y0 &&
         fy <= BLADE_BOX.y1 &&
         BLADE_COLOURS.has(rgb);
      if (blade) continue;
      for (let k = 0; k < 3; k++) dim[i + k] = Math.round(lit[i + k] * DIM[k]);
   }
   return dim;
};

/* The routine after the cast (round 4): it waves to the viewer, vanishes in
   a fleeting aura of prismatic particles, and reappears sitting on the
   ledge. Pure, so it can be tested and sought. */

/** The wave clip's frames in play order: raise, two swings, lower. */
export const WAVE_ORDER = [0, 1, 2, 3, 4, 5, 2, 3, 4, 6];
/** How long each step of the wave holds, in ms (Tristan, 2026-12-02: the
    wave read as frantic at 12 fps): an easy raise, two unhurried swings, a
    gentle lowering. */
export const WAVE_HOLDS = [120, 120, 150, 210, 230, 260, 190, 210, 240, 200];
const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0);
/** The step of a clip of `holds` that `ms` falls in (the last past the end). */
const stepAt = (holds: readonly number[], ms: number) => {
   let t = ms;
   for (let i = 0; i < holds.length; i++) {
      if (t < holds[i]) return i;
      t -= holds[i];
   }
   return holds.length - 1;
};
export const ROUTINE = {
   waveMs: sum(WAVE_HOLDS),
   pauseMs: 160, // a beat at rest before the spell
   // The teleport (answer 11): out in 180 ms, in in 180 ms.
   vanishMs: 180,
   appearMs: 180,
};
export const routineEnd =
   ROUTINE.waveMs + ROUTINE.pauseMs + ROUTINE.vanishMs + ROUTINE.appearMs;

export type RoutineClip = "idle" | "wave" | "seat";
export interface RoutineFrame {
   place: "ground" | "ledge";
   clip: RoutineClip;
   frame: number;
   /** The dissolve: vanishing (0 to 1) on the ground, appearing (0 to 1) on the ledge. */
   fx: { kind: "none" | "vanish" | "appear"; t: number };
}

/** The routine at `ms` after it starts. */
export const routineAt = (ms: number): RoutineFrame => {
   const { waveMs, pauseMs, vanishMs, appearMs } = ROUTINE;
   if (ms < waveMs) {
      const i = stepAt(WAVE_HOLDS, ms);
      return {
         place: "ground",
         clip: "wave",
         frame: WAVE_ORDER[i],
         fx: { kind: "none", t: 0 },
      };
   }
   let t = ms - waveMs;
   if (t < pauseMs)
      return {
         place: "ground",
         clip: "idle",
         frame: 0,
         fx: { kind: "none", t: 0 },
      };
   t -= pauseMs;
   if (t < vanishMs)
      return {
         place: "ground",
         clip: "idle",
         frame: 0,
         fx: { kind: "vanish", t: t / vanishMs },
      };
   t -= vanishMs;
   if (t < appearMs)
      return {
         place: "ledge",
         clip: "seat",
         frame: 0,
         fx: { kind: "appear", t: t / appearMs },
      };
   t -= appearMs;
   return {
      place: "ledge",
      clip: "seat",
      frame: Math.floor((t * SEAT.fps) / 1000) % SEAT.frames,
      fx: { kind: "none", t: 0 },
   };
};

/** A small seeded hash, 0 to 1. */
export const hash2 = (x: number, y: number) => {
   const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
   return v - Math.floor(v);
};

/**
 * When a sprite pixel dissolves, 0 to 1: noise, weighted so the vanish
 * rises from the feet and the appearance settles from the hood down.
 * `yRel` is the pixel's height in the frame, 0 top to 1 bottom.
 */
export const dissolveAt = (
   x: number,
   y: number,
   yRel: number,
   kind: "vanish" | "appear",
) => 0.5 * hash2(x, y) + 0.5 * (kind === "vanish" ? 1 - yRel : yRel);

/* Round 5: on the ledge it waves back when the pointer comes onto it (or a
   tap lands on it). One wave per arrival, then back to its rest loop. */

/** The seated wave's frames in play order: raise, two swings, lower. */
export const SEAT_WAVE_ORDER = [1, 2, 3, 4, 5, 6, 5, 4, 5, 6, 7];
/** Each step's hold in ms: unhurried, like the wave on the ground. */
export const SEAT_WAVE_HOLDS = [
   110, 120, 140, 160, 200, 240, 200, 180, 200, 240, 200,
];
export const seatWaveMs = sum(SEAT_WAVE_HOLDS);

/** The seated wave's frame at `ms` after the pointer arrived, or null once it's over. */
export const seatWaveAt = (ms: number) => {
   if (ms < 0 || ms >= seatWaveMs) return null;
   return SEAT_WAVE_ORDER[stepAt(SEAT_WAVE_HOLDS, ms)];
};

/**
 * Whether (x, y), in a frame's px, is on the sprite: an opaque pixel within
 * `slack` px of it, so the edge of the cloak counts. `alpha` is the sheet's
 * RGBA, `sheetW` its width, `fw` x `fh` one frame, `frame` which one.
 */
export const onSprite = (
   alpha: ArrayLike<number>,
   sheetW: number,
   fw: number,
   fh: number,
   frame: number,
   x: number,
   y: number,
   slack = 2,
) => {
   for (let dy = -slack; dy <= slack; dy++)
      for (let dx = -slack; dx <= slack; dx++) {
         const X = Math.floor(x) + dx;
         const Y = Math.floor(y) + dy;
         if (X < 0 || Y < 0 || X >= fw || Y >= fh) continue;
         if (alpha[(Y * sheetW + frame * fw + X) * 4 + 3]) return true;
      }
   return false;
};

/**
 * The contact shadow on the crossbar under the seat (round 6), as frame
 * pixels: [x, y, density] for two rows at the bar's top, densest under the
 * middle of the seat, clipped to the bar (`barL`, `barR` in frame px).
 */
export const seatShadow = (barL: number, barR: number) => {
   const out: [number, number, number][] = [];
   const top = SEAT.seat.y - SEAT_SINK;
   const x0 = SEAT.seat.x - SHADOW_BACK;
   const x1 = SEAT.edge.x;
   for (
      let x = Math.max(x0, Math.ceil(barL));
      x < Math.min(x1, Math.floor(barR));
      x++
   ) {
      const k = (x - x0) / (x1 - x0); // 0 at the back, 1 at the front edge
      const fall = Math.min(1, Math.min(k, 1 - k) * 4); // soft at both ends
      out.push([x, top, 0.7 * fall], [x, top + 1, 0.35 * fall]);
   }
   return out;
};
