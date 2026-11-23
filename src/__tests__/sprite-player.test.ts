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
   edgeFor,
   fullRadius,
   INTRO,
   INTRO_ART,
   introAt,
   MASCOT,
   mascotPlace,
} from "@components/layout/intro/lanternIntro";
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
   it("forms the spark, flies it to the lantern, then the lantern catches", () => {
      expect(introAt(0).spark.phase).toBe("none");
      expect(introAt(0).lantern).toBe("off");
      expect(introAt(INTRO.sparkFrom + 10).spark.phase).toBe("forming");
      expect(introAt(INTRO.sparkLaunch + 10).spark.phase).toBe("flying");
      expect(introAt(INTRO.sparkTo - 1).lantern).toBe("off");
      expect(introAt(INTRO.sparkTo + 10).spark.phase).toBe("burst");
      expect(INTRO.catchAt).toBe(INTRO.sparkTo);
      let last = -1;
      for (let ms = INTRO.sparkLaunch; ms < INTRO.sparkTo; ms += 20) {
         const { t } = introAt(ms).spark;
         expect(t).toBeGreaterThanOrEqual(last);
         last = t;
      }
   });

   it("flickers as it catches, then holds the lantern lit", () => {
      const [[a], [b], [c]] = INTRO.flicker;
      expect(introAt(a + 5).lantern).toBe("lit");
      expect(introAt(b + 5).lantern).toBe("off");
      expect(introAt(c + 5).lantern).toBe("lit");
      for (let ms = INTRO.flicker[3][1]; ms <= INTRO.end; ms += 50) expect(introAt(ms).lantern).toBe("lit");
   });

   it("warms the name first, then spreads to the page", () => {
      expect(introAt(INTRO.catchAt - 1).name).toBe(0);
      // the name is fully reached while the pool is still small
      expect(introAt(INTRO.nameTo).name).toBe(1);
      expect(introAt(INTRO.nameTo).pool).toBeLessThan(0.5);
      expect(INTRO.poolFrom).toBeGreaterThan(INTRO.nameFrom);
      // dark while the lantern flickers off
      expect(introAt(INTRO.flicker[1][0] + 5).name).toBe(0);
      // the warmth settles to plain ink before the intro ends
      expect(introAt(INTRO.settleTo).warmth).toBe(0);
      expect(introAt(INTRO.settleFrom - 1).warmth).toBe(1);
   });

   it("widens the light steadily and ends at about 2.9 s (D-20)", () => {
      expect(introAt(INTRO.poolFrom).pool).toBe(0);
      let last = 0;
      for (let ms = INTRO.poolFrom; ms <= INTRO.poolTo; ms += 50) {
         const { pool } = introAt(ms);
         expect(pool).toBeGreaterThanOrEqual(last);
         last = pool;
      }
      expect(introAt(INTRO.poolTo).pool).toBe(1);
      expect(INTRO.end).toBeGreaterThanOrEqual(2700);
      expect(INTRO.end).toBeLessThanOrEqual(3000);
      expect(introAt(INTRO.end).done).toBe(true);
      expect(introAt(INTRO.end - 1).done).toBe(false);
      // the hero's entrance starts while the light is still spreading
      expect(INTRO.heroAt).toBeGreaterThan(INTRO.poolFrom);
      expect(INTRO.heroAt).toBeLessThan(INTRO.poolTo);
      // a mascot under the name is gone before the light reaches the page
      expect(MASCOT.nightFadeFrom + MASCOT.fadeMs).toBeLessThanOrEqual(INTRO.poolFrom + 400);
      expect(MASCOT.nightFadeFrom).toBeGreaterThan(INTRO.flicker[3][1]);
   });

   it("reaches every corner and keeps a soft edge as it grows", () => {
      for (const [w, h, ax, ay] of [[200, 430, 70, 60], [640, 400, 270, 60], [960, 540, 420, 110]]) {
         const r = fullRadius(w, h, ax, ay);
         for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) expect(Math.hypot(x - ax, y - ay)).toBeLessThanOrEqual(r);
      }
      expect(edgeFor(10)).toBe(5);
      expect(edgeFor(400)).toBeCloseTo(68);
   });

   it("draws on a 2x grid, and the lockup's lantern shares it", () => {
      expect(INTRO_ART).toBe(2);
      expect(LOCKUP_ART).toBe(INTRO_ART);
   });

   it("stands the mascot beside the name on wide screens and under it on phones", () => {
      const desk = mascotPlace(1280, 800, { left: 403, top: 112, bottom: 313, width: 468 }, 102, 69, 117);
      expect(desk.beside).toBe(true);
      expect((desk.x + desk.w) * INTRO_ART).toBeLessThanOrEqual(403);
      const phone = mascotPlace(400, 860, { left: 33, top: 128, bottom: 269, width: 329 }, 72, 69, 117);
      expect(phone.beside).toBe(false);
      for (const m of [desk, phone]) {
         const [vw, vh] = m === desk ? [1280, 800] : [400, 860];
         expect(m.x * INTRO_ART).toBeGreaterThanOrEqual(16);
         expect((m.x + m.w) * INTRO_ART).toBeLessThanOrEqual(vw);
         expect((m.y + 114) * INTRO_ART).toBeLessThanOrEqual(vh);
      }
      // feet below the name, head clear of it
      expect(phone.y * INTRO_ART).toBeGreaterThan(269);
   });
});

describe("name lockup", () => {
   it("splits the name into two lines and drops the first i's dot", () => {
      expect(splitName("Tristan Morton")).toEqual({ before: "Tr", i: "ı", after: "stan", last: "Morton" });
      expect(splitName("  Ada Lovelace ")).toEqual({ before: "Ada", i: "", after: "", last: "Lovelace" });
   });

   it("hangs the lantern just above the stem, on whole device pixels", () => {
      for (const dpr of [1, 1.5, 2]) {
         const fs = 102.4;
         const stemTop = 120.3;
         const p = placeLantern(160.7, stemTop, -48.2, fs, dpr, 403.1, 112.4);
         // the canvas lands on whole device pixels in the viewport
         expect(Math.abs((403.1 + p.left) * dpr - Math.round((403.1 + p.left) * dpr))).toBeLessThan(1e-6);
         expect(Math.abs((112.4 + p.top) * dpr - Math.round((112.4 + p.top) * dpr))).toBeLessThan(1e-6);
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

