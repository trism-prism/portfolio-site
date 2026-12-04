import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
   "a[href]",
   "button:not([disabled])",
   "textarea:not([disabled])",
   "input:not([disabled])",
   "select:not([disabled])",
   '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Trap Tab / Shift-Tab focus inside a container while `active` is true,
 * and restore focus to the previously-focused element when deactivated.
 * If that element has left the page by then (a menu item whose menu
 * closed), focus goes to `fallback()` instead of the body.
 * Pair with `role="dialog"` + `aria-modal="true"` for WCAG-compliant modals.
 */
const useFocusTrap = <T extends HTMLElement>(
   active: boolean,
   fallback?: () => HTMLElement | null,
): RefObject<T | null> => {
   const containerRef = useRef<T>(null);
   const previouslyFocusedRef = useRef<HTMLElement | null>(null);
   const fallbackRef = useRef(fallback);
   // Counts activations, so a restore queued by a cleanup that is followed
   // at once by a new activation (StrictMode's rehearsal) stands down.
   const armedRef = useRef({ count: 0 });
   useEffect(() => {
      fallbackRef.current = fallback;
   });

   useEffect(() => {
      if (!active) return;
      const container = containerRef.current;
      if (!container) return;

      const activations = armedRef.current;
      const armed = ++activations.count;
      // Already inside (a re-activation): keep the element from before.
      const at = document.activeElement as HTMLElement | null;
      if (!container.contains(at)) previouslyFocusedRef.current = at;

      const focusables = Array.from(
         container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      (focusables[0] ?? container).focus();

      const onKeyDown = (e: KeyboardEvent) => {
         if (e.key !== "Tab") return;
         const nodes = Array.from(
            container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
         );
         if (nodes.length === 0) {
            e.preventDefault();
            return;
         }
         const first = nodes[0];
         const last = nodes.at(-1);
         const active = document.activeElement as HTMLElement | null;
         // If focus has escaped the container (e.g. landed on the backdrop or
         // body), pull it back in rather than letting Tab walk into the page
         // behind the modal.
         if (!container.contains(active)) {
            (e.shiftKey ? last : first)?.focus();
            e.preventDefault();
            return;
         }
         if (e.shiftKey && active === first) {
            last?.focus();
            e.preventDefault();
         } else if (!e.shiftKey && active === last) {
            first?.focus();
            e.preventDefault();
         }
      };

      document.addEventListener("keydown", onKeyDown);
      return () => {
         document.removeEventListener("keydown", onKeyDown);
         // After every cleanup in this commit, so the page behind a window
         // is no longer inert (holdAppInert) when focus goes back to it.
         queueMicrotask(() => {
            if (activations.count !== armed) return;
            const previous = previouslyFocusedRef.current;
            const target =
               previous?.isConnected &&
               previous !== document.body &&
               !container.contains(previous)
                  ? previous
                  : fallbackRef.current?.();
            target?.focus?.();
         });
      };
   }, [active]);

   return containerRef;
};

export default useFocusTrap;
