import { useEffect, useLayoutEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { getUiCopy } from "@data/copyShell";
import useSectionNavigation from "@hooks/useSectionNavigation";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import HeroContent from "./HeroContent";
import HeroMascot from "./HeroMascot";
import { whenLockup, type LockupHandle } from "@utils/lockupBridge";
import { stableViewHeight } from "@utils/stableViewport";

const COPY = getUiCopy().hero;

const Hero = () => {
   const sectionRef = useRef<HTMLElement>(null);
   const { navigateToSection } = useSectionNavigation();
   usePauseOffscreen(sectionRef, SECTION_MARGIN);

   // A screen tall, by the stable height (stableViewport.ts), so a phone's
   // toolbars never resize the hero and move About and the world under it.
   // min-h-svh stands in until this runs, before the first paint.
   useLayoutEffect(() => {
      const section = sectionRef.current;
      if (!section) return;
      const fit = () => {
         section.style.minHeight = `${stableViewHeight()}px`;
      };
      fit();
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
   }, []);

   // The lamplight pool (D-27) falls from the lantern's glass: its centre,
   // from the lockup, as CSS variables on the section.
   useEffect(() => {
      const section = sectionRef.current;
      if (!section) return;
      let dead = false;
      let lockup: LockupHandle | null = null;
      const place = () => {
         if (!lockup) return;
         const g = lockup.glass();
         const r = section.getBoundingClientRect();
         section.style.setProperty("--lamp-x", `${Math.round(g.x - r.left)}px`);
         section.style.setProperty("--lamp-y", `${Math.round(g.y - r.top)}px`);
      };
      void whenLockup(4000).then((handle) => {
         if (dead || !handle) return;
         lockup = handle;
         place();
      });
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(place)
            : null;
      ro?.observe(section);
      window.addEventListener("resize", place);
      return () => {
         dead = true;
         ro?.disconnect();
         window.removeEventListener("resize", place);
      };
   }, []);

   return (
      <section
         ref={sectionRef}
         id="hero"
         tabIndex={-1}
         // Top-aligned on phones: the content is taller than the viewport there,
         // and centering it would push the logo under the fixed nav and the
         // socials into the scroll indicator's lane. HeroContent's pt/pb padding
         // reserves both lanes once the section is allowed to grow.
         className="relative min-h-svh overflow-hidden flex items-start md:items-center justify-center"
      >
         {/* The world behind is World.tsx; the
             lantern's light falls on the hero's ground in dots (D-27). */}
         <div className="lh-pool" aria-hidden="true" />
         <HeroContent />

         {/* The companion's first host (00): seated on the name's T. */}
         <HeroMascot sectionRef={sectionRef} />

         {/* Scroll indicator */}
         <button
            type="button"
            onClick={() => navigateToSection("about")}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            // On screen and usable at 0 ms (spec 6, Hero).
            aria-label={COPY.scroll_label}
         >
            <span className="lh-scroll">{COPY.scroll}</span>
            <ChevronDown className="w-5 h-5 animate-scroll-hint" />
         </button>
      </section>
   );
};

export default Hero;
