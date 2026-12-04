import {
   useCallback,
   useEffect,
   useRef,
   useState,
   type Dispatch,
   type ReactNode,
   type SetStateAction,
} from "react";
import {
   ExternalLink,
   Download,
   FileImage,
   FileText,
   ZoomIn,
   ZoomOut,
} from "lucide-react";
import { getResumeFileName, getResumeUrl } from "@data/personal";
import { getUiCopy } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { LOADING, type LoadState } from "@/types/loadState";
import CvWeb from "./CvWeb";
import type { CvJson } from "./cvTypes";
import "./cv-viewer.css";

// On the Lantern layer (D-29, round 20): stone chips for the view, stone
// icon buttons, the violet-edged stone action for Download; the CV itself
// stays paper (the web sheet and the PDF pages), squared on a stone edge.
// Both views come from scripts/build-resume.js, committed: cv.json is the parsed
// .tex (web view), page-N.webp the rendered PDF pages. No
// client-side PDF machinery, no blur.
const BASE = import.meta.env.BASE_URL;
const MANIFEST_URL = `${BASE}resume-pages/manifest.json`;
const CV_JSON_URL = `${BASE}resume-pages/cv.json`;
const RESUME_PDF = `${BASE}resume.pdf`;
const RESUME_DOWNLOAD_URL = getResumeUrl();
const RESUME_FILE = getResumeFileName();
const COPY = getUiCopy().cv;

/* Page width as a share of the viewer. Zoom tops out at the full width: the
   site never scrolls sideways (S-6), and "Open the PDF" reads it larger. */
const ZOOM_STEPS = [0.6, 0.8, 1];
const ZOOM_DESK = 1;
const ZOOM_PHONE = 2;

type View = "web" | "pages";

interface Manifest {
   pages: number;
   width: number;
   height: number;
}

interface CvDocumentProps {
   isMobile: boolean;
   /** Rendered when both the web CV and the PDF pages fail to load. */
   unavailable: ReactNode;
}

const getJson = <T,>(url: string, signal: AbortSignal) =>
   fetch(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
   }).then((r) =>
      r.ok
         ? (r.json() as Promise<T>)
         : Promise.reject(new Error(`${r.status}`)),
   );

const load = <T,>(
   url: string,
   signal: AbortSignal,
   set: (state: LoadState<T>) => void,
) =>
   getJson<T>(url, signal).then(
      (data) => set({ status: "ready", data }),
      (error: Error) => {
         if (error.name !== "AbortError") set({ status: "error" });
      },
   );

/** Fetches the page manifest and the parsed CV once; aborts on unmount.
 *  A failed manifest, or a page image that will not load, fails the pages
 *  view; a failed cv.json (older build, parse skipped) leaves the pages view
 *  as all there is. */
const useCvSources = () => {
   const [manifest, setManifest] = useState<LoadState<Manifest>>(LOADING);
   const [cv, setCv] = useState<LoadState<CvJson>>(LOADING);

   useEffect(() => {
      const controller = new AbortController();
      void load(MANIFEST_URL, controller.signal, setManifest);
      void load(CV_JSON_URL, controller.signal, setCv);
      return () => controller.abort();
   }, []);

   const failPages = useCallback(() => setManifest({ status: "error" }), []);

   return { manifest, cv, failPages };
};

/* "2026-11-18" as "Nov 18, 2026", read as a calendar date (no time zone). */
const cvDate = (iso: string) =>
   new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
   });

const statusLabelFor = (
   view: View,
   cv: LoadState<CvJson>,
   manifest: LoadState<Manifest>,
) => {
   if (view === "web") {
      if (cv.status !== "ready") return COPY.loading;
      // When the CV was last changed, not its commit hash; none, no label.
      const { updated } = cv.data;
      return updated
         ? fillTemplate(COPY.updated, { date: cvDate(updated) })
         : "";
   }
   if (manifest.status !== "ready") return COPY.loading;
   const { pages } = manifest.data;
   return fillTemplate(pages === 1 ? COPY.pages_one : COPY.pages_many, {
      count: pages,
   });
};

