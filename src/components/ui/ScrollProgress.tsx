import { motion, useScroll } from "motion/react";

/* The progress rail (spec 5.4): 2 px of the prism along the very top,
   following the scroll exactly (no spring). */
const ScrollProgress = () => {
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

export default ScrollProgress;
