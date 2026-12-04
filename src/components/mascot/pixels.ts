/* Loading a sprite sheet and reading its pixels. */

export const loadImage = (src: string) =>
   new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      // decoded off the main thread before it is drawn (round 3: drawing an
      // undecoded sheet decoded it synchronously, 100-160 ms mid-scroll)
      img.onload = () =>
         void img.decode().then(
            () => resolve(img),
            () => resolve(img),
         );
      img.onerror = () => resolve(null);
      img.src = src;
   });

/** The image's RGBA, or null without a 2D context. */
export const pixels = (img: HTMLImageElement) => {
   const c = document.createElement("canvas");
   c.width = img.width;
   c.height = img.height;
   // read on the CPU: no GPU readback
   const g = c.getContext("2d", { willReadFrequently: true });
   if (!g) return null;
   g.drawImage(img, 0, 0);
   return g.getImageData(0, 0, img.width, img.height).data;
};
