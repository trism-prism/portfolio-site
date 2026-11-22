import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
   backingScale,
   createSpritePlayer,
   frameAt,
} from "@components/mascot/spritePlayer";
import { FOOTER_SCENES } from "@components/layout/Footer/scenes/registry";
import { FOOTER_SCENE_IDS } from "@components/layout/Footer/scenes/types";
import sheets from "@assets/mascot/sheets.json";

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

   it("ships an idle loop that fits the footer stage at a whole-number scale", () => {
      expect(sheets.loops.idle.frames).toBeGreaterThan(1);
      // both footer heights (300 and 360 px) fit the figure at 2x
      expect(Math.floor((300 * 0.82) / sheets.frameHeight)).toBe(2);
      expect(Math.floor((360 * 0.82) / sheets.frameHeight)).toBe(2);
   });
});
