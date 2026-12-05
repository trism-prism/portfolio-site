/* The world's layers as jobs (the architecture, round 5: arch/world.ts) (paint.worker.ts runs them off the main
   thread; World.tsx falls back to painting them in slices). Pure. */

import { HALL_TILE, type Canvas, type Painting } from "./pixels";
import { paintCity, paintCrowns, paintFeet, paintStoreys } from "./arch/world";
import {
   paintClockTower,
   paintTowerFoot,
   paintTowerStorey,
} from "./arch/clockTower";

export type PaintJob =
   | { kind: "far"; args: [number, number, number] }
   | { kind: "top"; args: [number, number] }
   | { kind: "stripA"; args: [number, number] }
   | { kind: "hall"; args: [number] }
   | { kind: "stripB"; args: [number, number] }
   // the clock tower's pieces (arch/clockTower.ts): dial radius, phone,
   // and the storey's or foot's rows
   | { kind: "clockCrown"; args: [number, boolean] }
   | { kind: "clockStorey"; args: [number, boolean, number] }
   | { kind: "clockFoot"; args: [number, number, number] };

/** A layer back from the worker: its PNG data URL where the worker could
    encode it, else its pixels. */
export type PaintReply =
   | { id: number; w: number; h: number; url: string }
   | { id: number; w: number; h: number; data: Uint8ClampedArray };

/** A small painter that paints in one step, after a first yield, so the
    sliced fallback still hands the frame back before it. */
function* inOneStep(paint: () => Canvas): Painting {
   yield;
   return paint();
}

export const painterFor = (job: PaintJob): Painting => {
   switch (job.kind) {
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
      case "clockCrown":
         return inOneStep(() => paintClockTower(...job.args).art);
      case "clockStorey":
         return inOneStep(() => paintTowerStorey(...job.args));
      case "clockFoot":
         return inOneStep(() => paintTowerFoot(...job.args));
   }
};
