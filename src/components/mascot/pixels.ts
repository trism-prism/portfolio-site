/* Loading a sprite sheet and reading its pixels. */

export const loadImage = (src: string) =>
   new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
   });

/** The image's RGBA, or null without a 2D context. */
export const pixels = (img: HTMLImageElement) => {
   const c = document.createElement("canvas");
   c.width = img.width;
   c.height = img.height;
   const g = c.getContext("2d");
   if (!g) return null;
   g.drawImage(img, 0, 0);
   return g.getImageData(0, 0, img.width, img.height).data;
};
