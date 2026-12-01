import { useEffect, useRef } from "react";
import useMotionPreference from "@hooks/useMotionPreference";
import {
   FLANK_TILE,
   HALL_TILE,
   paintFlank,
   paintHallTile,
   paintStripA,
   paintStripB,
   paintZone1,
   type Canvas,
} from "./paintWorld";
import { createWeather } from "./weather";

/* The world behind the page (spec 3.1; answers 4, 5, 6): fixed, behind
   everything, pointer-events none, decorative.
   - L0: the night's gradient, still.
   - L1 (0.12x): the zones and strips, placed from the sections' real
     positions so the vault cap closes over About's foot, the hall runs from
     Experience to Stats, and the ground-floor arches meet the footer.
   - L2 (0.25x): the flanks' pilasters, from 768 px (a 44 px trim) and full
     with dim sconces from 1280.
   - L3: rain over Zone 1, motes in Zone 2 (weather.ts); none in Reduced.
   - L4: a light feathered scrim behind the column (answer 4: cards carry
     the dense copy, so the scrim stays 35 %).
   One passive scroll handler writes --sy on this element alone; only
   transforms move. Reduced holds every layer at 0. */

const L1_RATE = 0.12;
const L2_RATE = 0.25;
const STRIP_A = 320;
const STRIP_B = 480;
const COLUMN = 1040;

const toUrl = (c: Canvas) =>
   new Promise<string>((resolve) => {
      const el = document.createElement("canvas");
      el.width = c.w;
      el.height = c.h;
      const ctx = el.getContext("2d");
      if (!ctx || !c.w || !c.h) return resolve("");
      const img = ctx.createImageData(c.w, c.h);
      img.data.set(c.data);
      ctx.putImageData(img, 0, 0);
      el.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : ""));
   });

const docTop = (id: string) => {
   const el = document.getElementById(id);
   return el ? el.getBoundingClientRect().top + window.scrollY : null;
};

