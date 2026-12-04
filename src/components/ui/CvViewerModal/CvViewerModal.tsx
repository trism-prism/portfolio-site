import { lazy, Suspense, useCallback, useEffect } from "react";
import { Download, FileText } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import ErrorBoundary from "@components/common/ErrorBoundary";
import ModalShell from "@components/ui/ModalShell";
import ModalHeaderShell from "@components/ui/ModalHeaderShell";
import { getResumeFileName, getResumeUrl } from "@data/personal";
import { getUiCopy } from "@data/ui";

// Kept lazy so the viewer code stays out of the initial bundle; the page
// images themselves only load when the modal opens.
const CvDocument = lazy(() => import("./CvDocument"));
const COPY = getUiCopy().cv;

/* Shown when the CV cannot load, whether the viewer chunk itself failed (the
   ErrorBoundary below, which also keeps the root boundary from blanking the
   page) or both document views failed. The download link stays. */
const CV_UNAVAILABLE = (
   <div className="lh-cv-unavailable">
      <p>{COPY.unavailable}</p>
      <a
         href={getResumeUrl()}
         download={getResumeFileName()}
         className="lh-prism lh-btn lh-btn-sm"
      >
         <Download size={15} aria-hidden="true" />
         {COPY.download_instead}
      </a>
   </div>
);

interface CvViewerModalProps {
   isOpen: boolean;
   onClose: () => void;
}

const CvViewerModal = ({ isOpen, onClose }: CvViewerModalProps) => {
   const { isMobile } = useBreakpoint();
   const dialogRef = useFocusTrap<HTMLDivElement>(isOpen);
   useScrollLock(isOpen);

   // A layer above (palette, open gloss) that handled this Escape already
   // called preventDefault, so one press closes only the topmost layer.
   const onEsc = useCallback(
      (e: KeyboardEvent) => {
         if (e.key !== "Escape" || e.defaultPrevented) return;
         e.preventDefault();
         onClose();
      },
      [onClose],
   );

   useEffect(() => {
      if (!isOpen) return;
      document.addEventListener("keydown", onEsc);
      return () => document.removeEventListener("keydown", onEsc);
   }, [isOpen, onEsc]);

   return (
      <ModalShell
         isOpen={isOpen}
         onClose={onClose}
         dialogRef={dialogRef}
         isMobile={isMobile}
         titleId="cv-viewer-title"
         // On the Lantern layer (D-29, round 20).
      >
         <ModalHeaderShell
            isMobile={isMobile}
            onClose={onClose}
            closeLabel={COPY.close}
         >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
               <span
                  className="lh-plate lh-org-tile"
                  style={{
                     width: isMobile ? 36 : 40,
                     height: isMobile ? 36 : 40,
                     flexShrink: 0,
                  }}
               >
                  <FileText size={isMobile ? 16 : 18} aria-hidden="true" />
               </span>
               <h2
                  id="cv-viewer-title"
                  className="lh-dialog-title"
                  style={{ fontSize: isMobile ? 20 : 23 }}
               >
                  {COPY.title}
               </h2>
            </div>
         </ModalHeaderShell>

         {isOpen && (
            <ErrorBoundary fallback={CV_UNAVAILABLE}>
               <Suspense
                  fallback={
                     <div
                        className="skeleton"
                        style={{
                           margin: 16,
                           height: 420,
                        }}
                     />
                  }
               >
                  <CvDocument
                     isMobile={isMobile}
                     unavailable={CV_UNAVAILABLE}
                  />
               </Suspense>
            </ErrorBoundary>
         )}
      </ModalShell>
   );
};

export default CvViewerModal;
