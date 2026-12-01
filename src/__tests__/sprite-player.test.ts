import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
   backingScale,
   createSpritePlayer,
   frameAt,
} from "@components/mascot/spritePlayer";
import { FOOTER_SCENES } from "@components/layout/Footer/scenes/registry";
import { FOOTER_SCENE_IDS } from "@components/layout/Footer/scenes/types";
import sheets from "@assets/mascot/sheets.json";
import {
   CAST,
   dissolveAt,
   IDLE,
   MASCOT_ART,
   mascotHome,
   mascotLedge,
   ROUTINE,
   routineAt,
   routineEnd,
   SEAT,
   SEAT_HEIGHT,
   SEAT_SINK,
   seatShadow,
   SEAT_WAVE_ORDER,
   SEATWAVE,
   onSprite,
   seatWaveAt,
   seatWaveMs,
   WAVE,
   WAVE_ORDER,
} from "@components/layout/Header/mascotHome";
import {
   DOT_GAP,
   LOCKUP_ART,
   NAV_BAR_HEIGHT,
   placeLantern,
   splitName,
} from "@components/layout/Header/lockup";
import { LANTERN_MAP } from "@components/lantern/lanternArt";
import {
   ambientAt,
   ART,
   layoutFor,
   levelAt,
   NIGHT,
   paintSet,
   relight,
} from "@components/layout/Footer/scenes/lantern/paint";
import {
   clipFrame,
   clipLength,
   SEATED,
} from "@components/layout/Footer/scenes/lantern/seated";

describe("sprite timing", () => {
   it("steps frames at the sheet's rate and wraps", () => {
      expect(frameAt(0, 6, 16)).toBe(0);
      expect(frameAt(166, 6, 16)).toBe(0);
      expect(frameAt(167, 6, 16)).toBe(1);
      expect(frameAt((16 * 1000) / 6 + 1, 6, 16)).toBe(0);
   });

   it("holds the first frame for a still sheet, no rate or negative time", () => {
      expect(frameAt(5000, 6, 1)).toBe(0);
      expect(frameAt(5000, 0, 16)).toBe(0);
      expect(frameAt(-40, 6, 16)).toBe(0);
   });

   it("draws every art pixel as a whole number of device pixels", () => {
      expect(backingScale(2, 1)).toBe(2);
      expect(backingScale(2, 2)).toBe(4);
      expect(backingScale(2, 1.25)).toBe(3);
      expect(backingScale(1, 0)).toBe(1);
      expect(backingScale(0.2, 1)).toBe(1);
   });
});

/* A fake image that "loads" on the next microtask, a recording 2D context,
   and a hand-cranked animation frame queue. */
class FakeImage {
   onload: (() => void) | null = null;
   onerror: (() => void) | null = null;
   decoding = "";
   set src(_: string) {
      queueMicrotask(() => this.onload?.());
   }
}
const SHEET = {
   src: "x.png",
   frameWidth: 10,
   frameHeight: 20,
   frames: 4,
   fps: 10,
};

describe("sprite player", () => {
   let drawn: number[];
   let frames: Map<number, FrameRequestCallback>;
   let now: number;
   let nextId: number;
   const crank = (ms: number) => {
      now += ms;
      const due = [...frames.values()];
      frames.clear();
      for (const cb of due) cb(now);
   };

   beforeEach(() => {
      drawn = [];
      frames = new Map();
      now = 0;
      nextId = 1;
      vi.stubGlobal("Image", FakeImage);
      vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
         frames.set(nextId, cb);
         return nextId++;
      });
      vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
      vi.spyOn(performance, "now").mockImplementation(() => now);
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
         () =>
            ({
               clearRect: () => {},
               drawImage: (_img: unknown, sx: number) =>
                  drawn.push(sx / SHEET.frameWidth),
               imageSmoothingEnabled: true,
            }) as unknown as CanvasRenderingContext2D,
      );
   });
   afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
   });

   it("shows the first frame once loaded and sizes the canvas in whole pixels", async () => {
      const player = createSpritePlayer(SHEET, { scale: 2 });
      await player.ready;
      expect(drawn).toEqual([0]);
      expect(player.canvas.style.width).toBe("20px");
      expect(player.canvas.width % SHEET.frameWidth).toBe(0);
   });

   it("advances only while playing, and resumes in phase", async () => {
      const player = createSpritePlayer(SHEET);
      await player.ready;
      player.setPlaying(true);
      crank(100);
      crank(100);
      expect(drawn).toEqual([0, 1, 2]);
      player.setPlaying(false);
      expect(frames.size).toBe(0);
      now += 5000; // time off screen does not count
      player.setPlaying(true);
      crank(100);
      expect(drawn.at(-1)).toBe(3);
   });

   it("holds the rest frame in Reduced and never schedules a frame", async () => {
      const player = createSpritePlayer(SHEET, { restFrame: 0 });
      await player.ready;
      player.setPlaying(true);
      crank(250);
      player.setReduced(true);
      expect(drawn.at(-1)).toBe(0);
      expect(frames.size).toBe(0);
      crank(1000);
      expect(drawn.at(-1)).toBe(0);
   });

   it("is a safe no-op without a 2D context", async () => {
      vi.mocked(HTMLCanvasElement.prototype.getContext).mockImplementation(
         () => null,
      );
      const player = createSpritePlayer(SHEET);
      await player.ready;
      player.setPlaying(true);
      crank(500);
      player.setScale(3);
      player.destroy();
      expect(drawn).toEqual([]);
   });
});

