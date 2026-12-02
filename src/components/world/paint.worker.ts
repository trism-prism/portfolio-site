/* The world's painters, off the main thread (Tristan, 2026-12-02: the intro
   stuttered; painting in slices took about 2 s of the main thread inside
   it). Each job paints one layer (paintJobs.ts) and, where the worker has
   an OffscreenCanvas, encodes it to the PNG data URL World.tsx shows;
   otherwise it hands back the pixels. Loaded only as a worker. */

import type { Canvas } from "./paintWorld";
import { painterFor, type PaintJob, type PaintReply } from "./paintJobs";

// The worker's own globals (the project's TS lib is the DOM's).
declare const FileReaderSync: {
   new (): { readAsDataURL(blob: Blob): string };
};
const scope = self as unknown as {
   onmessage: ((e: MessageEvent<{ id: number; job: PaintJob }>) => void) | null;
   postMessage(message: PaintReply, transfer?: Transferable[]): void;
};

const finish = (job: PaintJob): Canvas => {
   const painting = painterFor(job);
   let r = painting.next();
   while (!r.done) r = painting.next();
   return r.value;
};

const encode = async (c: Canvas): Promise<string | null> => {
   if (
      typeof OffscreenCanvas !== "function" ||
      typeof FileReaderSync !== "function" ||
      !c.w ||
      !c.h
   )
      return null;
   const oc = new OffscreenCanvas(c.w, c.h);
   const g = oc.getContext("2d");
   if (!g) return null;
   g.putImageData(
      new ImageData(
         new Uint8ClampedArray(c.data.buffer as ArrayBuffer),
         c.w,
         c.h,
      ),
      0,
      0,
   );
   const blob = await oc.convertToBlob({ type: "image/png" });
   return new FileReaderSync().readAsDataURL(blob);
};

scope.onmessage = (e) => {
   const { id, job } = e.data;
   const c = finish(job);
   void encode(c)
      .catch(() => null)
      .then((url) => {
         if (url !== null) scope.postMessage({ id, w: c.w, h: c.h, url });
         else
            scope.postMessage({ id, w: c.w, h: c.h, data: c.data }, [
               c.data.buffer,
            ]);
      });
};
