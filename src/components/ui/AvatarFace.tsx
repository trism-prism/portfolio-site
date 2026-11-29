import { useRef } from "react";
import { motion } from "motion/react";
import usePointerLook from "@hooks/usePointerLook";
import portrait from "@assets/portrait/portrait.webp";

/* The portrait: a square picture filling the porthole. It leans a little
   toward the pointer and floats on a slow CSS loop (.avatar-face). For now
   it is Tristan's GitHub picture; a photo replaces the file
   (docs/content/procedures/other-content.md, "Portrait"). Decorative only:
   the heading beside it names him. */

interface AvatarFaceProps {
   size: number;
}

const AvatarFace = ({ size }: AvatarFaceProps) => {
   const ref = useRef<HTMLDivElement>(null);
   // Lean and tilt stay inside the margin the picture has over its window.
   const look = usePointerLook(ref, 3, 2);

   return (
      <div
         ref={ref}
         className="avatar-face"
         style={{ width: size, height: size, flexShrink: 0 }}
      >
         <motion.img
            src={portrait}
            alt=""
            width={size}
            height={size}
            draggable={false}
            style={{
               display: "block",
               x: look.x,
               y: look.y,
               rotate: look.rotate,
            }}
         />
      </div>
   );
};

export default AvatarFace;
