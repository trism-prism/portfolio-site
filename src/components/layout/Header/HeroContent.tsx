import { lazy, Suspense, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Download, FileText } from "lucide-react";
import {
   getHeroTaglines,
   getIntro,
   getResumeUrl,
   getRoleLabel,
   getRoleLabelShort,
   getUiCopy,
} from "@data/copyShell";
import { MONO_FONT } from "@/constants/theme";
import ErrorBoundary from "@components/common/ErrorBoundary";
import useBreakpoint from "@hooks/useBreakpoint";
import useSectionNavigation from "@hooks/useSectionNavigation";
import HeroLockup from "./HeroLockup";
import HeroSocial from "./HeroSocial";
import HeroTagline from "./HeroTagline";
import { passThroughTransform } from "@utils/animations";
import { heroContainer, heroIntro, heroLabel, heroRow } from "./heroMotion";

const HeroLatest = lazy(() => import("./HeroLatest"));
// Its chunk loads on the first "Read CV" click, then stays mounted so every
// close still plays the exit animation.
const CvViewerModal = lazy(
   () => import("@components/ui/CvViewerModal/CvViewerModal"),
);
const RESUME_URL = getResumeUrl();
const COPY = getUiCopy().hero;
// Round 36: no taglines. The rotating line stays available; it shows only
// when personal.json lists at least one.
const HAS_TAGLINES = getHeroTaglines().length > 0;
const NBSP = "\u00A0";
const CTA_TAP = { scale: 0.97 };

/* Truthy on purpose: ErrorBoundary treats a falsy fallback as "not provided"
   and renders its full "Something went wrong" panel. A failed HeroLatest
   chunk should just drop out, not replace the hero. */
const OMIT_LINE = <></>;

/* A failed CV viewer chunk (a stale tab after a deploy, or offline) says so
   in the hero and offers the reload that fixes it, so "Read CV" never just
   does nothing. Same pattern as DeferredSection's fallback. */
const CV_LOAD_FAILED = (
   <div role="alert">
      <p className="lh-intro">{getUiCopy().cv.load_failed}</p>
      <button
         type="button"
         className="lh-plate lh-btn"
         onClick={() => globalThis.location.reload()}
         style={{ marginTop: 12 }}
      >
         {getUiCopy().common.reload}
      </button>
   </div>
);

/* Holds the LATEST row's slot while its chunk loads so the CTAs and socials
   below do not jump when it arrives. Mirrors HeroLatest's layout and type
   metrics (mono label + one 14px/1.6 line) with blank content. */
const HeroLatestPlaceholder = () => {
   const { isMobile } = useBreakpoint();
   return (
      <div
         aria-hidden="true"
         style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: isMobile ? 4 : 14,
         }}
      >
         <span style={{ fontFamily: MONO_FONT, fontSize: 11 }}>{NBSP}</span>
         <span style={{ fontSize: 14, lineHeight: 1.6, minHeight: 44 }}>
            {NBSP}
         </span>
      </div>
   );
};

const HeroContent = () => {
   const [cvOpen, setCvOpen] = useState(false);
   const [cvLoaded, setCvLoaded] = useState(false);

   const intro = getIntro();
   const roleLabel = getRoleLabel();
   const roleLabelShort = getRoleLabelShort();

   const { navigateToSection } = useSectionNavigation();

   return (
      <motion.div
         // Reserve separate lanes for the fixed nav and the scroll indicator.
         // The top lane also leaves room for the lantern hanging over the name
         // and for the mascot sitting on its T (round 4): 73 art px tall above
         // its seat, 1x on phones and 2x from md (mascotHome's SEAT_HEIGHT).
         className="hero-content relative z-10 flex flex-col items-center text-center px-6 pt-[8.5rem] pb-16 md:pt-48 gap-5 md:gap-5 w-full max-w-4xl mx-auto"
         // Usable at 0 ms (spec 1, guardrail 5): no entrance on the copy.
         variants={heroContainer}
         initial={false}
         animate="visible"
      >
         {/* The name lockup, with the lantern as the dot of its i (D-20).
             Not a motion child: it is on screen from the first frame, lit by
             the intro, and never moves. */}
         <HeroLockup />

         {/* The role, on a stone plaque with a steady lamp (D-27; no pulse, M-4). */}
         <motion.div variants={heroLabel}>
            <span className="lh-plate lh-pill hero-role">
               <span className="lh-lamp" aria-hidden="true" />
               {/* The short form below 400 px, where the full one wraps. */}
               <span className="hero-role-full">{roleLabel}</span>
               <span className="hero-role-short">{roleLabelShort}</span>
            </span>
         </motion.div>

         {HAS_TAGLINES && <HeroTagline />}

         {/* Intro: who he is and what he works on, in his own two lines
             (round 36). */}
         <motion.p
            className="lh-intro"
            style={{ maxWidth: 680 }}
            variants={heroIntro}
         >
            {intro}
         </motion.p>

         {/* LATEST -- derived from data: newest merged PR + newest shipped project.
             Own boundary: a failed chunk omits the line instead of reaching the
             root ErrorBoundary and blanking the page. */}
         <ErrorBoundary fallback={OMIT_LINE}>
            <Suspense fallback={<HeroLatestPlaceholder />}>
               <HeroLatest />
            </Suspense>
         </ErrorBoundary>

         {/* CTA buttons (D-27, D-28): the prism plate is the screen's one
             prismatic action; the CV is a stone plate edged in the light; the
             PDF a plain link. Motion only writes transform during the press
             (see passThroughTransform). */}
         <motion.div
            className="hero-actions grid w-full max-w-sm items-center gap-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-4"
            variants={heroRow}
         >
            <motion.button
               onClick={() => navigateToSection("projects")}
               className="lh-prism lh-btn col-span-2 sm:col-span-1"
               whileTap={CTA_TAP}
               transformTemplate={passThroughTransform}
            >
               {COPY.projects_cta}
               <ArrowDownRight size={16} aria-hidden="true" />
            </motion.button>
            <motion.button
               onClick={() => {
                  setCvLoaded(true);
                  setCvOpen(true);
               }}
               className="lh-plate lh-btn"
               whileTap={CTA_TAP}
               transformTemplate={passThroughTransform}
               aria-haspopup="dialog"
            >
               <FileText size={16} aria-hidden="true" />
               {COPY.cv_cta}
            </motion.button>
            <motion.a
               href={RESUME_URL}
               download
               className="lh-link"
               whileTap={CTA_TAP}
               transformTemplate={passThroughTransform}
            >
               <Download size={16} aria-hidden="true" />
               {COPY.pdf_cta}
            </motion.a>
         </motion.div>

         {/* Status widget + Social icons */}
         <HeroSocial />

         {/* In-site CV viewer (lazy: its chunk and the pages load only when
             opened). Own boundary: a failed chunk shows CV_LOAD_FAILED
             instead of reaching the root ErrorBoundary. */}
         {cvLoaded && (
            <ErrorBoundary fallback={CV_LOAD_FAILED}>
               <Suspense fallback={null}>
                  <CvViewerModal
                     isOpen={cvOpen}
                     onClose={() => setCvOpen(false)}
                  />
               </Suspense>
            </ErrorBoundary>
         )}
      </motion.div>
   );
};

export default HeroContent;
