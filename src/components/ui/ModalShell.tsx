import {
   useEffect,
   useRef,
   useState,
   type ReactNode,
   type RefObject,
} from "react";
import {
   motion,
   AnimatePresence,
   useDragControls,
   useMotionValue,
   useTransform,
   type PanInfo,
   type Transition,
   type Variants,
} from "motion/react";
import { createPortal } from "react-dom";
import useMotionPreference from "@hooks/useMotionPreference";
import { holdAppInert } from "@utils/appInert";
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

/* Symmetric motion (spec 5.2, 7): desks open in 150 ms on the UI ease and
   close in 120 ms ease-in; phone sheets rise in 200 ms and drop in 160 ms.
   Reduced: an 80 ms fade, no travel or scale. */
const EASE_OPEN = [0.16, 1, 0.3, 1] as const;
const EASE_CLOSE = [0.4, 0, 1, 1] as const;
const SHELL_TIMING = {
   desk: { open: 0.15, close: 0.12 },
   sheet: { open: 0.2, close: 0.16 },
   reduced: 0.08,
} as const;

interface Mode {
   isMobile: boolean;
   reduced: boolean;
   dragDismissed: boolean;
}

const dialogVariants: Variants = {
   hidden: ({ isMobile, reduced }: Mode) =>
      reduced
         ? { opacity: 0 }
         : isMobile
           ? { y: "100%" }
           : { opacity: 0, y: 8, scale: 0.98 },
   shown: ({ isMobile, reduced }: Mode) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: reduced
         ? { duration: SHELL_TIMING.reduced }
         : {
              duration: isMobile
                 ? SHELL_TIMING.sheet.open
                 : SHELL_TIMING.desk.open,
              ease: EASE_OPEN,
           },
   }),
   exit: ({ isMobile, reduced }: Mode) =>
      reduced
         ? { opacity: 0, transition: { duration: SHELL_TIMING.reduced } }
         : isMobile
           ? {
                y: "100%",
                transition: {
                   duration: SHELL_TIMING.sheet.close,
                   ease: EASE_CLOSE,
                },
             }
           : {
                opacity: 0,
                y: 6,
                transition: {
                   duration: SHELL_TIMING.desk.close,
                   ease: EASE_CLOSE,
                },
             },
};

const dimTiming = ({ isMobile, reduced }: Mode, open: boolean): Transition =>
   reduced
      ? { duration: SHELL_TIMING.reduced }
      : {
           duration: isMobile
              ? SHELL_TIMING.sheet[open ? "open" : "close"]
              : SHELL_TIMING.desk[open ? "open" : "close"],
        };

/**
 * The one window shell (spec 5.2), used by the Experience and Project
 * details, the CV viewer and (through its own frame) the search: a chamfered
 * plate on a blurred dim, centred on desks and a bottom sheet with chamfered
 * top corners on phones. Callers supply their own sticky header and body.
 * The body shows a thin scrollbar and a 32 px fade while more lies below.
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
   const { reducedMotion } = useMotionPreference();
   const dragControls = useDragControls();
   const sheetY = useMotionValue(0);
   const backdropOpacity = useTransform(sheetY, [0, 300], [1, 0]);
   const [dragDismissed, setDragDismissed] = useState(false);
   const mode: Mode = { isMobile, reduced: reducedMotion, dragDismissed };
   const scrollRef = useRef<HTMLDivElement>(null);
   // The backdrop closes only on a press that starts and ends on it: a text
   // selection dragged out of the dialog ends with a click on the backdrop
   // too (final review M10).
   const scrimRef = useRef<HTMLDivElement>(null);
   const pressedScrimRef = useRef(false);

   // The fade at the foot shows only while there is more below.
   useEffect(() => {
      if (!isOpen) return;
      let frame = 0;
      const check = () => {
         frame = 0;
         const el = scrollRef.current;
         if (!el) return;
         el.toggleAttribute(
            "data-more",
            el.scrollHeight - el.clientHeight - el.scrollTop > 2,
         );
      };
      const queue = () => {
         frame ||= requestAnimationFrame(check);
      };
      const el = scrollRef.current;
      el?.addEventListener("scroll", queue, { passive: true });
      const ro =
         typeof ResizeObserver === "function"
            ? new ResizeObserver(queue)
            : null;
      if (el) {
         ro?.observe(el);
         if (el.firstElementChild) ro?.observe(el.firstElementChild);
      }
      queue();
      return () => {
         cancelAnimationFrame(frame);
         el?.removeEventListener("scroll", queue);
         ro?.disconnect();
      };
   }, [isOpen]);

   useEffect(() => {
      if (!isOpen) return;
      return holdAppInert();
   }, [isOpen]);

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
         custom={mode}
         onExitComplete={() => setDragDismissed(false)}
      >
         {isOpen && (
            <motion.div
               key="shell"
               onPointerDown={(e) => {
                  pressedScrimRef.current = e.target === scrimRef.current;
               }}
               onClick={(e) => {
                  const onScrim =
                     pressedScrimRef.current && e.target === scrimRef.current;
                  pressedScrimRef.current = false;
                  if (onScrim) onClose();
               }}
               className="lh-shell"
               data-sheet={isMobile ? "" : undefined}
               style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 1000,
                  display: "flex",
                  alignItems: isMobile ? "flex-end" : "center",
                  justifyContent: "center",
                  padding: isMobile ? 0 : 20,
                  overscrollBehavior: "contain",
               }}
            >
               <motion.div
                  ref={scrimRef}
                  aria-hidden="true"
                  className="lh-scrim"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: dimTiming(mode, true) }}
                  exit={{ opacity: 0, transition: dimTiming(mode, false) }}
                  style={{
                     position: "absolute",
                     inset: 0,
                     ...(isMobile ? { opacity: backdropOpacity } : {}),
                  }}
               />
               <motion.div
                  ref={dialogRef}
                  custom={mode}
                  variants={dialogVariants}
                  initial="hidden"
                  animate="shown"
                  exit="exit"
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
                  className={`lh-plate lh-dialog lh-ticks${isMobile ? " lh-sheet" : ""}`}
                  style={{
                     position: "relative",
                     width: "100%",
                     maxWidth: isMobile ? "100%" : maxWidth,
                     maxHeight: isMobile ? "92dvh" : "88vh",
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
                  <div ref={scrollRef} className="lh-dialog-scroll">
                     {children}
                  </div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>,
      document.body,
   );
};

export default ModalShell;
