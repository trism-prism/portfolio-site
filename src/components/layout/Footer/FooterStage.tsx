import { useEffect, useRef } from "react";
import { getUiCopy } from "@data/ui";
import { watchVisibility } from "@hooks/usePauseOffscreen";
import useMotionPreference from "@hooks/useMotionPreference";
import type { FooterSceneHandle } from "./scenes/types";

/* The footer's stage: it loads the lantern scene's chunk once the footer is
   about a screen away, mounts it into a .footer-scene element held hidden,
   fades it in when the scene calls ready() (or after READY_TIMEOUT_MS), and
   keeps it told about the motion preference and whether it can be seen. */

const LABEL = getUiCopy().footer.scene_label;

// Load a screen ahead; play only while some of the stage is in view.
const LOAD_MARGIN = "100% 0px";
const VIEW_MARGIN = "0px";
const READY_TIMEOUT_MS = 4000;
const FADE_IN_MS = 360;
// --ease-standard
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

const createStage = (stage: HTMLElement, startReduced: boolean) => {
   let reduced = startReduced;
   let started = false;
   let dead = false;
   // Some of the stage is in the viewport; that, and the tab is showing.
   let inView = false;
   let visible = false;
   let ready = false;
   let shown = false;
   let readyTimer = 0;
   let el: HTMLElement | null = null;
   let handle: FooterSceneHandle | null = null;
   let fade: Animation | null = null;

   const reveal = () => {
      window.clearTimeout(readyTimer);
      if (dead || shown || !el) return;
      shown = true;
      el.removeAttribute("aria-hidden");
      el.inert = false;
      el.style.opacity = "";
      handle?.setVisible(visible);
      if (!reduced)
         fade = el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: FADE_IN_MS,
            easing: EASE,
         });
   };

   const start = async () => {
      const box = document.createElement("div");
      box.className = "footer-scene";
      box.setAttribute("role", "group");
      box.setAttribute("aria-label", LABEL);
      // Until it is shown it is out of reach: no focus, no hits.
      box.setAttribute("aria-hidden", "true");
      box.inert = true;
      box.style.opacity = "0";
      stage.append(box);
      el = box;
      try {
         const { mount } = await import("./scenes/lantern");
         if (dead) return;
         handle = mount(box, {
            reduced,
            ready: () => {
               if (ready) return;
               ready = true;
               // Called from inside mount: reveal once mount has returned.
               if (handle) reveal();
            },
         });
         if (ready) {
            reveal();
            return;
         }
         handle.setVisible(false);
         readyTimer = window.setTimeout(reveal, READY_TIMEOUT_MS);
      } catch {
         // The chunk failed (offline, or a deploy replaced it): an empty
         // stage, and the rest of the footer keeps working. chunkReload.ts
         // does its one reload for a stale deploy.
         if (dead) return;
         box.remove();
         el = null;
      }
   };

   const stopLoad = watchVisibility(stage, LOAD_MARGIN, (isNear) => {
      if (!isNear || started) return;
      started = true;
      void start();
   });
   // A hidden tab counts as off screen: the sprite engine holds by itself,
   // and the scene's own animations and clocks must hold with it.
   const updateVisible = () => {
      visible = inView && !document.hidden;
      stage.toggleAttribute("data-offscreen", !visible);
      // A scene not yet shown stays held.
      if (shown) handle?.setVisible(visible);
   };
   const stopView = watchVisibility(stage, VIEW_MARGIN, (isVisible) => {
      inView = isVisible;
      updateVisible();
   });
   document.addEventListener("visibilitychange", updateVisible);

   return {
      setReduced: (next: boolean) => {
         reduced = next;
         handle?.setReduced(next);
         // Reduced finishes a fade under way at once.
         if (next) fade?.cancel();
      },
      destroy: () => {
         dead = true;
         stopLoad();
         stopView();
         document.removeEventListener("visibilitychange", updateVisible);
         window.clearTimeout(readyTimer);
         fade?.cancel();
         handle?.destroy();
         el?.remove();
         handle = el = null;
         stage.removeAttribute("data-offscreen");
      },
   };
};

const FooterStage = () => {
   const stageRef = useRef<HTMLDivElement>(null);
   const controllerRef = useRef<ReturnType<typeof createStage> | null>(null);
   const { reducedMotion } = useMotionPreference();
   const reducedRef = useRef(reducedMotion);

   useEffect(() => {
      reducedRef.current = reducedMotion;
   });

   useEffect(() => {
      const stage = stageRef.current;
      if (!stage) return;
      const created = createStage(stage, reducedRef.current);
      controllerRef.current = created;
      return () => {
         created.destroy();
         controllerRef.current = null;
      };
   }, []);

   useEffect(() => {
      controllerRef.current?.setReduced(reducedMotion);
   }, [reducedMotion]);

   return <div ref={stageRef} className="footer-stage" />;
};

export default FooterStage;
