/*
 * Mounts the deferred sections one at a time while the page is idle, after
 * the intro and the hero's entrance, so the first scroll finds them built
 * (unified direction, note 6: mounting a whole section as it scrolls in was
 * the largest cost of the first scroll). Sections still mount on approach or
 * on navigation if the queue hasn't reached them; the queue only goes first.
 */

/* After the intro clears, the hero's entrance plays for about a second and a
   half; nothing mounts under it. */
const START_DELAY_MS = 1800;
/* A breath between sections, so input and a running scroll get frames. */
const GAP_MS = 250;
const IDLE_TIMEOUT_MS = 2000;

const waiting = new Map<number, () => void>();
let state: "idle" | "waiting" | "running" = "idle";
let timer = 0;

const whenIdle = (run: () => void) => {
   if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
   } else {
      timer = window.setTimeout(run, 50);
   }
};

const step = () => {
   if (!waiting.size) {
      state = "idle";
      return;
   }
   const next = Math.min(...waiting.keys());
   const mount = waiting.get(next);
   waiting.delete(next);
   mount?.();
   timer = window.setTimeout(() => whenIdle(step), GAP_MS);
};

/**
 * Queues `mount` for the section at `index` (scroll order). The queue starts
 * once a caller says the intro is done. Returns the cancel.
 */
export const queueIdleMount = (index: number, mount: () => void) => {
   waiting.set(index, mount);
   if (state === "idle") {
      state = "waiting";
      timer = window.setTimeout(() => {
         state = "running";
         whenIdle(step);
      }, START_DELAY_MS);
   }
   return () => {
      waiting.delete(index);
      if (!waiting.size && state === "waiting") {
         window.clearTimeout(timer);
         state = "idle";
      }
   };
};
