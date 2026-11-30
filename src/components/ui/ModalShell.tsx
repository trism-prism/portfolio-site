import { useState, type ReactNode, type RefObject } from "react";
import {
   motion,
   AnimatePresence,
   useDragControls,
   useMotionValue,
   useTransform,
   type PanInfo,
   type Variants,
} from "motion/react";
import { createPortal } from "react-dom";
import { DURATION, EASING } from "@/constants/theme";
import "./modal-shell.css";

interface ModalShellProps {
   /** Whether the modal is rendered. */
   isOpen: boolean;
   onClose: () => void;
   dialogRef: RefObject<HTMLDivElement | null>;
   isMobile: boolean;
   /** ID of the h1/h2/h3 that names this dialog for screen readers. */
   titleId: string;
   /** Desktop width cap; phones always take the full width. */
   maxWidth?: number;
   children: ReactNode;
}

/* Swipe-to-close thresholds. offset is the pointer travel, so with the 0.6
   bottom elastic the sheet itself has moved about 72px at the cutoff. */
const DISMISS_OFFSET_PX = 120;
const DISMISS_VELOCITY = 500;
const SHEET_ELASTIC = { top: 0, bottom: 0.6 };
const SHEET_CONSTRAINTS = { top: 0, bottom: 0 };

interface ExitCustom {
   isMobile: boolean;
   dragDismissed: boolean;
}

/* dragDismissed is true when the sheet was flung away: keep sliding down from
   where the finger let go instead of easing back up to the regular exit. */
const dialogVariants: Variants = {
   exit: ({ isMobile, dragDismissed }: ExitCustom) =>
      dragDismissed
         ? {
              opacity: 0,
              y: globalThis.innerHeight,
              transition: { duration: 0.3, ease: EASING.cinematic },
           }
         : { opacity: 0, y: isMobile ? 100 : 30, scale: 0.97 },
};

/**
 * Full-viewport modal backdrop + card container used by ExperienceModal,
 * ProjectModal and the CV viewer, on the Lantern layer (D-29): one stone
 * plate (.lh-dialog) on the night's ink (.lh-scrim, no blur). Handles portal
 * mount, AnimatePresence, slide-up-from-bottom on mobile, and the roled
 * dialog frame.
 * Callers supply their own header and body as children; this shell only
 * owns the outer chrome. On phones the sheet also gets a grab handle that
 * drags it down to dismiss, with the backdrop fading as it travels.
 */
const ModalShell = ({
   isOpen,
   onClose,
   dialogRef,
   isMobile,
   titleId,
   maxWidth = 720,
   children,
}: ModalShellProps) => {
   const dragControls = useDragControls();
   const sheetY = useMotionValue(0);
   const backdropOpacity = useTransform(sheetY, [0, 300], [1, 0]);
   const [dragDismissed, setDragDismissed] = useState(false);
   const exitCustom: ExitCustom = { isMobile, dragDismissed };

   const handleDragEnd = (_e: unknown, info: PanInfo) => {
      if (
         info.offset.y > DISMISS_OFFSET_PX ||
         info.velocity.y > DISMISS_VELOCITY
      ) {
         setDragDismissed(true);
         onClose();
      }
      // Otherwise the 0/0 constraints spring the sheet back to rest.
   };

   return createPortal(
      <AnimatePresence
         custom={exitCustom}
         onExitComplete={() => setDragDismissed(false)}
      >
         {isOpen && (
            <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: DURATION.quick }}
               onClick={onClose}
               className={isMobile ? undefined : "lh-scrim"}
               style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 1000,
                  display: "flex",
                  alignItems: isMobile ? "flex-end" : "center",
                  justifyContent: "center",
                  // Phones keep the bottom-anchored sheet but get breathing
                  // room from the screen edges; desktop pads all around.
                  // (Docking it was tried and declined: E1, prelaunch review.)
                  padding: isMobile
                     ? "12px 12px max(16px, env(safe-area-inset-bottom))"
                     : 20,
                  // Phones paint the dim on a child layer so it can fade
                  // with the drag without fading the sheet along with it.
                  overscrollBehavior: "contain",
               }}
            >
               {isMobile && (
                  <motion.div
                     aria-hidden="true"
                     className="lh-scrim"
                     style={{
                        position: "absolute",
                        inset: 0,
                        opacity: backdropOpacity,
                     }}
                  />
               )}
               <motion.div
                  ref={dialogRef}
                  custom={exitCustom}
                  variants={dialogVariants}
                  initial={{
                     opacity: 0,
                     y: isMobile ? 100 : 50,
                     scale: 0.95,
                  }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit="exit"
                  transition={{
                     duration: DURATION.default,
                     ease: EASING.cinematic,
                  }}
                  drag={isMobile ? "y" : false}
                  dragControls={dragControls}
                  dragListener={false}
                  dragConstraints={SHEET_CONSTRAINTS}
                  dragElastic={SHEET_ELASTIC}
                  onDragEnd={handleDragEnd}
                  onClick={(e) => e.stopPropagation()}
                  onWheel={(e) => e.stopPropagation()}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  tabIndex={-1}
                  // useScrollLock stops Lenis while a modal is open, and a
                  // stopped Lenis cancels every wheel and touch gesture
                  // outside a data-lenis-prevent element, so the dialog's own
                  // scroll needs it.
                  data-lenis-prevent
                  className="lh-plate lh-dialog"
                  style={{
                     width: "100%",
                     maxWidth: isMobile ? "100%" : maxWidth,
                     maxHeight: isMobile ? "calc(100dvh - 28px)" : "85dvh",
                     y: sheetY,
                  }}
               >
                  {isMobile && (
                     <div
                        aria-hidden="true"
                        className="sheet-handle"
                        onPointerDown={(e) => dragControls.start(e)}
                     />
                  )}
                  {/* The plate holds still; its content scrolls. */}
                  <div className="lh-dialog-scroll">{children}</div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>,
      document.body,
   );
};

export default ModalShell;