describe("footer scenes", () => {
   it("has a loader for every scene id", () => {
      expect(Object.keys(FOOTER_SCENES).sort()).toEqual(
         [...FOOTER_SCENE_IDS].sort(),
      );
   });

   it("ships an idle loop", () => {
      expect(sheets.loops.idle.frames).toBeGreaterThan(1);
   });
});

describe("lantern scene set", () => {
   // Footer stages in art pixels (ART = 1): phone 400 x 300, desktop and wide 360 tall.
   const SIZES = [
      [400, 300],
      [1280, 360],
      [1920, 360],
   ] as const;

   it("draws one art pixel per CSS pixel, the sprite's native scale", () => {
      expect(ART).toBe(1);
   });

   it("seats the figure on the bench under the lantern, inside the stage", () => {
      for (const [w, h] of SIZES) {
         const { figure, lantern, lanterns, bench, feet, floor, spring, mug } =
            layoutFor(w, h);
         expect(figure.x).toBeGreaterThanOrEqual(0);
         expect(figure.x + SEATED.frameWidth).toBeLessThan(w);
         // boots on the floor, just in front of the bench's feet
         const boots = figure.y + SEATED.feet.y;
         expect(boots).toBeGreaterThan(floor);
         expect(boots).toBeGreaterThanOrEqual(bench.feet);
         expect(boots).toBeLessThanOrEqual(feet);
         // it sits on the bench's left half, its seat row on the plank
         const sx = figure.x + SEATED.feet.x;
         expect(sx).toBeGreaterThan(bench.x0);
         expect(sx).toBeLessThan((bench.x0 + bench.x1) / 2);
         expect(
            Math.abs(figure.y + SEATED.seatRow - bench.seat),
         ).toBeLessThanOrEqual(4);
         // the arches stand well above it, and its lantern hangs above its hood
         expect(feet - spring).toBeGreaterThan(1.3 * 114);
         expect(lantern.y - 13 - 9).toBeGreaterThanOrEqual(0);
         expect(lantern.y + 9).toBeLessThan(figure.y);
         expect(bench.x1).toBeLessThan(w);
         // the steam rises from the mug in its hands
         expect(mug.x).toBeGreaterThan(figure.x);
         expect(mug.y).toBeGreaterThan(figure.y);
         // every lantern hangs at one height, two to a pier
         expect(new Set(lanterns.map((l) => l.y)).size).toBe(1);
         expect(lanterns[0]).toMatchObject({ x: lantern.x, y: lantern.y });
      }
   });

   it("plays the seated clips: the rest holds, the cheers ends", () => {
      const rest = SEATED.clips.rest;
      expect(clipFrame("rest", 0).frame).toBe(rest.start);
      expect(clipFrame("rest", clipLength("rest")).frame).toBe(rest.start);
      expect(clipFrame("rest", 1e7).done).toBe(false);
      for (const c of ["cheers"] as const) {
         const { start, frames } = SEATED.clips[c];
         expect(clipFrame(c, 0)).toEqual({ frame: start, done: false });
         expect(clipFrame(c, clipLength(c) - 1)).toEqual({
            frame: start + frames - 1,
            done: false,
         });
         expect(clipFrame(c, clipLength(c)).done).toBe(true);
      }
      expect(SEATED.frames).toBe(rest.frames + SEATED.clips.cheers.frames);
   });

   it("paints the same picture for the same size", () => {
      const a = paintSet(400, 300);
      const b = paintSet(400, 300);
      expect(a.base).toEqual(b.base);
      expect(a.opening.some((v) => v === 1)).toBe(true);
   });

   it("lights below the lantern and leaves the wall above its cap dark", () => {
      const { lantern } = layoutFor(1280, 360);
      expect(levelAt(lantern.x, lantern.y + 52, lantern.x, lantern.y, 72)).toBe(
         0,
      );
      expect(levelAt(lantern.x, lantern.y - 40, lantern.x, lantern.y, 72)).toBe(
         NIGHT,
      );
      expect(levelAt(lantern.x, lantern.y, lantern.x, lantern.y, 0)).toBe(
         NIGHT,
      );
   });

   it("keeps the lit group bright and lets the far arcade sink into the night", () => {
      const layout = layoutFor(1920, 360);
      const focus = layout.fx + 40;
      expect(ambientAt(layout, focus, layout.feet - 70)).toBe(1);
      expect(ambientAt(layout, layout.pier, layout.feet - 70)).toBe(1);
      expect(ambientAt(layout, focus + 700, layout.feet - 70)).toBeLessThan(
         0.25,
      );
   });

   it("lights a colour in the prism's cyan and leaves an unlit one alone", () => {
      // The heart of the pool is cyan: blue and green rise, red barely moves.
      const [r, g, b] = relight(26, 34, 51, 0.74);
      expect(b).toBeGreaterThan(g);
      expect(g).toBeGreaterThan(r);
      expect(r).toBeLessThan(28);
      expect(relight(26, 34, 51, 0)).toEqual([26, 34, 51]);
   });
});

