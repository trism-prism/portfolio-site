/* Footer scene "lantern": the Lantern Hours placeholder. The hooded
   spellblade mascot stands under a lantern against a night wall, breathing,
   its scarf moving in the wind (the approved idle loop).

   The art comes from the authoring pipeline in tools/facet: every frame is
   the approved master sprite's own pixels, checked for drift, and copied
   here by tools/facet/export_site.py. The wall and lantern are CSS
   placeholders until the scene itself is designed. The planned resting pose,
   sitting with a mug, waits on new art.

   Lifecycle: mount builds the DOM and returns; the sheet loads and its first
   frame draws, then ctx.ready(). The scale is the largest whole number that
   keeps the figure within LIFT of the stage height (2× on both footer
   heights), recomputed on resize. */

import { createSpritePlayer } from "@components/mascot/spritePlayer";
import idleSheet from "@assets/mascot/idle.png";
import sheets from "@assets/mascot/sheets.json";
import type { FooterSceneMount } from "../types";
import "./lantern.css";

// The figure's share of the stage height, at most.
const LIFT = 0.82;
const MAX_SCALE = 4;

export const mount: FooterSceneMount<"lantern"> = (el, ctx) => {
   let dead = false;

   const root = document.createElement("div");
   root.className = "ln-scene";
   root.setAttribute("aria-hidden", "true");
   const wall = document.createElement("div");
   wall.className = "ln-wall";
   const lantern = document.createElement("div");
   lantern.className = "ln-lantern";
   const figure = document.createElement("div");
   figure.className = "ln-figure";
   root.append(wall, lantern, figure);
   el.append(root);

   const { frameWidth, frameHeight, loops } = sheets;
   const player = createSpritePlayer({
      src: idleSheet,
      frameWidth,
      frameHeight,
      frames: loops.idle.frames,
      fps: loops.idle.fps,
   });
   player.setReduced(ctx.reduced);
   figure.append(player.canvas);

   const observer = new ResizeObserver((entries) => {
      const box = entries.at(-1)?.contentRect;
      if (dead || !box || box.height < 1) return;
      const fit = Math.floor((box.height * LIFT) / frameHeight);
      player.setScale(Math.min(MAX_SCALE, Math.max(1, fit)));
   });
   observer.observe(root);

   void player.ready.then(() => {
      if (!dead) ctx.ready();
   });

   return {
      setReduced: (reduced) => {
         if (!dead) player.setReduced(reduced);
      },
      setVisible: (visible) => {
         if (!dead) player.setPlaying(visible);
      },
      destroy: () => {
         if (dead) return;
         dead = true;
         observer.disconnect();
         player.destroy();
         root.remove();
      },
   };
};
