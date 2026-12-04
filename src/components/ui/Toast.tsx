import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, XCircle, X } from "lucide-react";
import { EASING } from "@/constants/theme";
import { LANTERN } from "@/constants/lantern";
import { getUiCopy } from "@data/ui";
import useBreakpoint from "@hooks/useBreakpoint";

interface ToastProps {
   message: string;
   type?: "success" | "error";
   visible: boolean;
   onClose?: () => void;
}

/* On the Lantern layer (D-29) a toast is a flat stone plate (no blur, halo
   or rounding); the icon carries the state in the light's colours: cyan for
   done, peach for a problem. Used by the contact form only. */
const TOAST_COLORS = {
   success: { accent: LANTERN.cyan, icon: CheckCircle },
   error: { accent: LANTERN.peach, icon: XCircle },
};

// Grows the 24px dismiss button's hit area to 44px without changing how it
// looks; the toast's 12px vertical padding and gap leave room for it.
const DISMISS_HIT_AREA: React.CSSProperties = {
   position: "absolute",
   inset: -10,
};

const Toast = ({ message, type = "success", visible, onClose }: ToastProps) => {
   const config = TOAST_COLORS[type] || TOAST_COLORS.success;
   const Icon = config.icon;
   const { isMobile } = useBreakpoint();

   // The words reach screen readers through live regions that are always in
   // the page: a region inserted with its text is often not announced.
   const said = visible ? message : "";

   return createPortal(
      <>
         <div className="sr-only" role="status" aria-live="polite">
            {type === "error" ? "" : said}
         </div>
         <div className="sr-only" role="alert">
            {type === "error" ? said : ""}
         </div>
         <AnimatePresence>
            {visible && (
               <motion.div
                  initial={
                     isMobile
                        ? { opacity: 0, y: -40, scale: 0.95 }
                        : { opacity: 0, y: 40, x: 20, scale: 0.95 }
                  }
                  animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                  exit={
                     isMobile
                        ? { opacity: 0, y: -20, scale: 0.95 }
                        : { opacity: 0, y: 20, x: 20, scale: 0.95 }
                  }
                  transition={{ duration: 0.25, ease: EASING.cinematic }}
                  className={`lh-plate lh-toast${type === "error" ? " is-error" : ""}`}
                  style={{
                     position: "fixed",
                     // Phones: the toast sits at the top so it never covers the
                     // contact form's Send button.
                     ...(isMobile
                        ? {
                             top: "calc(env(safe-area-inset-top) + 76px)",
                             left: 16,
                             right: 16,
                          }
                        : { bottom: 24, right: 24 }),
                     zIndex: 300,
                     maxWidth: isMobile ? undefined : 360,
                     minWidth: isMobile ? 0 : 240,
                  }}
               >
                  <Icon
                     aria-hidden="true"
                     style={{
                        width: 20,
                        height: 20,
                        color: config.accent,
                        flexShrink: 0,
                     }}
                  />
                  <span className="lh-toast-text" aria-hidden="true">
                     {message}
                  </span>
                  {onClose && (
                     <button
                        type="button"
                        onClick={onClose}
                        className="lh-toast-close"
                        aria-label={getUiCopy().toast_dismiss}
                     >
                        <span aria-hidden="true" style={DISMISS_HIT_AREA} />
                        <X size={14} />
                     </button>
                  )}
               </motion.div>
            )}
         </AnimatePresence>
      </>,
      document.body,
   );
};

export default Toast;
