/* The world's layers as jobs (the architecture, round 5: arch/world.ts) (paint.worker.ts runs them off the main
   thread; World.tsx falls back to painting them in slices). Pure. */

import { HALL_TILE, type Painting, paintFlankTile } from "./paintWorld";
import { paintCity, paintCrowns, paintFeet, paintStoreys } from "./arch/world";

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
         return paintCity(...job.args);
      case "top":
         return paintCrowns(...job.args);
      case "stripA":
         return paintStoreys(...job.args);
      case "hall":
         return paintStoreys(job.args[0], HALL_TILE);
      case "stripB":
         return paintFeet(...job.args);
   }
};
