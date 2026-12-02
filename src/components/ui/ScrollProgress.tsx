import { motion, useScroll } from "motion/react";

/* The progress rail (spec 5.4): 2 px of the prism along the very top,
   following the scroll exactly (no spring). */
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
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            background: "var(--lh-prism-edge)",
            transformOrigin: "0%",
            scaleX,
            zIndex: 100,
         }}
      />
   );
};

const ScrollProgress = CSS_SCROLL ? CssScrollProgress : MotionScrollProgress;

export default ScrollProgress;
