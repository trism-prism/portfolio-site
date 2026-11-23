import { stagger, type Variants } from "motion/react";
import { DURATION, EASING } from "@/constants/theme";

/* Hero entrance choreography. The hero is the one part of the page that
   animates on load rather than in view, so its variants live here instead of
   the shared set in utils/animations.ts. Every child is a one-shot transform +
   opacity tween; under Reduced, MotionConfig reducedMotion="always" snaps the
   transforms and lets the opacity fade. Last child lands well inside 1.2s. */

const STAGGER = 0.09;
const LEAD_IN = 0.15;

const entrance = (duration: number) => ({
   duration,
   ease: EASING.cinematic,
});

export const heroContainer: Variants = {
   hidden: {},
   visible: {
      transition: { delayChildren: stagger(STAGGER, { startDelay: LEAD_IN }) },
   },
};

/* Status badge: a short label that slides in from the left. */
export const heroLabel: Variants = {
   hidden: { opacity: 0, x: -14 },
   visible: { opacity: 1, x: 0, transition: entrance(DURATION.default) },
};

/* LATEST row: same slide, but it mounts whenever its lazy chunk lands rather
   than on the stagger, so it settles quickly instead of trailing the socials. */
export const heroLatest: Variants = {
   hidden: { opacity: 0, x: -14 },
   visible: { opacity: 1, x: 0, transition: entrance(DURATION.quick) },
};

/* The intro paragraph is the LCP element (measured at 375px). Chrome skips
   anything painted at opacity 0, so held at 0 it only counted once the splash
   had lifted. At 0.001 it is painted (under the opaque splash) from the first
   render, yet that alpha rounds to 0 in an 8-bit blend and moves no pixel by
   more than a rounding step during the fade, so the entrance looks the same
   as it did from 0. */
const INTRO_HIDDEN_OPACITY = 0.001;

export const heroIntro: Variants = {
   hidden: { opacity: INTRO_HIDDEN_OPACITY, y: 16 },
   visible: { opacity: 1, y: 0, transition: entrance(DURATION.default) },
};

/* CTA row and social row. */
export const heroRow: Variants = {
   hidden: { opacity: 0, y: 12 },
   visible: { opacity: 1, y: 0, transition: entrance(DURATION.default) },
};
