/* The world's layers as jobs (paint.worker.ts runs them off the main
   thread; World.tsx falls back to painting them in slices). Pure. */

import {
   type Painting,
   paintFar,
   paintFlankTile,
   paintHallTile,
   paintStripA,
   paintStripB,
   paintTop,
} from "./paintWorld";

export type PaintJob =
   | { kind: "flank"; args: [number] }
   | { kind: "far"; args: [number, number, number] }
   | { kind: "top"; args: [number, number] }
   | { kind: "stripA"; args: [number, number] }
   | { kind: "hall"; args: [number] }
   | { kind: "stripB"; args: [number, number] };

/** A layer back from the worker: its PNG data URL where the worker could
    encode it, else its pixels. */
export type PaintReply =
   | { id: number; w: number; h: number; url: string }
   | { id: number; w: number; h: number; data: Uint8ClampedArray };

export const painterFor = (job: PaintJob): Painting => {
   switch (job.kind) {
      case "flank":
         return paintFlankTile(...job.args);
      case "far":
         return paintFar(...job.args);
      case "top":
         return paintTop(...job.args);
      case "stripA":
         return paintStripA(...job.args);
      case "hall":
         return paintHallTile(...job.args);
      case "stripB":
         return paintStripB(...job.args);
   }
};
