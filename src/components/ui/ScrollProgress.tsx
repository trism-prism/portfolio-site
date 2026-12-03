import { motion, useScroll } from "motion/react";

/* The progress rail (spec 5.4): 2 px of the prism resting along the
   bottom divider of the fixed nav bar, following the scroll cleanly. */
/* Where the browser has scroll timelines (Chrome, Edge) the rail is CSS on
   the compositor (lantern.css .lh-progress), no script per frame
   (2026-12-02); elsewhere motion drives it. */
const CSS_SCROLL =
   typeof CSS !== "undefined" &&
   typeof CSS.supports === "function" &&
   CSS.supports("animation-timeline: scroll()");

const CssScrollProgress = () => (
   <div className="lh-progress" aria-hidden="true" />
);

const MotionScrollProgress = () => {
   const { scrollYProgress: scaleX } = useScroll();

   return (
      <motion.div
         style={{
            position: "fixed",
            top: "calc(var(--header-h) - 2px)",
            left: 0,
            right: 0,
            height: 2,
            background: "var(--lh-prism-edge)",
            transformOrigin: "0%",
            scaleX,
            zIndex: 100,
            pointerEvents: "none",
         }}
      />
   );
};

const ScrollProgress = CSS_SCROLL ? CssScrollProgress : MotionScrollProgress;

export default ScrollProgress;
