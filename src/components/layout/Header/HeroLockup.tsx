import { useEffect, useRef } from "react";
import { getName } from "@data/copyShell";
import {
   drawLanternBody,
   IRON,
   LANTERN_MAP,
   LANTERN_OX,
} from "@components/lantern/lanternArt";
import {
   isLockupHeld,
   registerLockup,
   type LanternLook,
   type LockupLight,
} from "@utils/lockupBridge";
import { litRainPool, placeLitRain } from "@components/world/litRain";
import {
   LOCKUP_ART,
   NAV_BAR_HEIGHT,
   placeLantern,
   splitName,
   type LanternPlacement,
} from "./lockup";

/** The radius of the rain the hero's lantern lights. */
const LIT_RAIN_R = 80;
const FACE = '400 1em "Young Serif"';
const INK = "#ebe4d6"; // spec text
const UNLIT = "#1b2030"; // the name before the lantern catches: half seen on the night
const WARM = [196, 238, 252] as const; // the lantern's light on the nearest letters: its cyan flame (D-28)

const hex = (c: string) =>
   [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: readonly number[], b: readonly number[], t: number) =>
   `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ")})`;
const INK_RGB = hex(INK);
const UNLIT_RGB = hex(UNLIT);

/**
 * The hero's headline: the name, stacked, with the lantern as the dot of
 * its i (style spec D-20). It never moves. The intro raises it above the
 * night, lights the lantern and warms the letters through the handle it
 * registers; at rest the lantern hangs lit and the name is plain ink.
 *
 * Screen readers get the name as written; the dotless ı and the lantern
 * are decoration.
 */
