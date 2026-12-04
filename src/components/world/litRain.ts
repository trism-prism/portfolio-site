/* Rain lit by a lantern (Tristan, 2026-12-02: the lanterns read as real
   light sources): a pool round a lantern's glass where the page's rain
   catches its light, brighter and in the glass's cyan, fading out with
   the distance. A sheet of its own (denser than the page's, so the pool
   reads at its size), sliding on the compositor like the page's rain,
   masked to a soft disc. The caller places the pool's centre on the
   glass, inside an element that moves with the lantern. Off in Reduced
   (lantern.css). */

import { RAIN, rainTile } from "./rain";

const LIT = {
   ...RAIN.mid,
   w: 96,
   h: 192,
   drops: 16,
   colour: "rgb(140 222 248 / 0.95)",
};

let tile: string | null = null;
const litTile = () => (tile ??= rainTile(LIT, 53));

/** A lit-rain pool of radius `r`, centred on (x, y) in its parent. */
export const litRainPool = (x: number, y: number, r: number) => {
   const el = document.createElement("div");
   el.className = "lit-rain";
   el.setAttribute("aria-hidden", "true");
   placeLitRain(el, x, y, r);
   const sheet = document.createElement("div");
   sheet.style.backgroundImage = `url(${litTile()})`;
   sheet.style.setProperty("--tile", `${LIT.h}px`);
   sheet.style.setProperty("--fall", `${(LIT.h / LIT.speed).toFixed(3)}s`);
   el.append(sheet);
   return el;
};

export const placeLitRain = (
   el: HTMLElement,
   x: number,
   y: number,
   r: number,
) => {
   el.style.left = `${Math.round(x - r)}px`;
   el.style.top = `${Math.round(y - r)}px`;
   el.style.width = `${r * 2}px`;
   el.style.height = `${r * 2}px`;
};
