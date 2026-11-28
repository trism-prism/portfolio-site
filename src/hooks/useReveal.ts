import { useEffect, useState } from "react";
import { inView } from "motion/react";
import { VIEWPORT_MARGIN } from "@utils/animations";

type InViewOptions = NonNullable<Parameters<typeof inView>[2]>;

interface RevealOptions {
   margin?: InViewOptions["margin"];
   amount?: InViewOptions["amount"];
   /** "visible" starts revealed (the stats figures in Reduced). */
   initial?: "hidden" | "visible";
}

/**
 * A one-time scroll reveal, spread onto a motion element that owns `hidden`
 * and `visible` variants: `<motion.div {...useReveal()} variants={...}>`.
 *
 * It replaces `whileInView="visible"` with `viewport={{ once: true }}`. That
 * gesture plays "visible" once, on the children mounted at that moment, and
 * never again: a child that mounts after it (a Fast Refresh remount, a
 * re-keyed row, a lazy piece arriving late) inherits only `initial="hidden"`
 * and stays invisible on screen. Here the reveal is the `animate` label
 * instead, which a late child inherits, so it animates in on mount like the
 * rest. The trigger is Motion's own `inView`, the observer whileInView uses,
 * with the same margin. The element is held in state, so a different element
 * (a layout swap) is watched as soon as it mounts.
 */
const useReveal = ({
   margin = VIEWPORT_MARGIN,
   amount,
   initial = "hidden",
}: RevealOptions = {}) => {
   const [element, setElement] = useState<Element | null>(null);
   const [inViewOnce, setInViewOnce] = useState(false);
   // Read each render, so a live switch to Reduced shows a waiting figure.
   const revealed = inViewOnce || initial === "visible";

   useEffect(() => {
      if (!element || revealed) return;
      return inView(element, () => setInViewOnce(true), { margin, amount });
   }, [element, revealed, margin, amount]);

   return {
      ref: setElement,
      initial,
      animate: revealed ? "visible" : "hidden",
   } as const;
};

export default useReveal;
