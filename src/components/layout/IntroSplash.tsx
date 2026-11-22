import { useCallback, useEffect, useRef, useState } from "react";
import { getUiCopy } from "@data/ui";
import { markIntroActive, markIntroDone } from "@utils/introState";
import useMotionPreference from "@hooks/useMotionPreference";
import { createLanternIntro } from "./intro/lanternIntro";

/** Every full page load; never on deep links, in the site's Reduced mode, when
    the OS asks for reduced motion, or in tests. */
const shouldShowIntro = (reducedMotion: boolean) => {
   if (reducedMotion || import.meta.env.MODE === "test") return false;
   if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
   return !globalThis.location?.hash;
};

/**
 * The Lantern Hours intro (style spec D-17). Rain on black, a lantern
 * catches, and its light widens until the page is revealed. The hero's own
 * entrance starts as the light reaches it, so the intro melts into the page
 * rather than lifting off it. Under 2.5 s. Any click, tap, key or wheel
 * skips it, and so does the visible skip control. Decorative, so hidden
 * from assistive technology.
 */
const IntroSplash = () => {
   const { reducedMotion } = useMotionPreference();
   const [visible, setVisible] = useState(() => {
      const show = shouldShowIntro(reducedMotion);
      // Before the hero renders (earlier sibling), so it starts held back.
      if (show) markIntroActive();
      return show;
   });
   const canvasRef = useRef<HTMLCanvasElement>(null);

   const leave = useCallback(() => {
      markIntroDone();
      setVisible(false);
   }, []);

   useEffect(() => {
      if (!visible) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const intro = createLanternIntro(canvas, { onRevealHero: markIntroDone, onEnd: leave });
      // No 2D context: nothing to show, so never hold the page back.
      if (!intro) {
         leave();
         return;
      }
      return () => intro.destroy();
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
   useEffect(() => () => markIntroDone(), []);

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
