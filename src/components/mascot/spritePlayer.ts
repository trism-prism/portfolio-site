/* Plays a pixel-art sprite sheet (frames side by side, one row) on a canvas.

   Pixels stay square and crisp. The canvas draws each art pixel as a whole
   number of device pixels, never smoothed, and the page only ever asks for a
   whole-number scale. Plain DOM, not a React component, so footer scenes
   (which are plain DOM) and React callers can both use it.

   It draws only when the frame changes, holds still while not playing,
   resumes in phase, and shows its rest frame in Reduced. Where a canvas has
   no 2D context (tests, very old browsers) every call is a safe no-op. */

export interface SpriteSheet {
   src: string;
   frameWidth: number;
   frameHeight: number;
   frames: number;
   fps: number;
}

export interface SpritePlayer {
   canvas: HTMLCanvasElement;
   /** Resolves once the sheet has loaded (or failed to): the first frame is up. */
   ready: Promise<void>;
   /** CSS pixels per art pixel. Rounded to a whole number, at least 1. */
   setScale(scale: number): void;
   setPlaying(playing: boolean): void;
   /** Reduced shows the rest frame and never loops. */
   setReduced(reduced: boolean): void;
   destroy(): void;
}

/** The frame showing after `elapsedMs` of play. */
export const frameAt = (elapsedMs: number, fps: number, frames: number) =>
   frames <= 1 || fps <= 0
      ? 0
      : Math.floor((Math.max(0, elapsedMs) * fps) / 1000) % frames;

/** Device pixels per art pixel: whole, so no art pixel is drawn wider than its neighbour. */
export const backingScale = (scale: number, dpr: number) =>
   Math.max(1, Math.round(scale * (dpr > 0 ? dpr : 1)));

export const createSpritePlayer = (
   sheet: SpriteSheet,
   { scale: initialScale = 1, restFrame = 0 } = {},
): SpritePlayer => {
   const { frameWidth: fw, frameHeight: fh, frames, fps } = sheet;
   const canvas = document.createElement("canvas");
   canvas.className = "sprite-player";
   canvas.setAttribute("aria-hidden", "true");
   let ctx: CanvasRenderingContext2D | null = null;
   try {
      ctx = canvas.getContext("2d");
   } catch {
      ctx = null;
   }

   let scale = Math.max(1, Math.round(initialScale));
   let backing = 0;
   let playing = false;
   let reduced = false;
   let loaded = false;
   let dead = false;
   let shown = -1;
   let raf = 0;
   let elapsed = 0;
   let last = 0;

   const img = new Image();
   img.decoding = "async";

   const draw = (frame: number) => {
      if (!ctx || !loaded || frame === shown) return;
      shown = frame;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
         img,
         frame * fw,
         0,
         fw,
         fh,
         0,
         0,
         canvas.width,
         canvas.height,
      );
   };
   const current = () => (reduced ? restFrame : frameAt(elapsed, fps, frames));

   const size = () => {
      const next = backingScale(scale, window.devicePixelRatio || 1);
      canvas.style.width = `${fw * scale}px`;
      canvas.style.height = `${fh * scale}px`;
      if (next === backing) return;
      backing = next;
      canvas.width = fw * next;
      canvas.height = fh * next;
      shown = -1; // resizing clears the canvas
      draw(current());
   };

   const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      elapsed += now - last;
      last = now;
      draw(frameAt(elapsed, fps, frames));
   };
   const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
   };
   const start = () => {
      if (dead || raf || !playing || reduced || !loaded || frames <= 1) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
   };

   const ready = new Promise<void>((resolve) => {
      img.onload = () => {
         if (dead) return resolve();
         loaded = true;
         size();
         draw(current());
         start();
         resolve();
      };
      img.onerror = () => resolve();
   });
   size();
   img.src = sheet.src;

   return {
      canvas,
      ready,
      setScale: (next) => {
         if (dead) return;
         scale = Math.max(1, Math.round(next));
         size();
      },
      setPlaying: (next) => {
         if (dead || next === playing) return;
         playing = next;
         if (next) start();
         else stop();
      },
      setReduced: (next) => {
         if (dead || next === reduced) return;
         reduced = next;
         if (next) {
            stop();
            draw(restFrame);
         } else start();
      },
      destroy: () => {
         if (dead) return;
         dead = true;
         stop();
         img.onload = null;
         img.onerror = null;
         canvas.remove();
      },
   };
};
