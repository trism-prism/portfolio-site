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
   anchorFor,
   edgeFor,
   fullRadius,
   INTRO,
   INTRO_ART,
   introAt,
} from "@components/layout/intro/lanternIntro";
import {
   ambientAt,
   ART,
   layoutFor,
   levelAt,
   NIGHT,
   paintSet,
   relight,
} from "@components/layout/Footer/scenes/lantern/paint";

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
const SHEET = { src: "x.png", frameWidth: 10, frameHeight: 20, frames: 4, fps: 10 };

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
      expect(Object.keys(FOOTER_SCENES).sort()).toEqual([...FOOTER_SCENE_IDS].sort());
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

   it("keeps the figure, the lantern and the bench inside the stage, at human scale", () => {
      for (const [w, h] of SIZES) {
         const { figure, lantern, bench, feet, floor, spring } = layoutFor(w, h);
         expect(figure.x).toBeGreaterThanOrEqual(0);
         expect(figure.y + 114).toBe(feet); // feet on the floor, in front of the wall
         expect(feet).toBeGreaterThan(floor);
         // the arches stand well above the figure's head
         expect(feet - spring).toBeGreaterThan(1.3 * 114);
         expect(lantern.y - 13 - 9).toBeGreaterThanOrEqual(0);
         expect(bench.x1).toBeLessThan(w);
         // the lantern hangs clear of the sprite's frame
         expect(lantern.x - 7).toBeGreaterThan(figure.x + sheets.frameWidth - 1);
      }
   });

   it("paints the same picture for the same size", () => {
      const a = paintSet(400, 300);
      const b = paintSet(400, 300);
      expect(a.base).toEqual(b.base);
      expect(a.opening.some((v) => v === 1)).toBe(true);
   });

   it("lights below the lantern and leaves the wall above its cap dark", () => {
      const { lantern } = layoutFor(1280, 360);
      expect(levelAt(lantern.x, lantern.y + 52, lantern.x, lantern.y, 72)).toBe(0);
      expect(levelAt(lantern.x, lantern.y - 40, lantern.x, lantern.y, 72)).toBe(NIGHT);
      expect(levelAt(lantern.x, lantern.y, lantern.x, lantern.y, 0)).toBe(NIGHT);
   });

   it("keeps the lit group bright and lets the far arcade sink into the night", () => {
      const layout = layoutFor(1920, 360);
      const focus = layout.fx + 40;
      expect(ambientAt(layout, focus, layout.feet - 70)).toBe(1);
      expect(ambientAt(layout, layout.pier, layout.feet - 70)).toBe(1);
      expect(ambientAt(layout, focus + 700, layout.feet - 70)).toBeLessThan(0.25);
   });

   it("warms a lit colour and leaves an unlit one alone", () => {
      const [r, , b] = relight(26, 34, 51, 0.74);
      expect(r).toBeGreaterThan(b);
      expect(relight(26, 34, 51, 0)).toEqual([26, 34, 51]);
   });
});

describe("lantern intro", () => {
   it("catches, flickers, then holds the lantern lit", () => {
      expect(introAt(0).lantern).toBe("off");
      expect(introAt(470).lantern).toBe("lit");
      expect(introAt(530).lantern).toBe("off");
      expect(introAt(700).lantern).toBe("lit");
   });

   it("widens the light steadily and finishes under 2.5 s", () => {
      expect(introAt(INTRO.poolFrom).pool).toBe(0);
      let last = 0;
      for (let ms = INTRO.poolFrom; ms <= INTRO.poolTo; ms += 50) {
         const { pool } = introAt(ms);
         expect(pool).toBeGreaterThanOrEqual(last);
         last = pool;
      }
      expect(introAt(INTRO.poolTo).pool).toBe(1);
      expect(INTRO.end).toBeLessThan(2500);
      expect(introAt(INTRO.end).done).toBe(true);
      expect(introAt(INTRO.end - 1).done).toBe(false);
      // the hero's entrance starts while the light is still spreading
      expect(INTRO.heroAt).toBeGreaterThan(INTRO.poolFrom);
      expect(INTRO.heroAt).toBeLessThan(INTRO.poolTo);
   });

   it("reaches every corner and keeps a soft edge as it grows", () => {
      for (const [w, h] of [[200, 430], [640, 400], [960, 540]]) {
         const a = anchorFor(w);
         const r = fullRadius(w, h, a.x, a.y);
         for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) expect(Math.hypot(x - a.x, y - a.y)).toBeLessThanOrEqual(r);
      }
      expect(edgeFor(10)).toBe(5);
      expect(edgeFor(400)).toBeCloseTo(68);
   });

   it("draws on a 2x grid", () => {
      expect(INTRO_ART).toBe(2);
   });
});
