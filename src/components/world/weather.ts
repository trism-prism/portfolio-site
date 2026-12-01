/* The rain (Tristan, 2026-12-01): one canvas over the world's halls and
   under its flanks and the page, so it falls through every window and
   arch, and never over a card. Three depths: far (short, dim, slow), mid,
   and near (long, brighter, fast, only beside the column, in the flanks).
   It thickens as the page descends, from about half to all of it, so the
   footer's close-up rain is where the world was already heading. A slight
   slant, the footer's. 30 fps, at most 110 streaks (60 on phones),
   stopped in a hidden tab and in Reduced. */

import { backingScale } from "@components/mascot/spritePlayer";

interface State {
   /** How far down the page, 0 to 1. */
   depth: number;
   /** The flanks' width: near rain only falls there. */
   flank: number;
}

const FRAME_MS = 1000 / 30;
const SLANT = 0.08; // px across per px down, as the footer's rain

interface Depth {
   desk: number;
   phone: number;
   speed: [number, number];
   len: [number, number];
   colour: string;
   near?: boolean;
}

const DEPTHS: Depth[] = [
   {
      desk: 60,
      phone: 38,
      speed: [150, 210],
      len: [4, 6],
      colour: "rgb(52 68 100 / 0.7)",
   },
   {
      desk: 34,
      phone: 22,
      speed: [300, 380],
      len: [8, 11],
      colour: "rgb(78 98 140 / 0.65)",
   },
   {
      desk: 16,
      phone: 0,
      speed: [540, 660],
      len: [14, 18],
      colour: "rgb(124 144 186 / 0.55)",
      near: true,
   },
];

export const createWeather = (
   canvas: HTMLCanvasElement,
   state: () => State,
) => {
   const ctx = canvas.getContext("2d");
   let reduced = false;
   let raf = 0;
   let last = 0;
   let w = 0;
   let h = 0;
   let scale = 1;
   type Drop = { x: number; y: number; v: number; len: number };
   let layers: Drop[][] = [];
   // deterministic seeds, so every load starts the same
   let seed = 7;
   const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
   };
   const nearX = (flank: number) =>
      rnd() < 0.5 ? rnd() * flank : w - rnd() * flank;

   const size = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      scale = backingScale(1, window.devicePixelRatio || 1);
      canvas.width = w * scale;
      canvas.height = h * scale;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const phone = w < 768;
      const { flank } = state();
      layers = DEPTHS.map((d) =>
         Array.from({ length: phone ? d.phone : d.desk }, () => ({
            x: d.near ? nearX(flank) : rnd() * w,
            y: rnd() * h,
            v: d.speed[0] + rnd() * (d.speed[1] - d.speed[0]),
            len: Math.round(d.len[0] + rnd() * (d.len[1] - d.len[0])),
         })),
      );
   };

   const draw = (dt: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { depth, flank } = state();
      // from about half the rain at the top of the page to all of it
      const share = 0.45 + 0.55 * Math.min(1, depth * 1.15);
      layers.forEach((drops, li) => {
         const d = DEPTHS[li];
         if (d.near && flank < 24) return;
         ctx.fillStyle = d.colour;
         const n = Math.round(drops.length * share);
         for (let i = 0; i < drops.length; i++) {
            const p = drops[i];
            p.y += (p.v * dt) / 1000;
            p.x -= (SLANT * p.v * dt) / 1000;
            if (p.y - p.len > h || p.x < -4) {
               p.y = -p.len - rnd() * h * 0.2;
               p.x = d.near ? nearX(flank) : rnd() * (w + h * SLANT);
            }
            if (i >= n) continue;
            // a streak in two runs, a pixel apart: the slant at 1x
            const half = Math.ceil(p.len / 2);
            const x = Math.round(p.x);
            const y = Math.round(p.y);
            ctx.fillRect(x * scale, (y - p.len) * scale, scale, half * scale);
            ctx.fillRect(
               (x - 1) * scale,
               (y - p.len + half) * scale,
               scale,
               (p.len - half) * scale,
            );
         }
      });
   };

   const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      const dt = last ? Math.min(100, now - last) : FRAME_MS;
      last = now;
      draw(dt);
   };

   const sync = () => {
      const run = !reduced && !document.hidden;
      if (run && !raf) {
         last = 0;
         raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
         cancelAnimationFrame(raf);
         raf = 0;
      }
      if (reduced && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
   };

   const onResize = () => size();
   size();
   window.addEventListener("resize", onResize, { passive: true });
   document.addEventListener("visibilitychange", sync);

   return {
      setReduced: (next: boolean) => {
         reduced = next;
         sync();
      },
      destroy: () => {
         cancelAnimationFrame(raf);
         raf = 0;
         window.removeEventListener("resize", onResize);
         document.removeEventListener("visibilitychange", sync);
      },
   };
};