const HeroLockup = () => {
   const name = getName();
   const parts = splitName(name);
   const rootRef = useRef<HTMLHeadingElement>(null);
   const linesRef = useRef<HTMLSpanElement>(null);
   const iRef = useRef<HTMLSpanElement>(null);
   const markRef = useRef<HTMLSpanElement>(null);
   const canvasRef = useRef<HTMLCanvasElement>(null);

   useEffect(() => {
      const root = rootRef.current;
      const lines = linesRef.current;
      const iSpan = iRef.current;
      const mark = markRef.current;
      const canvas = canvasRef.current;
      if (!root || !lines || !iSpan || !mark || !canvas) return;
      let ctx: CanvasRenderingContext2D | null;
      try {
         ctx = canvas.getContext("2d");
      } catch {
         ctx = null;
      }
      if (!ctx || typeof ctx.measureText !== "function") return;
      const g = ctx;

      let place: LanternPlacement | null = null;
      let lantern: LanternLook = { state: isLockupHeld() ? "off" : "lit" };
      let fontSize = 0;
      let cancelled = false;
      // The rain the lantern lights (litRain.ts), under the letters.
      const pool = litRainPool(0, 0, LIT_RAIN_R);
      pool.hidden = lantern.state !== "lit";
      root.prepend(pool);
      let unregister: (() => void) | null = null;

      const draw = () => {
         if (!place) return;
         const dpr = window.devicePixelRatio || 1;
         const b = Math.max(1, Math.round(LOCKUP_ART * dpr));
         const cols = LANTERN_MAP[0].length;
         // One spare row below, for the jolt when the spark strikes.
         const rows = place.chainRows + LANTERN_MAP.length + 1;
         if (canvas.width !== cols * b || canvas.height !== rows * b) {
            canvas.width = cols * b;
            canvas.height = rows * b;
         }
         g.setTransform(b, 0, 0, b, 0, 0);
         g.imageSmoothingEnabled = false;
         g.clearRect(0, 0, cols, rows);
         const put = (x: number, y: number, c: string) => {
            g.fillStyle = c;
            g.fillRect(x, y, 1, 1);
         };
         // Links alternate by their row on the page, so the intro's stretch above joins in step.
         const row0 = Math.round(
            (root.getBoundingClientRect().top + window.scrollY + place.top) /
               LOCKUP_ART,
         );
         const dy = lantern.dy ?? 0;
         for (let y = 0; y < place.chainRows + dy; y++)
            put(LANTERN_OX, y, (row0 + y) % 2 ? IRON.mid : IRON.dark);
         // Lit, the hero's lantern burns with the spell's prism light (D-28).
         const glass =
            lantern.glass ?? (lantern.state === "lit" ? "prism" : undefined);
         drawLanternBody(
            put,
            LANTERN_OX,
            place.chainRows + 13 + dy,
            lantern.state,
            0,
            glass,
         );
      };

      const measure = () => {
         const section = root.closest("section") ?? document.body;
         const rr = root.getBoundingClientRect();
         const cs = getComputedStyle(root);
         fontSize = parseFloat(cs.fontSize);
         g.font = `400 ${fontSize}px ${cs.fontFamily}`;
         const m = g.measureText(parts.i);
         const ir = iSpan.getBoundingClientRect();
         const baseline = mark.getBoundingClientRect().top - rr.top;
         const stemX =
            ir.left -
            rr.left +
            (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
         const stemTop = baseline - m.actualBoundingBoxAscent;
         const navH =
            document.querySelector(".lh-nav")?.getBoundingClientRect().height ||
            NAV_BAR_HEIGHT;
         const ceiling = section.getBoundingClientRect().top + navH - rr.top;
         place = placeLantern(
            stemX,
            stemTop,
            ceiling,
            fontSize,
            window.devicePixelRatio || 1,
            rr.left,
            rr.top,
         );
         Object.assign(canvas.style, {
            left: `${place.left}px`,
            top: `${place.top}px`,
            width: `${place.width}px`,
            height: `${place.height + LOCKUP_ART}px`,
         });
         placeLitRain(pool, place.glassX, place.glassY, LIT_RAIN_R);
         draw();
      };

      const lineEls = () => Array.from(lines.children) as HTMLElement[];
      const setLight = (light: LockupLight | null) => {
         for (const el of lineEls()) {
            if (!light || !place) {
               el.classList.remove("is-lighting");
               el.style.backgroundImage = "";
               continue;
            }
            const rr = root.getBoundingClientRect();
            const lr = el.getBoundingClientRect();
            const x = rr.left + place.glassX - lr.left;
            const y = rr.top + place.glassY - lr.top;
            const r = Math.max(1, light.radius);
            const core = Math.min(r * 0.5, fontSize * 1.6);
            const dim = Math.max(core, r * 0.8);
            el.style.backgroundImage = `radial-gradient(circle at ${x}px ${y}px, ${mix(INK_RGB, WARM, light.warmth)} 0px, ${INK} ${core}px, ${mix(INK_RGB, UNLIT_RGB, 0.55)} ${dim}px, ${UNLIT} ${r}px)`;
            el.classList.add("is-lighting");
         }
      };

      const ready = () => {
         if (cancelled) return;
         // The intro keeps the name hidden until its face is in, so the
         // night never shows the fallback serif swapping out.
         root.dataset.ready = "";
         if (!parts.i) return;
         measure();
         unregister = registerLockup({
            glass: () => {
               const rr = root.getBoundingClientRect();
               return {
                  x: rr.left + (place?.glassX ?? 0),
                  y: rr.top + (place?.glassY ?? 0),
               };
            },
            chain: () => {
               const rr = root.getBoundingClientRect();
               return {
                  x: rr.left + (place?.left ?? 0) + LANTERN_OX * LOCKUP_ART,
                  width: LOCKUP_ART,
                  top: rr.top + (place?.top ?? 0),
               };
            },
            box: () => lines.getBoundingClientRect(),
            fontSize: () => fontSize,
            setLantern: (look) => {
               lantern = typeof look === "string" ? { state: look } : look;
               pool.hidden = lantern.state !== "lit";
               draw();
            },
            setLight,
         });
      };

      // Measure only once the face is in: the stem's height comes from its metrics.
      const fonts = document.fonts;
      if (fonts?.load)
         fonts.load(FACE, parts.before + parts.i).then(ready, ready);
      else ready();

      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(() => place && measure())
            : null;
      ro?.observe(root);
      const onResize = () => place && measure();
      window.addEventListener("resize", onResize);
      return () => {
         cancelled = true;
         pool.remove();
         ro?.disconnect();
         window.removeEventListener("resize", onResize);
         unregister?.();
         setLight(null);
      };
   }, [parts.before, parts.i]);

   return (
      <h1 ref={rootRef} className="hero-lockup">
         <span className="sr-only">{name}</span>
         <span ref={linesRef} className="hero-lockup-lines" aria-hidden="true">
            <span className="hero-lockup-line">
               {parts.before}
               {parts.i && (
                  <span ref={iRef} className="hero-lockup-i">
                     {parts.i}
                     <span ref={markRef} className="hero-lockup-mark" />
                  </span>
               )}
               {parts.after}
            </span>
            {parts.last && (
               <span className="hero-lockup-line hero-lockup-last">
                  {parts.last}
               </span>
            )}
         </span>
         <canvas
            ref={canvasRef}
            className="hero-lockup-lantern"
            aria-hidden="true"
         />
      </h1>
   );
};

export default HeroLockup;
