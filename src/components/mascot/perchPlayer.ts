/* Draws one heading place of the travelling mascot (rounds 82 to 88): it
   appears hood first and vanishes feet first with the hero's spell, rests, and
   plays its gesture once when the pointer arrives or it is tapped.

   Plain DOM. `box` is an empty element the size of a frame, where the frame
   sits; `canvas` is larger by the spell's padding, so its particles have
   room. The canvas never takes the pointer: the hit test reads the sheet's
   own pixels. The loop runs only for the spell, a gesture or a moving rest,
   and only on screen in a visible tab. */

import aboutSrc from "@assets/mascot/host-about.png";
import educationSrc from "@assets/mascot/host-education.png";
import experienceSrc from "@assets/mascot/host-experience.png";
import focusSrc from "@assets/mascot/host-focus.png";
import projectsSrc from "@assets/mascot/host-projects.png";
import skillsSrc from "@assets/mascot/host-skills.png";
import statsSrc from "@assets/mascot/host-stats.png";
import contactSrc from "@assets/mascot/place-contact.png";
import { onSprite } from "@components/layout/Header/mascotHome";
import { TELEPORT } from "./travel";
import { loadImage, pixels } from "./pixels";
import { clipLength, PLACE_SHEETS, placeFrame, type PerchId } from "./places";
import { backingScale } from "./spritePlayer";
import { drawSpelled, PAD, type SpellFx } from "./spell";
import { createConstellation } from "./constellation";

const SRC: Record<PerchId, string> = {
   about: aboutSrc,
   experience: experienceSrc,
   education: educationSrc,
   skills: skillsSrc,
   projects: projectsSrc,
   services: focusSrc,
   stats: statsSrc,
   contact: contactSrc,
};

