import { flushSync } from "react-dom";
import {
   Suspense,
   startTransition,
   useCallback,
   useEffect,
   useRef,
   useState,
   type ReactNode,
} from "react";
import ErrorBoundary from "@components/common/ErrorBoundary";
import SectionLoader from "@components/ui/SectionLoader";
import { CONTENT_SECTIONS, type ContentSectionId } from "@/constants/sections";
import useSectionNavigation from "@hooks/useSectionNavigation";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import { getUiCopy } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";
import { queueIdleMount } from "@utils/idleMount";
import { whenIntroDone, whenIntroSettled } from "@utils/introState";

const COPY = getUiCopy().section;

interface DeferredSectionProps {
   id: ContentSectionId;
   label: string;
   surface: string;
   children: ReactNode;
}

// 60 % of the stable screen height (stableViewport.ts), not 60vh: an in-app
// browser resizes the page as its bars come and go, and every section still
// waiting below grew and shrank with them, moving the page under the world.
const PLACEHOLDER_STYLE = { minHeight: "calc(var(--stable-h, 100vh) * 0.6)" };

const SectionReady = ({
   id,
   children,
}: {
   id: ContentSectionId;
   children: ReactNode;
}) => {
   const { markSectionReady } = useSectionNavigation();
   const onMount = useCallback(
      (node: HTMLDivElement | null) => {
         if (node) markSectionReady(id);
      },
      [id, markSectionReady],
   );
   return (
      <div ref={onMount} data-section-ready={id}>
         {children}
      </div>
   );
};

const DeferredSection = ({
   id,
   label,
   surface,
   children,
}: DeferredSectionProps) => {
   const sectionRef = useRef<HTMLElement>(null);
   const [nearViewport, setNearViewport] = useState(false);
   const { loadThrough } = useSectionNavigation();
   const index = CONTENT_SECTIONS.findIndex((section) => section.id === id);
   const shouldRender = nearViewport || index <= loadThrough;
   usePauseOffscreen(sectionRef, SECTION_MARGIN);

   // A transition, so React builds the section in slices between frames and
   // a scroll in progress keeps moving (note 6). Never under the intro: the
   // page is held at its top while it plays, so nothing is needed sooner.
   // The first section (About) comes as the night clears, before the
   // routine after it: the clock tower stands on its walkway, in the first
   // screen (2026-12-06: it stood over nothing for seconds).
   const first = index === 0;
   const mount = useCallback(
      () =>
         void (first ? whenIntroDone() : whenIntroSettled()).then(() =>
            startTransition(() => setNearViewport(true)),
         ),
      [first],
   );

   useEffect(() => {
      const element = sectionRef.current;
      if (!element || shouldRender) return;
      const observer = new IntersectionObserver(
         (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
               mount();
               observer.disconnect();
            }
         },
         // A screen ahead: a fast scroll reaches a section 400 px off in
         // about 160 ms, too soon for its chunk and build, so it swapped in
         // on screen and shifted what follows (CLS up to 1 in perf.cjs).
         { rootMargin: "100% 0px" },
      );
      observer.observe(element);
      return () => observer.disconnect();
   }, [shouldRender, mount]);

   // Idle time builds the sections ahead of the reader.
   useEffect(() => {
      if (shouldRender) return;
      return queueIdleMount(index, mount);
   }, [shouldRender, index, mount]);

   // Printing builds every section still waiting, at once (final review H1).
   useEffect(() => {
      if (shouldRender) return;
      // eslint-disable-next-line @eslint-react/dom-no-flush-sync -- the browser takes the print snapshot right after beforeprint, so a deferred update would print the placeholder
      const onPrint = () => flushSync(() => setNearViewport(true));
      window.addEventListener("beforeprint", onPrint);
      return () => window.removeEventListener("beforeprint", onPrint);
   }, [shouldRender]);

   const placeholder = <SectionLoader label={label} loading={shouldRender} />;

   return (
      <section
         ref={sectionRef}
         id={id}
         aria-label={label}
         tabIndex={-1}
         className={surface}
         style={{ scrollMarginTop: "var(--anchor-gap)" }}
      >
         {shouldRender ? (
            <ErrorBoundary
               fallback={
                  <SectionReady id={id}>
                     <div
                        role="alert"
                        // On the Lantern layer (D-29): lantern.css, .lh-fallback.
                        className="lh-fallback"
                        style={{
                           ...PLACEHOLDER_STYLE,
                           maxWidth: 640,
                           margin: "0 auto",
                           padding: "96px 24px",
                        }}
                     >
                        <h2>{fillTemplate(COPY.unavailable, { label })}</h2>
                        <p>{COPY.unavailable_body}</p>
                        <button
                           type="button"
                           className="lh-plate lh-btn lh-btn-sm"
                           onClick={() => globalThis.location.reload()}
                        >
                           {COPY.refresh}
                        </button>
                     </div>
                  </SectionReady>
               }
            >
               <Suspense fallback={placeholder}>
                  <SectionReady id={id}>{children}</SectionReady>
               </Suspense>
            </ErrorBoundary>
         ) : (
            placeholder
         )}
      </section>
   );
};

export default DeferredSection;
