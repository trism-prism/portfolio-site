import { motion, useScroll } from "motion/react";
import { LANTERN } from "@/constants/lantern";

/* On the Lantern layer (D-29, small pieces): a thin line in the light's
   lilac along the top, following the scroll exactly (no spring, M-4). */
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
            background: LANTERN.lilac,
            transformOrigin: "0%",
            scaleX,
            zIndex: 100,
         }}
      />
   );
};

export default ScrollProgress;
