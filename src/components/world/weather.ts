/* L3, the weather (spec 3.1; answer 6), one canvas over the world and under
   the page: light diagonal rain while the upper tower (Hero, About) is in
   view, 16 streaks on phones and 24 on desks at about 0.2; in the hall
   (Experience to Stats) no rain, only up to 10 dust motes drifting near the
   flanks at 0.14. Smooth, as weather is (M-1), capped at 30 fps, at most 40
   particles, stopped in a hidden tab, in Reduced and between zones. */

import { backingScale } from "@components/mascot/spritePlayer";

interface Zones {
   /** Page scroll positions: rain until rainTo, motes from..to. */
   rainTo: number;
   motesFrom: number;
   motesTo: number;
}

const FRAME_MS = 1000 / 30;
const RAIN = "rgb(49 66 97 / 0.9)"; // the highlight cap's high end
const MOTE = "rgb(143 152 170 / 0.14)";

export const createWeather = (
   canvas: HTMLCanvasElement,
   zones: () => Zones,
) => {
   const ctx = canvas.getContext("2d");
   let reduced = false;
   let raf = 0;
   let last = 0;
   let w = 0;
   let h = 0;
   let scale = 1;
   type P = { x: number; y: number; v: number };
   let rain: P[] = [];
   let motes: P[] = [];
   // deterministic seeds, so every load starts the same
   let seed = 7;
   const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
   };

   const size = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      scale = backingScale(1, window.devicePixelRatio || 1);
      canvas.width = w * scale;
      canvas.height = h * scale;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const n = w < 768 ? 16 : 24;
      rain = Array.from({ length: n }, () => ({
         x: rnd() * w,
         y: rnd() * h,
         v: 220 + rnd() * 120,
      }));
      const flank = Math.max(40, (w - 1040) / 2);
      motes = Array.from({ length: w < 768 ? 6 : 10 }, (_, i) => ({
         x: i % 2 ? w - rnd() * flank : rnd() * flank,
         y: rnd() * h,
         v: 6 + rnd() * 8,
      }));
   };

   const which = () => {
      const z = zones();
      const y = window.scrollY;
      if (y < z.rainTo) return "rain";
      if (y + h > z.motesFrom && y < z.motesTo) return "motes";
      return "none";
   };

   const draw = (dt: number) => {
      if (!ctx) return;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const kind = which();
      if (kind === "rain") {
         ctx.fillStyle = RAIN;
         ctx.globalAlpha = 0.2;
         for (const p of rain) {
            p.y += p.v * dt;
            p.x += p.v * dt * 0.25;
            if (p.y > h) {
               p.y = -4;
               p.x = rnd() * w;
            }
            const x = Math.round(p.x);
            const y = Math.round(p.y);
            ctx.fillRect(x, y, 1, 2);
            ctx.fillRect(x + 1, y + 2, 1, 2);
         }
      } else if (kind === "motes") {
         ctx.fillStyle = MOTE;
         ctx.globalAlpha = 1;
         for (const p of motes) {
            p.y -= p.v * dt;
            if (p.y < -2) p.y = h + 2;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
         }
      }
      ctx.globalAlpha = 1;
      return kind;
   };

   const tick = (now: number) => {
      raf = 0;
      if (reduced || document.hidden) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      if (now - last >= FRAME_MS) {
         last = now;
         draw(dt);
      }
      raf = requestAnimationFrame(tick);
   };
   const start = () => {
      if (raf || reduced || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
   };
   const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
   };
   const onVis = () => (document.hidden ? stop() : start());

   size();
   window.addEventListener("resize", size, { passive: true });
   document.addEventListener("visibilitychange", onVis);

   return {
      setReduced: (next: boolean) => {
         reduced = next;
         if (reduced) stop();
         else start();
      },
      destroy: () => {
         stop();
         window.removeEventListener("resize", size);
         document.removeEventListener("visibilitychange", onVis);
      },
   };
};
