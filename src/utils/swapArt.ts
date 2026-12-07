/* Painted art set as a background image without a blank frame between the
   old picture and the new (2026-12-07). Set straight away, a new data URL
   draws nothing until the browser has decoded it, so a repaint (a new
   width, a rotation, a window dragged narrower) blinked the world and the
   arches out and back. The new picture is decoded first and swapped in,
   with the box that goes with it, in the same frame; the old one stays up
   meanwhile. The same URL again changes only the box, and of two swaps in
   flight on one element only the newer lands. */

const pending = new WeakMap<HTMLElement, string>();
// What each element shows (the style serialises URLs its own way, so it is
// not compared directly).
const shown = new WeakMap<HTMLElement, string>();

/** Resolves once `url` is decoded and ready to draw. Never rejects: where
    decode() is missing or fails, it resolves at once, as before. */
export const decodeArt = (url: string): Promise<void> => {
   if (!url || typeof Image !== "function") return Promise.resolve();
   const img = new Image();
   img.src = url;
   return typeof img.decode === "function"
      ? img.decode().catch(() => undefined)
      : Promise.resolve();
};

/** Shows `url` on `el` once it is decoded, setting `box` (CSS properties:
    width, height, top, left) with it. Resolves when the swap has landed or
    was overtaken by a newer one. */
export const swapArt = (
   el: HTMLElement,
   url: string,
   box: Record<string, string> = {},
): Promise<void> => {
   const apply = () => {
      if (shown.get(el) !== url)
         el.style.backgroundImage = url ? `url(${url})` : "";
      shown.set(el, url);
      for (const [prop, value] of Object.entries(box))
         el.style.setProperty(prop, value);
   };
   if (shown.get(el) === url || !url) {
      pending.delete(el);
      apply();
      return Promise.resolve();
   }
   pending.set(el, url);
   return decodeArt(url).then(() => {
      if (pending.get(el) !== url) return;
      pending.delete(el);
      apply();
   });
};

/** A box of pixel sizes for swapArt. */
export const pxBox = (box: Record<string, number>) =>
   Object.fromEntries(Object.entries(box).map(([k, v]) => [k, `${v}px`]));