interface ZoomControlsProps {
   isMobile: boolean;
   zoomIdx: number;
   setZoomIdx: Dispatch<SetStateAction<number>>;
}

const ZoomControls = ({ isMobile, zoomIdx, setZoomIdx }: ZoomControlsProps) => (
   <>
      <button
         onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
         disabled={zoomIdx === 0}
         aria-label={COPY.zoom_out}
         className="lh-plate lh-icon lh-cv-tool"
      >
         <ZoomOut size={14} />
      </button>
      {/* The readout shows on phones too (spec 6.09, one row with its %). */}
      <span className="lh-cv-zoom" data-compact={isMobile || undefined}>
         {Math.round(ZOOM_STEPS[zoomIdx] * 100)}%
      </span>
      <button
         onClick={() =>
            setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
         }
         disabled={zoomIdx === ZOOM_STEPS.length - 1}
         aria-label={COPY.zoom_in}
         className="lh-plate lh-icon lh-cv-tool"
      >
         <ZoomIn size={14} />
      </button>
   </>
);

interface CvToolbarProps extends ZoomControlsProps {
   view: View;
   showToggle: boolean;
   onViewChange: (view: View) => void;
   statusLabel: string;
}

/* The toolbar holds under the window's sticky title, so the view toggle and
   Download stay in reach at the end of the CV (B5, prelaunch review). The
   title's height varies (it wraps on phones), so it's measured. */
const useStickyUnderHead = () => {
   const ref = useRef<HTMLDivElement>(null);
   const [top, setTop] = useState(0);
   useEffect(() => {
      const head = ref.current
         ?.closest(".lh-dialog-scroll")
         ?.querySelector<HTMLElement>(".lh-dialog-head");
      if (!head) return;
      const observer = new ResizeObserver(() => setTop(head.offsetHeight));
      observer.observe(head);
      return () => observer.disconnect();
   }, []);
   return [ref, top] as const;
};

