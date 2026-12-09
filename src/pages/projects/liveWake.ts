import type { Project } from "@/types";

/* A live demo on a free host sleeps when nobody uses it. Its project names a
   wake URL (`live_wake`, the demo's health check): opening the details window
   requests it once per page load, so the demo is starting by the time the
   visitor clicks through, and the Live link says it may take a moment. No
   polling and no keep-alive: a sleeping demo costs nothing. */

const woken = new Set<string>();

export const wakeLiveDemo = (url: string | undefined): void => {
   if (!url || woken.has(url)) return;
   woken.add(url);
   try {
      // An opaque response is enough: the request itself wakes the host.
      fetch(url, { mode: "no-cors", cache: "no-store" }).catch(() => {});
   } catch {
      // No fetch (an old browser): the link still works, only slower.
   }
};

/* The Live link's visible label: the waking one when the demo sleeps. */
export const liveLinkLabel = (
   project: Pick<Project, "live_wake">,
   labels: { live: string; live_waking: string },
): string => (project.live_wake ? labels.live_waking : labels.live);

/* For tests: forget which demos were woken. */
export const resetWokenDemos = (): void => woken.clear();
