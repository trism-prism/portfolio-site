/* How the world's layers follow the scroll (World.tsx, lantern.css).

   Where scroll-driven animations run, CSS moves them on the compositor;
   elsewhere World.tsx writes their transforms from the scroll. WebKit
   (Safari, and every iPhone browser and in-app view: Chrome, LinkedIn,
   Instagram) runs scroll-driven animations from iOS 26, but on an iPhone
   15 on iOS 26.6.1 (2026-12-07, screen recordings in Safari and LinkedIn)
   it lost track of the world under them: parts of the towers and the city
   vanished and came back with the scroll position, the clock's live face
   (a canvas inside the moving layer) showed up alone over Experience and
   the forge, and tower pieces flashed for a frame where they don't stand.
   So WebKit takes the script, as it did before iOS 26. Chromium (Chrome,
   Edge, Android and its WebViews) keeps the compositor.

   `?world=css` or `?world=script` overrides the choice, to compare the two
   on a device. */

const isWebKit = () => {
   const ua = globalThis.navigator?.userAgent ?? "";
   // Chromium's agent string names AppleWebKit too, alongside Chrome/.
   // Chrome on iOS says CriOS and is WebKit underneath.
   return /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\//.test(ua);
};

const supportsScrollDriven = () =>
   typeof CSS !== "undefined" &&
   CSS.supports("animation-timeline: scroll()") &&
   CSS.supports("animation-range: 0px 1px");

const override = () => {
   try {
      const v = new URLSearchParams(globalThis.location?.search ?? "").get(
         "world",
      );
      return v === "css" || v === "script" ? v : null;
   } catch {
      return null;
   }
};

/** "css" where the compositor moves the world, "script" where World.tsx
    does. Read once; lantern.css keys on html[data-world-scroll]. */
export const worldScroll = (): "css" | "script" => {
   if (!supportsScrollDriven()) return "script";
   return override() ?? (isWebKit() ? "script" : "css");
};

/** Marks the root before the first paint, so CSS and World.tsx agree. */
export const markWorldScroll = () => {
   document.documentElement.dataset.worldScroll = worldScroll();
};