const CvToolbar = ({
   isMobile,
   view,
   showToggle,
   onViewChange,
   statusLabel,
   zoomIdx,
   setZoomIdx,
}: CvToolbarProps) => {
   const [toolbarRef, stickyTop] = useStickyUnderHead();
   return (
      <div
         ref={toolbarRef}
         className="cv-toolbar lh-cv-toolbar"
         style={{
            padding: isMobile ? "10px 14px" : "10px 20px",
            position: "sticky",
            top: stickyTop,
            zIndex: 9,
         }}
      >
         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {showToggle && (
               <fieldset
                  className="cv-view-toggle"
                  aria-label={COPY.view_label}
               >
                  <button
                     type="button"
                     className="lh-plate lh-filter"
                     aria-pressed={view === "web"}
                     onClick={() => onViewChange("web")}
                  >
                     <FileText size={13} aria-hidden="true" />
                     {COPY.view_web}
                  </button>
                  <button
                     type="button"
                     className="lh-plate lh-filter"
                     aria-pressed={view === "pages"}
                     onClick={() => onViewChange("pages")}
                  >
                     <FileImage size={13} aria-hidden="true" />
                     {COPY.view_pages}
                  </button>
               </fieldset>
            )}
            {!isMobile && <span className="lh-cv-status">{statusLabel}</span>}
         </div>
         <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {view === "pages" && (
               <ZoomControls
                  isMobile={isMobile}
                  zoomIdx={zoomIdx}
                  setZoomIdx={setZoomIdx}
               />
            )}
            {/* Phones on the pages view: zoom takes this slot, so the toolbar
             stays one row; Download still gets the PDF (B5, prelaunch review). */}
            {!(isMobile && view === "pages") && (
               <a
                  href={RESUME_PDF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={COPY.open_pdf}
                  className="lh-plate lh-icon lh-cv-tool"
               >
                  <ExternalLink size={14} />
               </a>
            )}
            {/* Phones: the download arrow alone; it says download, and the PDF
             chip beside it already says PDF (round 20). */}
            <a
               href={RESUME_DOWNLOAD_URL}
               download={RESUME_FILE}
               className={`lh-prism lh-btn lh-btn-sm${isMobile ? " lh-cv-download-icon" : ""}`}
               aria-label={isMobile ? COPY.download : undefined}
            >
               <Download size={isMobile ? 16 : 14} aria-hidden="true" />
               {!isMobile && COPY.download}
            </a>
         </div>
      </div>
   );
};

interface CvWebViewProps {
   cv: CvJson | null;
   aspect: number;
   isMobile: boolean;
}

const CvWebView = ({ cv, aspect, isMobile }: CvWebViewProps) => (
   <div
      style={{
         padding: isMobile ? 10 : 20,
      }}
   >
      {cv ? (
         <CvWeb cv={cv} />
      ) : (
         <div
            className="skeleton"
            style={{
               width: "100%",
               maxWidth: 860,
               margin: "0 auto",
               aspectRatio: String(aspect),
            }}
         />
      )}
   </div>
);

interface CvPagesProps {
   manifest: Manifest | null;
   zoom: number;
   aspect: number;
   isMobile: boolean;
   onError: () => void;
}

const CvPages = ({
   manifest,
   zoom,
   aspect,
   isMobile,
   onError,
}: CvPagesProps) => (
   <div
      style={{
         overflowX: "hidden",
         overflowY: "auto",
         padding: isMobile ? 10 : 16,
         display: "flex",
         flexDirection: "column",
         alignItems: "center",
         gap: 12,
      }}
   >
      {manifest
         ? Array.from({ length: manifest.pages }, (_, i) => (
              <img
                 key={`page-${i + 1}`}
                 src={`${BASE}resume-pages/page-${i + 1}.webp`}
                 alt={fillTemplate(COPY.page_alt, {
                    page: i + 1,
                    pages: manifest.pages,
                 })}
                 width={manifest.width}
                 height={manifest.height}
                 loading={i === 0 ? "eager" : "lazy"}
                 decoding="async"
                 onError={onError}
                 className="lh-cv-page"
                 style={{
                    width: `${zoom * 100}%`,
                    height: "auto",
                    flexShrink: 0,
                 }}
              />
           ))
         : Array.from({ length: 2 }, (_, i) => (
              <div
                 key={`skeleton-${i}`}
                 className="skeleton"
                 style={{
                    width: "100%",
                    maxWidth: 860,
                    aspectRatio: String(aspect),
                 }}
              />
           ))}
   </div>
);

const CvDocument = ({ isMobile, unavailable }: CvDocumentProps) => {
   const { manifest, cv, failPages } = useCvSources();
   const [view, setView] = useState<View>("web");
   const [zoomIdx, setZoomIdx] = useState(isMobile ? ZOOM_PHONE : ZOOM_DESK);

   const cvMissing = cv.status === "error";
   const pagesMissing = manifest.status === "error";
   const activeView: View =
      cvMissing || (view === "pages" && !pagesMissing) ? "pages" : "web";
   const pages = manifest.status === "ready" ? manifest.data : null;
   const aspect = pages ? pages.width / pages.height : 0.707;

   if (cvMissing && pagesMissing) return unavailable;

   return (
      <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
         <CvToolbar
            isMobile={isMobile}
            view={activeView}
            showToggle={!cvMissing && !pagesMissing}
            onViewChange={setView}
            statusLabel={statusLabelFor(activeView, cv, manifest)}
            zoomIdx={zoomIdx}
            setZoomIdx={setZoomIdx}
         />
         {activeView === "web" ? (
            <CvWebView
               cv={cv.status === "ready" ? cv.data : null}
               aspect={aspect}
               isMobile={isMobile}
            />
         ) : (
            <CvPages
               manifest={pages}
               zoom={ZOOM_STEPS[zoomIdx]}
               aspect={aspect}
               isMobile={isMobile}
               onError={failPages}
            />
         )}
      </div>
   );
};

export default CvDocument;
