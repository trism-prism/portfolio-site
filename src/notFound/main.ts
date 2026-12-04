/* The 404 page's script (404.html): sends a path that names a section to
   that section on the home page; otherwise paints the building round the
   message (arch/notFound.ts) to fit the screen, again when its size
   changes, and starts the drizzle. */

import "@fontsource/young-serif/latin-400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "./notFound.css";
import { PRESENT_SECTIONS } from "virtual:section-presence";
import { toUrl } from "@components/world/arch/archArt";
import { paintNotFound } from "@components/world/arch/notFound";
import { paintTabletFrame } from "@components/world/arch/sections";
import { RAIN, rainTile } from "@components/world/rain";

const section = location.pathname.split("/")[1] ?? "";
if ((PRESENT_SECTIONS as readonly string[]).includes(section)) {
   location.replace(`/#${section}`);
} else {
   document.documentElement.style.setProperty(
      "--arch-tablet",
      `url(${toUrl(paintTabletFrame().art)})`,
   );

   // the far city's drizzle, slower and thinner (round 2)
   const sheet = {
      ...RAIN.far,
      drops: 7,
      len: [3, 5] as [number, number],
      colour: "rgb(52 68 100 / 0.6)",
      speed: 60,
   };
   const rain = document.getElementById("rain");
   if (rain) {
      rain.style.backgroundImage = `url(${rainTile(sheet, 7)})`;
      rain.style.setProperty("--th", `${sheet.h}px`);
      rain.style.setProperty(
         "--fall",
         `${(sheet.h / sheet.speed).toFixed(2)}s`,
      );
   }

   const bg = document.getElementById("bg") as HTMLCanvasElement | null;
   const main = document.querySelector("main");
   let painted = "";
   const root = document.documentElement;
   const paint = () => {
      if (!bg || !main) return;
      // room above and below the plate for the floors round it, less on a
      // short screen; the page scrolls only if the plate itself cannot fit
      const vh = window.innerHeight;
      const room = root.clientWidth < 768 ? 90 : 110;
      const mh = main.offsetHeight;
      const pad = Math.max(16, Math.min(room, Math.floor((vh - mh) / 2)));
      document.body.style.paddingTop = `${pad}px`;
      document.body.style.paddingBottom = `${pad}px`;
      if (mh + 32 > vh) root.dataset.tall = "";
      else delete root.dataset.tall;
      const W = root.clientWidth;
      const H = Math.max(vh, document.body.scrollHeight);
      const key = `${W}x${H}x${vh}`;
      if (key === painted || !W || !H) return;
      painted = key;
      // the plate's place on the page, not on the screen
      const m = main.getBoundingClientRect();
      const y = window.scrollY;
      const art = paintNotFound(
         W,
         H,
         {
            l: Math.round(m.left),
            r: Math.round(m.right),
            t: Math.round(m.top + y),
            b: Math.round(m.bottom + y),
         },
         W < 768,
      );
      bg.width = W;
      bg.height = H;
      bg.style.width = `${W}px`;
      bg.style.height = `${H}px`;
      bg.getContext("2d")?.putImageData(
         new ImageData(
            new Uint8ClampedArray(art.data.buffer as ArrayBuffer),
            W,
            H,
         ),
         0,
         0,
      );
   };
   // the tablet's size depends on the fonts: paint once they are in
   void document.fonts.ready.then(paint);
   let timer = 0;
   window.addEventListener(
      "resize",
      () => {
         window.clearTimeout(timer);
         timer = window.setTimeout(paint, 150);
      },
      { passive: true },
   );
}
