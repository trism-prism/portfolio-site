/* The tower clock's hands, live (Tristan, round 4 to 6, 2026-12-04): read
   from the visitor's own clock each time, so the time is right to the
   second and survives a reload. The face is drawn once; the hands are
   drawn again only when a pixel of them would change, and not at all
   while the dial is off screen or the tab is hidden. */

import { watchVisibility } from "@hooks/usePauseOffscreen";
import {
   clockTime,
   dialOuter,
   drawFace,
   drawHands,
   zoneOf,
   type ClockTime,
} from "./clock";

/** How often the hands are checked: a minute hand of the largest dial
    moves a pixel at its tip every few seconds, so a quarter second keeps
    every step on time. */
const CHECK_MS = 250;

/** The hands' pixels as a number, to tell when a redraw would change any. */
const handsKey = (cx: number, cy: number, R: number, t: ClockTime) => {
   let k = 0;
   drawHands(
      (x, y) => {
         k = (Math.imul(k, 31) + (y << 8) + x) | 0;
      },
      cx,
      cy,
      R,
      t,
   );
   return k;
};

/** Draws a live dial of face radius R into `canvas` (sized here) and
    keeps it on time. Returns the cleanup. */
export const startClock = (canvas: HTMLCanvasElement, R: number) => {
   const N = dialOuter(R) * 2 + 3;
   const c = Math.floor(N / 2);
   canvas.width = N;
   canvas.height = N;
   canvas.style.width = `${N}px`;
   canvas.style.height = `${N}px`;
   const g = canvas.getContext("2d");
   if (!g) return () => {};
   const face = g.createImageData(N, N);
   const put =
      (img: ImageData) => (x: number, y: number, col: readonly number[]) => {
         if (x < 0 || y < 0 || x >= N || y >= N) return;
         const i = (y * N + x) * 4;
         img.data[i] = col[0];
         img.data[i + 1] = col[1];
         img.data[i + 2] = col[2];
         img.data[i + 3] = 255;
      };
   drawFace(put(face), c, c, R);
   const zone = zoneOf();
   let key: number | null = null;
   let timer = 0;
   let onScreen = false;
   const tick = () => {
      timer = 0;
      const t = clockTime(Date.now(), zone);
      const k = handsKey(c, c, R, t);
      if (k !== key) {
         key = k;
         const img = new ImageData(new Uint8ClampedArray(face.data), N, N);
         drawHands(put(img), c, c, R, t);
         g.putImageData(img, 0, 0);
      }
      if (onScreen && !document.hidden)
         timer = window.setTimeout(tick, CHECK_MS);
   };
   const resume = () => {
      if (!timer && onScreen && !document.hidden) tick();
   };
   const pause = () => {
      window.clearTimeout(timer);
      timer = 0;
   };
   const onVisibility = () => (document.hidden ? pause() : resume());
   document.addEventListener("visibilitychange", onVisibility);
   const unwatch = watchVisibility(canvas, "100px 0px", (visible) => {
      onScreen = visible;
      if (visible) resume();
      else pause();
   });
   // the right time from the first frame, wherever the dial is
   tick();
   return () => {
      pause();
      unwatch();
      document.removeEventListener("visibilitychange", onVisibility);
   };
};
