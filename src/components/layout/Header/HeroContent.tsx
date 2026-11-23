import { lazy, Suspense, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Download, FileText } from "lucide-react";
import {
   getIntro,
   getResumeUrl,
   getRoleLabel,
   getUiCopy,
} from "@data/copyShell";
import { GREEN, MONO_FONT, TEXT_SECONDARY } from "@/constants/theme";
import ErrorBoundary from "@components/common/ErrorBoundary";
import useBreakpoint from "@hooks/useBreakpoint";
import useSectionNavigation from "@hooks/useSectionNavigation";
import HeroLockup from "./HeroLockup";
import HeroSocial from "./HeroSocial";
import HeroTagline from "./HeroTagline";
import { passThroughTransform } from "@utils/animations";
import { useIntroDone } from "@utils/introState";
import { heroContainer, heroIntro, heroLabel, heroRow } from "./heroMotion";

const HeroLatest = lazy(() => import("./HeroLatest"));
// Its chunk loads on the first "Read CV" click, then stays mounted so every
// close still plays the exit animation.
const CvViewerModal = lazy(
   () => import("@components/ui/CvViewerModal/CvViewerModal"),
);
const RESUME_URL = getResumeUrl();
const COPY = getUiCopy().hero;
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
      <p style={{ color: TEXT_SECONDARY }}>{getUiCopy().cv.load_failed}</p>
      <button
         type="button"
         className="btn-outline"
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

   const { navigateToSection } = useSectionNavigation();
   const introDone = useIntroDone();

   return (
      <motion.div
         // Reserve separate lanes for the fixed nav and the scroll indicator.
         // The top lane also leaves room for the lantern hanging over the name.
         className="hero-content relative z-10 flex flex-col items-center text-center px-6 pt-32 pb-24 md:pt-28 gap-5 md:gap-6 w-full max-w-4xl mx-auto"
         variants={heroContainer}
         initial="hidden"
         // Held until the intro's light reaches the page, so it plays in view.
         animate={introDone ? "visible" : "hidden"}
      >
         {/* The name lockup, with the lantern as the dot of its i (D-20).
             Not a motion child: it is on screen from the first frame, lit by
             the intro, and never moves. */}
         <HeroLockup />

         {/* The role, tagline and intro. On phones the mascot stands beside
             them, so this block makes room for it (see .hero-mascot-gutter);
             elsewhere it lays out as if it weren't there. */}
         <div className="hero-mascot-gutter">
         {/* Status badge */}
         <motion.div variants={heroLabel}>
            <span className="badge-pill hero-role">
               <span
                  className="animate-glow-pulse"
                  style={{
                     width: 8,
                     height: 8,
                     borderRadius: "50%",
                     background: GREEN,
                     flexShrink: 0,
                  }}
               />
               <span>{roleLabel}</span>
            </span>
         </motion.div>

         <HeroTagline />

         {/* Intro: what he works on, in two sentences. Replaces the old
             cycling role labels, which said nothing specific. */}
         <motion.p
            className="text-base md:text-lg"
            style={{ color: TEXT_SECONDARY, maxWidth: 680, lineHeight: 1.6 }}
            variants={heroIntro}
         >
            {intro}
         </motion.p>
         </div>

         {/* LATEST -- derived from data: newest merged PR + newest shipped project.
             Own boundary: a failed chunk omits the line instead of reaching the
             root ErrorBoundary and blanking the page. */}
         <ErrorBoundary fallback={OMIT_LINE}>
            <Suspense fallback={<HeroLatestPlaceholder />}>
               <HeroLatest />
            </Suspense>
         </ErrorBoundary>

         {/* CTA buttons. The .btn-* stylesheet owns the hover lift; Motion only
             writes transform during the press (see passThroughTransform). */}
         <motion.div
            className="hero-actions grid w-full max-w-sm items-center gap-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-4"
            variants={heroRow}
         >
            <motion.button
               onClick={() => navigateToSection("projects")}
               className="btn-primary col-span-2 inline-flex items-center justify-center gap-2 text-sm sm:col-span-1"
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
               className="btn-outline inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold"
               style={{ paddingInline: 16 }}
               whileTap={CTA_TAP}
               transformTemplate={passThroughTransform}
               aria-haspopup="dialog"
            >
               <FileText size={15} aria-hidden="true" />
               {COPY.cv_cta}
            </motion.button>
            <motion.a
               href={RESUME_URL}
               download
               className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
               whileTap={CTA_TAP}
               transformTemplate={passThroughTransform}
            >
               <Download size={15} aria-hidden="true" />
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