const World = () => {
   const rootRef = useRef<HTMLDivElement>(null);
   const l1Ref = useRef<HTMLDivElement>(null);
   const l2Ref = useRef<HTMLDivElement>(null);
   const weatherRef = useRef<HTMLCanvasElement>(null);
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const root = rootRef.current;
      const l1 = l1Ref.current;
      const l2 = l2Ref.current;
      const rainCanvas = weatherRef.current;
      if (!root || !l1 || !l2 || !rainCanvas) return;
      let dead = false;
      let urls: string[] = [];
      let paintedW = 0;
      let layoutTimer = 0;
      let zones = { rainTo: 0, motesFrom: 0, motesTo: 0 };
      const weather = createWeather(rainCanvas, () => zones);

      const el = (cls: string) => l1.querySelector<HTMLElement>(cls);
      const place = () => {
         layoutTimer = 0;
         const vh = window.innerHeight;
         const max = Math.max(0, document.documentElement.scrollHeight - vh);
         const ly = (d: number) => Math.round(vh / 2 + L1_RATE * (d - vh / 2));
         const aboutEnd = (docTop("experience") ?? docTop("about") ?? vh) || vh;
         const contact = docTop("contact") ?? max;
         const footer = document
            .querySelector("footer")
            ?.getBoundingClientRect().top;
         const footerTop =
            footer === undefined ? max + vh : footer + window.scrollY;
         // The first screen is always the upper tower: the hero never shows
         // the vault cap, even where the slow layer would bring it in early.
         const aTop = Math.max(vh, ly(aboutEnd) - STRIP_A / 2);
         const bTop = Math.max(aTop + STRIP_A, ly(footerTop) - STRIP_B);
         const set = (cls: string, top: number, height: number) => {
            const n = el(cls);
            if (!n) return;
            // A transform, not top: moving it never counts as a layout shift.
            n.style.transform = `translateY(${top}px)`;
            n.style.height = `${Math.max(0, height)}px`;
         };
         set(".world-zone1", 0, aTop);
         set(".world-strip-a", aTop, STRIP_A);
         set(".world-hall", aTop + STRIP_A, bTop - aTop - STRIP_A);
         set(".world-strip-b", bTop, STRIP_B);
         l1.style.height = `${bTop + STRIP_B + vh}px`;
         l2.style.height = `${vh + L2_RATE * max + vh}px`;
         // Weather by the page's scroll: rain until About ends, motes from
         // Experience until Contact.
         zones = { rainTo: aboutEnd, motesFrom: aboutEnd, motesTo: contact };
      };
      const queuePlace = () => {
         window.clearTimeout(layoutTimer);
         layoutTimer = window.setTimeout(place, 200);
      };

      const paint = async () => {
         const vw = document.documentElement.clientWidth;
         if (vw === paintedW) return;
         paintedW = vw;
         const vh = window.innerHeight;
         const flank = Math.max(
            0,
            Math.min(440, Math.floor((vw - COLUMN) / 2)),
         );
         const flankW = vw >= 1280 ? flank : vw >= 768 ? 44 : 0;
         const sconce = vw >= 1280;
         const jobs: [string, Canvas][] = [
            [".world-zone1", paintZone1(vw, Math.max(vh, 1200))],
            [".world-strip-a", paintStripA(vw, STRIP_A)],
            [".world-hall", paintHallTile(vw)],
            [".world-strip-b", paintStripB(vw, STRIP_B)],
         ];
         const flanks: [HTMLElement | null, Canvas][] = [
            [
               l2.querySelector(".world-flank-l"),
               paintFlank(flankW, -1, sconce),
            ],
            [l2.querySelector(".world-flank-r"), paintFlank(flankW, 1, sconce)],
         ];
         const next = await Promise.all([
            ...jobs.map(([, c]) => toUrl(c)),
            ...flanks.map(([, c]) => toUrl(c)),
         ]);
         if (dead) return next.forEach((u) => u && URL.revokeObjectURL(u));
         urls.forEach((u) => u && URL.revokeObjectURL(u));
         urls = next;
         jobs.forEach(([cls], i) => {
            const n = el(cls);
            if (n) n.style.backgroundImage = next[i] ? `url(${next[i]})` : "";
         });
         flanks.forEach(([n], i) => {
            if (!n) return;
            const u = next[jobs.length + i];
            n.style.width = `${flankW}px`;
            n.style.backgroundImage = u && flankW ? `url(${u})` : "";
            n.style.backgroundSize = `${flankW}px ${FLANK_TILE}px`;
         });
         const hall = el(".world-hall");
         if (hall) hall.style.backgroundSize = `${vw}px ${HALL_TILE}px`;
         place();
         root.dataset.ready = "";
      };

      // Paint once the page has had its first frames, then on width changes.
      const paintTimer = window.setTimeout(() => void paint(), 300);

      let frame = 0;
      const onScroll = () => {
         frame ||= requestAnimationFrame(() => {
            frame = 0;
            root.style.setProperty("--sy", String(window.scrollY));
         });
      };
      if (!reducedMotion) {
         window.addEventListener("scroll", onScroll, { passive: true });
         onScroll();
      } else root.style.setProperty("--sy", "0");
      weather.setReduced(reducedMotion);
      const onResize = () => {
         queuePlace();
         void paint();
      };
      window.addEventListener("resize", onResize, { passive: true });
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(queuePlace)
            : null;
      ro?.observe(document.body);
      return () => {
         dead = true;
         window.removeEventListener("scroll", onScroll);
         window.removeEventListener("resize", onResize);
         ro?.disconnect();
         cancelAnimationFrame(frame);
         window.clearTimeout(layoutTimer);
         window.clearTimeout(paintTimer);
         weather.destroy();
         urls.forEach((u) => u && URL.revokeObjectURL(u));
      };
   }, [reducedMotion]);

   return (
      <div ref={rootRef} className="world" aria-hidden="true">
         <div ref={l1Ref} className="world-layer world-l1">
            <div className="world-zone1" />
            <div className="world-strip-a" />
            <div className="world-hall" />
            <div className="world-strip-b" />
         </div>
         <div ref={l2Ref} className="world-layer world-l2">
            <div className="world-flank-l" />
            <div className="world-flank-r" />
         </div>
         <canvas ref={weatherRef} className="world-weather" />
         <div className="world-scrim" />
      </div>
   );
};

export default World;
