import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { CheckCircle } from "lucide-react";
import { DURATION, EASING } from "@/constants/theme";
import { getSectionCopy } from "@data/sections";
import PrismField from "@components/ui/PrismField";
import useBreakpoint from "@hooks/useBreakpoint";
import useMotionPreference from "@hooks/useMotionPreference";
import { fillTemplate } from "@utils/fillTemplate";
import "./contact-form.css";

const COPY = getSectionCopy("contact").sent;

interface SendConfirmationProps {
   onReset: () => void;
   senderName: string;
}

/* The sent state in the search window's look (round 39; the upstream
   "git push" log is gone): a mono field row with the caret and a key chip,
   then the result as the window's detail, then the prism action to write
   another. It settles in once, without a spring (M-4); Reduced shows it at
   rest. */
const SendConfirmation = ({ onReset, senderName }: SendConfirmationProps) => {
   const headingRef = useRef<HTMLHeadingElement>(null);
   const { isMobile } = useBreakpoint();
   const { reducedMotion } = useMotionPreference();

   // The form (and its focused submit button) unmounts on success, which drops
   // focus to <body>. Land it on the heading so keyboard users stay oriented
   // and screen readers read the result -- a live region that mounts already
   // populated is not reliably announced on its own. preventScroll keeps the
   // native focus jump from fighting Lenis, which owns page scrolling.
   useEffect(() => {
      headingRef.current?.focus({ preventScroll: true });
   }, []);

   return (
      <div
         className="lh-plate lh-form lh-sent"
         role="status"
         aria-live="polite"
         style={{
            padding: isMobile ? "24px 18px" : "32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: "center",
            gap: 24,
            minHeight: 280,
         }}
      >
         <motion.div
            className="lh-window lh-sent-window"
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.default, ease: EASING.cinematic }}
         >
            <div className="lh-window-field lh-sent-field" aria-hidden="true">
               <span className="lh-window-caret">›</span>
               <span className="lh-sent-field-text">{COPY.field}</span>
               <kbd className="lh-window-key lh-sent-key">{COPY.status}</kbd>
            </div>
            <div className="lh-window-detail lh-sent-detail">
               <CheckCircle size={28} className="lh-sent-mark" />
               <h3 ref={headingRef} tabIndex={-1} className="lh-sent-title">
                  {COPY.title}
               </h3>
               {senderName && (
                  <p className="lh-sent-thanks">
                     {fillTemplate(COPY.thanks, { name: senderName })}
                  </p>
               )}
            </div>
         </motion.div>
         <button
            type="button"
            className="lh-prism lh-btn lh-btn-sm lh-sent-again"
            onClick={onReset}
         >
            <PrismField />
            {COPY.again}
         </button>
      </div>
   );
};

export default SendConfirmation;
