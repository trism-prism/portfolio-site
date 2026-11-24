import { lazy, Suspense, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import ErrorBoundary from "@components/common/ErrorBoundary";
import { MEDIA_QUERIES } from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";
import useMediaQuery from "@hooks/useMediaQuery";
import useSectionNavigation from "@hooks/useSectionNavigation";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import HeroContent from "./HeroContent";
import HeroMascot from "./HeroMascot";
import { whenLockup, type LockupHandle } from "@utils/lockupBridge";

const HeroStackField = lazy(() => import("./HeroStackField"));
const COPY = getUiCopy().hero;

/* Truthy on purpose: ErrorBoundary treats a falsy fallback as "not provided"
   and renders its full "Something went wrong" panel. A failed field chunk
   should leave the flanks empty, not replace the hero. */
const OMIT_FIELD = <></>;

const Hero = () => {
   const sectionRef = useRef<HTMLElement>(null);
   const { navigateToSection } = useSectionNavigation();
   const wide = useMediaQuery(MEDIA_QUERIES.wide);
   usePauseOffscreen(sectionRef, SECTION_MARGIN);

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
         className="relative min-h-dvh overflow-hidden flex items-start md:items-center justify-center"
      >
         {/* Dot texture comes from the site-wide AmbientBackground; the
             lantern's light falls on the hero's ground in dots (D-27). */}
         <div className="lh-pool" aria-hidden="true" />
         <HeroContent />

         {/* The mascot's home: it casts the intro's spark from here and stays
             (intro round 3). Placed from the name and, on phones, the text
             block that makes room for it. */}
         <HeroMascot sectionRef={sectionRef} />

         {/* Floating stack field for phones and tablets (StackFieldBackdrop
             owns the flanks from 1280px up): after the copy in DOM order so
             the headline paints first, under it visually (z-0 beneath
             HeroContent's z-10). Lazy so the skill glyph registry stays out
             of the entry bundle, and rendered only below 1280px, so wide
             screens never request its chunk. */}
         {!wide && (
            <ErrorBoundary fallback={OMIT_FIELD}>
               <Suspense fallback={null}>
                  <HeroStackField hostRef={sectionRef} />
               </Suspense>
            </ErrorBoundary>
         )}

         {/* Scroll indicator */}
         <motion.button
            onClick={() => navigateToSection("about")}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            aria-label={COPY.scroll_label}
         >
            <span className="lh-scroll">{COPY.scroll}</span>
            <ChevronDown className="w-5 h-5 animate-scroll-hint" />
         </motion.button>
      </section>
   );
};

export default Hero;
