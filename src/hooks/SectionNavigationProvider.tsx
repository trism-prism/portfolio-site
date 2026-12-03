import {
   useCallback,
   useEffect,
   useMemo,
   useRef,
   useState,
   type ReactNode,
} from "react";
import { CONTENT_SECTIONS, type ContentSectionId } from "@/constants/sections";
import useMotionPreference from "./useMotionPreference";
import { isScrollLocked } from "./useScrollLock";
import { readProjectParam } from "@utils/projectLink";
import { SectionNavigationContext } from "./sectionNavigationContext";

const SECTION_IDS = new Set<string>([
   "hero",
   "main-content",
   ...CONTENT_SECTIONS.map(({ id }) => id),
]);
const sectionIndex = (id: string) =>
   CONTENT_SECTIONS.findIndex((section) => section.id === id);
const readHash = () => {
   const id = globalThis.location.hash.slice(1);
   return SECTION_IDS.has(id) ? id : "hero";
};

let reloadHandled = false;
const clearHashOnReload = () => {
   if (reloadHandled || typeof globalThis.window === "undefined") return;
   reloadHandled = true;
   const nav = globalThis.performance?.getEntriesByType?.("navigation")?.[0] as
      PerformanceNavigationTiming | undefined;
   if (nav?.type === "reload") {
      const cleanUrl = globalThis.location.pathname || "/";
      if (globalThis.location.hash || globalThis.location.search) {
         globalThis.history.replaceState(null, "", cleanUrl);
      }
      globalThis.scrollTo(0, 0);
   }
};
// Older address-bar links can name a project from any section. Mount Projects
// so it can resolve the slug and direct a valid link to its canonical section.
const loadIndexFor = (id: string) =>
   Math.max(
      sectionIndex(id),
      readProjectParam() ? sectionIndex("projects") : -1,
   );

interface NavigationRequest {
   id: string;
   immediate: boolean;
   focus: boolean;
}

export const SectionNavigationProvider = ({
   children,
}: {
   children: ReactNode;
}) => {
   clearHashOnReload();
   const { reducedMotion } = useMotionPreference();
   const [loadThrough, setLoadThrough] = useState(() =>
      loadIndexFor(readHash()),
   );
   const [readySections, setReadySections] = useState<Set<string>>(
      () => new Set(),
   );
   const [request, setRequest] = useState<NavigationRequest>(() => ({
      id: readHash(),
      immediate: true,
      focus: SECTION_IDS.has(globalThis.location.hash.slice(1)),
   }));
   const pendingLandRef = useRef<(() => void) | null>(null);
   const handledRequestRef = useRef<NavigationRequest | null>(null);

   const requestSection = useCallback((id: string, immediate: boolean) => {
      handledRequestRef.current = null;
      // Earlier sections must settle before measuring a distant destination.
      // Keep them mounted afterwards so navigation never discards local state.
      setLoadThrough((current) => Math.max(current, loadIndexFor(id)));
      setRequest({ id, immediate, focus: true });
   }, []);

   const navigateToSection = useCallback(
      (id: string) => {
         if (!SECTION_IDS.has(id)) return;
         if (globalThis.location.hash !== `#${id}`) {
            globalThis.history.pushState(null, "", `#${id}`);
         }
         requestSection(id, false);
      },
      [requestSection],
   );

   const markSectionReady = useCallback((id: ContentSectionId) => {
      setReadySections((current) =>
         current.has(id) ? current : new Set([...current, id]),
      );
   }, []);

   useEffect(() => {
      const previousRestoration = globalThis.history.scrollRestoration;
      globalThis.history.scrollRestoration = "manual";
      const onHistoryChange = () => requestSection(readHash(), true);
      globalThis.addEventListener("hashchange", onHistoryChange);
      globalThis.addEventListener("popstate", onHistoryChange);
      return () => {
         globalThis.history.scrollRestoration = previousRestoration;
         globalThis.removeEventListener("hashchange", onHistoryChange);
         globalThis.removeEventListener("popstate", onHistoryChange);
      };
   }, [requestSection]);

   useEffect(() => {
      if (handledRequestRef.current === request) return;
      const precedingSections = CONTENT_SECTIONS.slice(
         0,
         sectionIndex(request.id) + 1,
      );
      if (precedingSections.some(({ id }) => !readySections.has(id))) return;
      const target = document.getElementById(request.id);
      if (!target) return;
      handledRequestRef.current = request;

      const focusTarget = () => {
         if (
            request.focus &&
            handledRequestRef.current === request &&
            target.isConnected &&
            // An open modal keeps the focus its trap gave it (a ?project=
            // deep link opens the details with the section); the section
            // behind sits outside the trap. The lock, not the DOM, says
            // "open": a closing menu keeps aria-modal through its exit.
            !isScrollLocked()
         ) {
            target.focus({ preventScroll: true });
         }
      };

      // Native scrolling (Tristan, 2026-12-01: Lenis is gone): a glide
      // in Full, a jump in Reduced or when asked; focus once it lands.
      // scroll-margin-top keeps the heading clear of the header.
      const smooth = !reducedMotion && !request.immediate;
      target.scrollIntoView({
         behavior: smooth ? "smooth" : "instant",
         block: "start",
      });
      if (!smooth) {
         focusTarget();
         return;
      }
      // Focus when the glide ends: scrollend, or a timeout for a browser
      // without it (or a target already in place). Kept past this effect's
      // re-runs (more sections becoming ready), dropped by the next request
      // or on unmount.
      pendingLandRef.current?.();
      const timer = window.setTimeout(() => land(), 1200);
      const land = () => {
         stop();
         focusTarget();
      };
      const stop = () => {
         window.clearTimeout(timer);
         window.removeEventListener("scrollend", land);
         pendingLandRef.current = null;
      };
      // eslint-disable-next-line @eslint-react/web-api-no-leaked-event-listener -- removed by stop(), via pendingLandRef (next request or unmount)
      window.addEventListener("scrollend", land, { once: true });
      pendingLandRef.current = stop;
   }, [request, readySections, reducedMotion]);

   useEffect(() => () => pendingLandRef.current?.(), []);

   const value = useMemo(
      () => ({ loadThrough, markSectionReady, navigateToSection }),
      [loadThrough, markSectionReady, navigateToSection],
   );

   return (
      <SectionNavigationContext value={value}>
         {children}
      </SectionNavigationContext>
   );
};