export const createPerchPlayer = (
   id: PerchId,
   box: HTMLElement,
   canvas: HTMLCanvasElement,
) => {
   const { frameWidth: fw, frameHeight: fh, clips, frames } = PLACE_SHEETS[id];
   const w = fw + PAD.l + PAD.r;
   const h = fh + PAD.t + PAD.b;
   const restMoves = clips.rest.hold.length > 1;
   // Reduced (answer 3): the rest's first frame, still; the pointer swaps in
   // the gesture's peak (its longest-held frame) while it is over the figure.
   const peak =
      clips.gesture.start +
      (clips.gesture.sequence?.[
         clips.gesture.hold.indexOf(Math.max(...clips.gesture.hold))
      ] ?? clips.gesture.hold.indexOf(Math.max(...clips.gesture.hold)));
   let reduced = false;
   canvas.style.width = `${w}px`;
   canvas.style.height = `${h}px`;

   const stage = document.createElement("canvas");
   stage.width = w;
   stage.height = h;
   let ctx: CanvasRenderingContext2D | null = null;
   let sg: CanvasRenderingContext2D | null = null;
   try {
      ctx = canvas.getContext("2d");
      sg = stage.getContext("2d");
   } catch {
      ctx = null;
   }
   const img = ctx && sg ? sg.createImageData(w, h) : null;
   const seen = new Uint8Array(w * h);

   let sheet: Uint8ClampedArray | null = null;
   let dead = false;
   let present = false;
   let onScreen = true;
   let spell: { kind: "vanish" | "appear"; at: number } | null = null;
   let restAt = 0;
   let gestureAt = -1; // when the gesture began, or -1 at rest
   let frame = clips.rest.start;
   let raf = 0;
   let drawn = "";
   let over = false; // the pointer is on the figure
   // Focus Areas weaves a constellation over the figure (constellation.ts),
   // from the raised fingertip (in the sheet's frame).
   const weave = id === "services" ? createConstellation() : null;
   // Facet faces left here (Tristan, 2026-12-02), the hand in open air.
   const TIP = [PAD.l + 8, PAD.t + 2] as const;

   const inView = () => {
      const r = box.getBoundingClientRect();
      return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
   };

   const draw = (now: number) => {
      let fx: SpellFx = { kind: "none", t: 0 };
      if (spell) {
         const ms = spell.kind === "vanish" ? TELEPORT.outMs : TELEPORT.inMs;
         const t = Math.max(0, now - spell.at) / ms;
         if (t < 1) fx = { kind: spell.kind, t };
         else {
            if (spell.kind === "appear") restAt = now;
            spell = null;
         }
      }
      const visible = present || fx.kind === "vanish";
      box.toggleAttribute("data-shown", visible);
      canvas.toggleAttribute("data-shown", visible);
      if (!visible || !sheet || !ctx || !sg || !img) return;

      if (gestureAt >= 0 && now - gestureAt >= clipLength(clips.gesture)) {
         gestureAt = -1;
         restAt = now;
      }
      frame =
         fx.kind !== "none"
            ? clips.rest.start
            : reduced
              ? over
                 ? peak
                 : clips.rest.start
              : gestureAt >= 0
                ? placeFrame(clips.gesture, now - gestureAt, false)
                : placeFrame(clips.rest, now - restAt, true);
      // the constellation moves on its own: redraw at 30 fps while it shows
      const tick30 = weave && fx.kind === "none" ? Math.floor(now / 33) : 0;
      const key = `${frame}:${fx.kind}:${fx.t.toFixed(3)}:${canvas.width}:${tick30}:${over}`;
      if (key === drawn) return;
      drawn = key;
      img.data.fill(0);
      seen.fill(0);
      const lit = sheet;
      drawSpelled(
         { data: img.data, w, h },
         seen,
         {
            w: fw,
            h: fh,
            x: PAD.l,
            y: PAD.t,
            sweep: fh,
            sweepAt: 0,
            index: (x, y) => (y * fw * frames + frame * fw + x) * 4,
            alpha: lit,
            pick: () => lit,
         },
         fx,
      );
      if (weave && fx.kind === "none") {
         const d = img.data;
         const put = (
            x: number,
            y: number,
            rgb: readonly number[],
            a: number,
         ) => {
            if (x < 0 || y < 0 || x >= w || y >= h || a <= 0) return;
            const i = (y * w + x) * 4;
            const k = Math.min(1, a);
            const under = d[i + 3] / 255;
            d[i] = rgb[0] * k + d[i] * (1 - k) * under;
            d[i + 1] = rgb[1] * k + d[i + 1] * (1 - k) * under;
            d[i + 2] = rgb[2] * k + d[i + 2] * (1 - k) * under;
            d[i + 3] = Math.max(d[i + 3], Math.round(255 * k));
         };
         const g =
            gestureAt >= 0
               ? Math.min(1, (now - gestureAt) / clipLength(clips.gesture))
               : reduced && over
                 ? 1
                 : -1;
         weave.draw(put, TIP, now, reduced && !over ? -1 : g, reduced);
      }
      sg.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(stage, 0, 0, canvas.width, canvas.height);
   };

   const running = () =>
      !dead &&
      !!sheet &&
      onScreen &&
      !document.hidden &&
      (!!spell || (present && !reduced && (gestureAt >= 0 || restMoves)));
   const tick = (now: number) => {
      draw(now);
      raf = running() ? requestAnimationFrame(tick) : 0;
   };
   const sync = () => {
      if (dead) return;
      // Nobody is watching a spell off screen: it is simply done.
      if (spell && !onScreen) spell = null;
      draw(performance.now());
      if (running()) raf ||= requestAnimationFrame(tick);
      else if (raf) {
         cancelAnimationFrame(raf);
         raf = 0;
      }
   };

   const size = () => {
      const b = backingScale(1, window.devicePixelRatio || 1);
      if (canvas.width === w * b) return;
      canvas.width = w * b;
      canvas.height = h * b;
      drawn = ""; // resizing clears the canvas
      sync();
   };

   const greet = () => {
      if (!present || spell || gestureAt >= 0 || !sheet || reduced) return;
      gestureAt = performance.now();
      sync();
   };
   const hit = (cx: number, cy: number) => {
      if (!sheet || !present) return false;
      const r = box.getBoundingClientRect();
      return onSprite(
         sheet,
         fw * frames,
         fw,
         fh,
         frame,
         cx - r.left,
         cy - r.top,
      );
   };
   // Once per arrival.
   const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const now = hit(e.clientX, e.clientY);
      if (now && !over) greet();
      if (now !== over) {
         over = now;
         if (reduced) sync();
      }
   };
   const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const now = hit(e.clientX, e.clientY);
      if (now) greet();
      if (reduced && now !== over) {
         over = now;
         sync();
      }
   };
   window.addEventListener("pointermove", onMove, { passive: true });
   window.addEventListener("pointerdown", onDown, { passive: true });
   window.addEventListener("resize", size);
   document.addEventListener("visibilitychange", sync);
   const io =
      typeof IntersectionObserver === "function"
         ? new IntersectionObserver((entries) => {
              onScreen = entries.at(-1)?.isIntersecting ?? onScreen;
              sync();
           })
         : null;
   io?.observe(box);
   size();

   void loadImage(SRC[id]).then((loaded) => {
      if (dead || !loaded) return;
      sheet = pixels(loaded);
      // A place reached before its sheet arrived appears now.
      if (spell) spell = { ...spell, at: performance.now() };
      sync();
   });

   return {
      /** Reduced: still frames and instant swaps (answer 3). */
      setReduced: (next: boolean) => {
         if (dead || next === reduced) return;
         reduced = next;
         gestureAt = -1;
         drawn = "";
         sync();
      },
      /** Whether the mascot is here; `instant` skips the spell. */
      setPresent: (next: boolean, instant = false) => {
         if (dead || next === present) return;
         present = next;
         gestureAt = -1;
         const now = performance.now();
         restAt = now;
         onScreen = inView();
         spell =
            instant || !onScreen
               ? null
               : { kind: next ? "appear" : "vanish", at: now };
         sync();
      },
      inView: () => present && inView(),
      destroy: () => {
         dead = true;
         cancelAnimationFrame(raf);
         io?.disconnect();
         window.removeEventListener("pointermove", onMove);
         window.removeEventListener("pointerdown", onDown);
         window.removeEventListener("resize", size);
         document.removeEventListener("visibilitychange", sync);
      },
   };
};