describe("mascot home", () => {
   it("casts from the first screen's ground left of the name on wide screens", () => {
      const vh = 800;
      const home = mascotHome(
         1280,
         vh,
         { left: 403, top: 112, bottom: 313, width: 468 },
         102,
      );
      expect(home.mode).toBe("beside");
      expect(home.art).toBe(MASCOT_ART);
      expect(home.x + IDLE.w * MASCOT_ART).toBeLessThanOrEqual(403);
      expect(home.x).toBeGreaterThanOrEqual(16);
      // feet on the ground, inside the first screen
      expect(home.y + IDLE.feet * MASCOT_ART).toBeLessThanOrEqual(vh);
      expect(home.y + IDLE.feet * MASCOT_ART).toBeGreaterThan(vh - 60);
   });

   it("keeps its ground spot left of the hero text level with it (round 4)", () => {
      const vh = 800;
      const box = { left: 403, top: 208, bottom: 409, width: 468 };
      // the intro paragraph, level with the ground spot, starts at x 303
      const avoid = [
         { left: 303, top: 540, bottom: 600 },
         { left: 560, top: 100, bottom: 120 },
      ];
      const home = mascotHome(1280, vh, box, 102, 1, avoid);
      expect(home.mode).toBe("beside");
      expect(home.x + IDLE.w * MASCOT_ART).toBeLessThanOrEqual(303 - 16);
      // a block above it doesn't push it
      const free = mascotHome(1280, vh, box, 102, 1, [
         { left: 303, top: 300, bottom: 360 },
      ]);
      expect(free.x + IDLE.w * MASCOT_ART).toBeGreaterThan(303);
   });

   it("casts from under the name on phones, at 1x, so it never crowds the text (round 4)", () => {
      const home = mascotHome(
         400,
         860,
         { left: 33, top: 136, bottom: 277, width: 329 },
         72,
      );
      expect(home.mode).toBe("under");
      expect(home.art).toBe(1);
      expect(home.x).toBe(33);
      expect(home.y).toBeGreaterThan(277);
      // a quarter of the screen wide at most
      expect(IDLE.w * home.art).toBeLessThanOrEqual(400 / 4 + 2);
   });

   it("sits on whole device pixels", () => {
      for (const dpr of [1, 1.5, 2]) {
         const h = mascotHome(
            1280,
            801,
            { left: 403.3, top: 112, bottom: 313.7, width: 468 },
            102.4,
            dpr,
         );
         expect(Math.abs(h.x * dpr - Math.round(h.x * dpr))).toBeLessThan(1e-6);
         expect(Math.abs(h.y * dpr - Math.round(h.y * dpr))).toBeLessThan(1e-6);
         const l = mascotLedge(
            { left: 403.3, right: 482.1, top: 120.4 },
            2,
            dpr,
         );
         expect(Math.abs(l.x * dpr - Math.round(l.x * dpr))).toBeLessThan(1e-6);
      }
   });

   it("has a cast frame that holds the idle frame and a raised hand above and right of it", () => {
      expect(CAST.frameWidth).toBeGreaterThanOrEqual(CAST.idleAt.x + IDLE.w);
      expect(CAST.frameHeight).toBeGreaterThanOrEqual(CAST.idleAt.y + IDLE.h);
      expect(CAST.frames).toBe(8);
      expect(CAST.hand.x).toBeGreaterThan(CAST.idleAt.x + IDLE.w / 2);
      expect(CAST.hand.y).toBeLessThan(CAST.idleAt.y + IDLE.h * 0.2);
      // every clip shares the cast frame
      for (const c of [WAVE, SEAT]) {
         expect(c.frameWidth).toBe(CAST.frameWidth);
         expect(c.frameHeight).toBe(CAST.frameHeight);
         expect(c.idleAt).toEqual(CAST.idleAt);
      }
   });

   it("sits on the T's crossbar, its seat on the bar and its body above it (round 4)", () => {
      const bar = { left: 403, right: 482, top: 120 };
      const l = mascotLedge(bar, 2);
      // the seat rests on the bar's top, sunk into it a little (round 6), part way along it
      expect(l.y + (SEAT.seat.y - SEAT_SINK) * 2).toBe(120);
      expect(SEAT_SINK).toBeGreaterThanOrEqual(2);
      // a contact shadow on the bar under the seat, never past the bar's ends
      const sh = seatShadow((bar.left - l.x) / 2, (bar.right - l.x) / 2);
      expect(sh.length).toBeGreaterThan(10);
      for (const [x, y] of sh) {
         expect(l.x + x * 2).toBeGreaterThanOrEqual(bar.left);
         expect(l.x + x * 2).toBeLessThanOrEqual(bar.right);
         expect(y).toBeGreaterThanOrEqual(SEAT.seat.y - SEAT_SINK);
      }
      // a short bar: the shadow stops at its end
      expect(seatShadow(50, 55).every(([x]) => x >= 50 && x < 55)).toBe(true);
      const seatX = l.x + SEAT.seat.x * 2;
      expect(seatX).toBeGreaterThan(bar.left);
      expect(seatX).toBeLessThan(bar.right);
      // the hero reserves room above the name for it: about 150 CSS px at 2x
      // between the nav and the T (pt-52 less the nav), so at most 74 art px
      expect(SEAT_HEIGHT).toBeLessThanOrEqual(74);
   });

   it("waves, vanishes, then reappears sitting on the ledge and rests there", () => {
      expect(routineAt(0)).toMatchObject({
         place: "ground",
         clip: "wave",
         frame: WAVE_ORDER[0],
      });
      // the wave swings at least twice
      expect(WAVE_ORDER.filter((f) => f === 4).length).toBeGreaterThanOrEqual(
         2,
      );
      const vanish = ROUTINE.waveMs + ROUTINE.pauseMs;
      expect(routineAt(vanish + 1).fx.kind).toBe("vanish");
      expect(routineAt(vanish + 1).place).toBe("ground");
      expect(routineAt(vanish + ROUTINE.vanishMs + 1)).toMatchObject({
         place: "ledge",
         clip: "seat",
         fx: { kind: "appear" },
      });
      const end = routineEnd;
      for (let ms = end; ms < end + 3000; ms += 120) {
         const r = routineAt(ms);
         expect(r).toMatchObject({
            place: "ledge",
            clip: "seat",
            fx: { kind: "none" },
         });
         expect(r.frame).toBeLessThan(SEAT.frames);
      }
      // brief: under 2.2 s from the wave to resting
      expect(end).toBeLessThan(2200);
   });

   it("waves back once when the pointer arrives on the ledge, then rests (round 5)", () => {
      expect(SEATWAVE.frameWidth).toBe(CAST.frameWidth);
      expect(seatWaveAt(-1)).toBeNull();
      expect(seatWaveAt(0)).toBe(SEAT_WAVE_ORDER[0]);
      // it raises the hand first and lowers it last; frame 0 (the seat at rest) never plays in it
      expect(SEAT_WAVE_ORDER[0]).toBe(1);
      expect(SEAT_WAVE_ORDER[SEAT_WAVE_ORDER.length - 1]).toBe(
         SEATWAVE.frames - 1,
      );
      expect(SEAT_WAVE_ORDER).not.toContain(0);
      // two swings, about a second
      expect(
         SEAT_WAVE_ORDER.filter((f) => f === 6).length,
      ).toBeGreaterThanOrEqual(2);
      expect(seatWaveMs).toBeGreaterThan(800);
      expect(seatWaveMs).toBeLessThan(1400);
      expect(seatWaveAt(seatWaveMs)).toBeNull();
   });

   it("knows when the pointer is on the sprite, with a little slack at its edge", () => {
      // a 4 x 2 sheet of two 2 x 2 frames: frame 1 has one opaque pixel at (1, 1)
      const a = new Uint8Array(4 * 2 * 4);
      a[(1 * 4 + 2 + 1) * 4 + 3] = 255;
      expect(onSprite(a, 4, 2, 2, 1, 1, 1, 0)).toBe(true);
      expect(onSprite(a, 4, 2, 2, 0, 1, 1, 0)).toBe(false);
      expect(onSprite(a, 4, 2, 2, 1, 0, 0, 0)).toBe(false);
      expect(onSprite(a, 4, 2, 2, 1, 0, 0, 1)).toBe(true);
      expect(onSprite(a, 4, 2, 2, 1, -5, -5, 2)).toBe(false);
   });

   it("dissolves from the feet up as it vanishes, and settles from the hood down as it appears", () => {
      let vanishTop = 0;
      let vanishFeet = 0;
      let appearTop = 0;
      let appearFeet = 0;
      for (let x = 0; x < 40; x++) {
         vanishTop += dissolveAt(x, 3, 0.05, "vanish");
         vanishFeet += dissolveAt(x, 120, 0.95, "vanish");
         appearTop += dissolveAt(x, 3, 0.05, "appear");
         appearFeet += dissolveAt(x, 120, 0.95, "appear");
      }
      // a pixel goes when the vanish passes its threshold: the feet go first
      expect(vanishFeet).toBeLessThan(vanishTop);
      // a pixel arrives when the appearance passes it: the hood comes first
      expect(appearTop).toBeLessThan(appearFeet);
   });
});

