/* A reload starts over at the top (locked decision: reload to /): the hash
   and query go, and the browser is told not to restore the old scroll
   position first, which would flash the old section before the jump. */

let handled = false;

/** Runs once per page load; does nothing unless this load is a reload. */
export const clearHashOnReload = () => {
   if (handled || typeof globalThis.window === "undefined") return;
   handled = true;
   const nav = globalThis.performance?.getEntriesByType?.("navigation")?.[0] as
      PerformanceNavigationTiming | undefined;
   if (nav?.type !== "reload") return;
   const cleanUrl = globalThis.location.pathname || "/";
   if (globalThis.location.hash || globalThis.location.search) {
      globalThis.history.replaceState(null, "", cleanUrl);
   }
   globalThis.history.scrollRestoration = "manual";
   globalThis.scrollTo(0, 0);
};
