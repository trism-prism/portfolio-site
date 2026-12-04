import { lazy, Suspense } from "react";
import { Download, FileText } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import useEscapeClose from "@hooks/useEscapeClose";
import ErrorBoundary from "@components/common/ErrorBoundary";
import ModalShell from "@components/ui/ModalShell";
import { ModalTitleHeader } from "@components/ui/ModalHeaderShell";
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

   useEscapeClose(isOpen, onClose);

   return (
      <ModalShell
         isOpen={isOpen}
         onClose={onClose}
         dialogRef={dialogRef}
         isMobile={isMobile}
         titleId="cv-viewer-title"
         // On the Lantern layer (D-29, round 20).
      >
         <ModalTitleHeader
            isMobile={isMobile}
            onClose={onClose}
            closeLabel={COPY.close}
            icon={FileText}
            titleId="cv-viewer-title"
            title={COPY.title}
         />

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