describe("name lockup", () => {
   it("splits the name into two lines and drops the first i's dot", () => {
      expect(splitName("Tristan Morton")).toEqual({
         before: "Tr",
         i: "ı",
         after: "stan",
         last: "Morton",
      });
      expect(splitName("  Ada Lovelace ")).toEqual({
         before: "Ada",
         i: "",
         after: "",
         last: "Lovelace",
      });
   });

   it("hangs the lantern just above the stem, on whole device pixels", () => {
      for (const dpr of [1, 1.5, 2]) {
         const fs = 102.4;
         const stemTop = 120.3;
         const p = placeLantern(160.7, stemTop, -48.2, fs, dpr, 403.1, 112.4);
         // the canvas lands on whole device pixels in the viewport
         expect(
            Math.abs(
               (403.1 + p.left) * dpr - Math.round((403.1 + p.left) * dpr),
            ),
         ).toBeLessThan(1e-6);
         expect(
            Math.abs((112.4 + p.top) * dpr - Math.round((112.4 + p.top) * dpr)),
         ).toBeLessThan(1e-6);
         // the base point sits a dot's gap above the stem, the glass centred on it
         const bottom = p.top + p.height;
         expect(stemTop - bottom).toBeGreaterThan(fs * DOT_GAP - 1);
         expect(stemTop - bottom).toBeLessThan(fs * DOT_GAP + 1);
         expect(Math.abs(p.glassX - 160.7)).toBeLessThanOrEqual(1);
         // the chain reaches up to the nav bar's edge, never above it
         expect(p.top).toBeGreaterThanOrEqual(-48.2 - 1);
         expect(p.top - -48.2).toBeLessThan(LOCKUP_ART + 1);
         expect(p.height).toBe((p.chainRows + LANTERN_MAP.length) * LOCKUP_ART);
      }
      expect(NAV_BAR_HEIGHT).toBe(64);
   });
});
