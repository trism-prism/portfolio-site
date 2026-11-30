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
import { useIntroDone } from "@utils/introState";

const COPY = getUiCopy().section;

interface DeferredSectionProps {
   id: ContentSectionId;
   label: string;
   surface: string;
   children: ReactNode;
}

const PLACEHOLDER_STYLE = { minHeight: "60vh" };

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
   const introDone = useIntroDone();
   usePauseOffscreen(sectionRef, SECTION_MARGIN);

   // A transition, so React builds the section in slices between frames and
   // a scroll in progress keeps moving (note 6).
   const mount = useCallback(
      () => startTransition(() => setNearViewport(true)),
      [],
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
         { rootMargin: "400px 0px" },
      );
      observer.observe(element);
      return () => observer.disconnect();
   }, [shouldRender, mount]);

   // Idle time after the intro builds the sections ahead of the reader.
   useEffect(() => {
      if (shouldRender || !introDone) return;
      return queueIdleMount(index, mount);
   }, [shouldRender, introDone, index, mount]);

   const placeholder = <SectionLoader label={label} loading={shouldRender} />;

   return (
      <section
         ref={sectionRef}
         id={id}
         aria-label={label}
         tabIndex={-1}
         className={surface}
         style={{ scrollMarginTop: 64 }}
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
