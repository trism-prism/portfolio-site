import { useRef } from "react";
import { motion, type Variants } from "motion/react";
import usePointerLook from "@hooks/usePointerLook";
import useMotionPreference from "@hooks/useMotionPreference";
import { DURATION } from "@/constants/theme";

/* Placeholder bust: a flat silhouette in the portrait's place (the upstream
   illustration is removed). It leans toward the pointer, floats on a slow CSS
   loop (.avatar-face), and on hover or tap squashes and throws three spark
   ticks. Decorative only. */

const SQUASH = {
   scaleX: [1, 1.1, 0.95, 1.03, 1],
   scaleY: [1, 0.86, 1.08, 0.97, 1],
   transition: { duration: 0.55, ease: "easeOut" as const },
};

// Spark ticks off the right temple.
const SPARKS = [
   { x1: 2, y1: 10, x2: 14, y2: 4 },
   { x1: 4, y1: 18, x2: 17, y2: 18 },
   { x1: 2, y1: 26, x2: 14, y2: 32 },
];

const spark: Variants = {
   rest: { opacity: 0, scale: 0.4 },
   wink: (i: number) => ({
      opacity: [0, 1, 0],
      scale: [0.4, 1, 1.15],
      transition: {
         duration: DURATION.slow,
         delay: 0.08 + i * 0.05,
         times: [0, 0.35, 1],
         ease: ["easeOut", "easeIn"],
      },
   }),
};

interface AvatarFaceProps {
   size: number;
}

const AvatarFace = ({ size }: AvatarFaceProps) => {
   const ref = useRef<HTMLDivElement>(null);
   const { reducedMotion } = useMotionPreference();
   const look = usePointerLook(ref, 4, 5);
   const gesture = reducedMotion ? undefined : "wink";

   return (
      <div
         ref={ref}
         className="avatar-face"
         style={{ width: size, height: size }}
      >
         <motion.div
            initial="rest"
            animate="rest"
            whileHover={gesture}
            whileTap={gesture}
            style={{
               position: "relative",
               width: size,
               height: size,
               x: look.x,
               y: look.y,
               rotate: look.rotate,
               originY: 0.9,
            }}
         >
            <motion.svg
               aria-hidden="true"
               viewBox="0 0 100 100"
               width={size}
               height={size}
               style={{
                  display: "block",
                  color: "rgb(var(--ch-white) / 0.14)",
               }}
               variants={{ rest: {}, wink: SQUASH }}
            >
               <circle cx="50" cy="38" r="20" fill="currentColor" />
               <path
                  d="M12 100C12 72 28 60 50 60C72 60 88 72 88 100Z"
                  fill="currentColor"
               />
            </motion.svg>
            <svg
               aria-hidden="true"
               className="avatar-face-sparks"
               viewBox="0 0 20 36"
            >
               {SPARKS.map((s, i) => (
                  <motion.line
                     key={`${s.x1}-${s.y1}`}
                     {...s}
                     custom={i}
                     variants={spark}
                  />
               ))}
            </svg>
         </motion.div>
      </div>
   );
};

export default AvatarFace;
