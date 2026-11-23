import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getUiCopy } from "@data/ui";
import { markIntroActive, markIntroDone } from "@utils/introState";
import { holdLockup, releaseLockup, whenLockup } from "@utils/lockupBridge";
import useMotionPreference from "@hooks/useMotionPreference";
import idleSheet from "@assets/mascot/idle.png";
import sheets from "@assets/mascot/sheets.json";
import { createLanternIntro, type MascotSheet } from "./intro/lanternIntro";

/** Every full page load; never on deep links, in the site's Reduced mode, when
    the OS asks for reduced motion, or in tests. */
const shouldShowIntro = (reducedMotion: boolean) => {
   if (reducedMotion || import.meta.env.MODE === "test") return false;
   if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
   return !globalThis.location?.hash;
};

/** How long the night may wait for the name's face and the mascot before
    the intro gives up and simply shows the page. */
const READY_WITHIN = 1500;

const loadMascot = (): Promise<MascotSheet | null> =>
   new Promise((resolve) => {
      const image = new Image();
      const { frameWidth, frameHeight } = sheets;
      const { frames, fps } = sheets.loops.idle;
      image.onload = () => resolve({ image, frameWidth, frameHeight, frames, fps });
      image.onerror = () => resolve(null);
      image.src = idleSheet;
   });

const within = <T,>(p: Promise<T>, ms: number, fallback: T) =>
   Promise.race([p, new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms))]);

/**
 * The Lantern Hours intro (style spec D-17, D-20). The name sits on a rainy
 * night with the lantern as the dot of its i; the mascot casts a spark that
 * lights it, and the light warms the name, then spreads until the page is
 * revealed. The name is the hero's own headline, raised above the night
 * while this runs, so nothing moves at the hand-over. About 2.9 s. Any
 * click, tap, key or wheel skips it, and so does the visible skip control.
 * Decorative, so hidden from assistive technology.
 */
const IntroSplash = () => {
   const { reducedMotion } = useMotionPreference();
   const [visible, setVisible] = useState(() => {
      const show = shouldShowIntro(reducedMotion);
      // Before the hero renders (earlier sibling), so it starts held back
      // and its name starts dark.
      if (show) {
         markIntroActive();
         holdLockup();
      }
      return show;
   });
   const canvasRef = useRef<HTMLCanvasElement>(null);

   const leave = useCallback(() => {
      document.documentElement.classList.remove("intro-active");
      releaseLockup();
      markIntroDone();
      setVisible(false);
   }, []);

   // Before the first paint: the name sits above the night, unlit.
   useLayoutEffect(() => {
      if (!visible) return;
      document.documentElement.classList.add("intro-active");
   }, [visible]);

   useEffect(() => {
      if (!visible) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      let intro: ReturnType<typeof createLanternIntro> = null;
      let cancelled = false;
      void Promise.all([whenLockup(READY_WITHIN), within(loadMascot(), READY_WITHIN, null)]).then(
         ([lockup, mascot]) => {
            if (cancelled) return;
            // Without the measured name (or a 2D context) there's nothing to
            // light, so never hold the page back.
            intro = lockup ? createLanternIntro(canvas, { lockup, mascot, onRevealHero: markIntroDone, onEnd: leave }) : null;
            if (intro) canvas.parentElement?.classList.add("is-drawing");
            else leave();
         },
      );
      return () => {
         cancelled = true;
         intro?.destroy();
      };
   }, [visible, leave]);

   // Any input skips, from the first frame.
   useEffect(() => {
      if (!visible) return;
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      for (const name of events)
         globalThis.addEventListener(name, leave, { passive: true });
      return () => {
         for (const name of events) globalThis.removeEventListener(name, leave);
      };
   }, [visible, leave]);

   // Never leave the hero held back if the intro unmounts some other way.
   // Deferred a tick, so StrictMode's rehearsal unmount in dev doesn't count.
   const unmountTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
   useEffect(() => {
      clearTimeout(unmountTimerRef.current);
      return () => {
         unmountTimerRef.current = setTimeout(() => {
            document.documentElement.classList.remove("intro-active");
            releaseLockup();
            markIntroDone();
         }, 0);
      };
   }, []);

   if (!visible) return null;
   return (
      <div aria-hidden="true" className="intro-splash">
         <canvas ref={canvasRef} className="intro-canvas" />
         {/* Any input already skips; this makes it visible. Keyboard users skip with any key. */}
         <button type="button" tabIndex={-1} className="intro-skip" onClick={leave}>
            {getUiCopy().intro_skip}
         </button>
      </div>
   );
};

export default IntroSplash;
