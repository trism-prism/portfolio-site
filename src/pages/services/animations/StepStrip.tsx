import { Fragment } from "react";
import { motion } from "motion/react";
import { W55 } from "@pages/projects/covers/kit/sceneTokens";
import type { Keys, loopProps } from "@pages/projects/covers/kit/sceneTokens";
import { box, flashes } from "./canvasKit";
import CanvasLabel from "./CanvasLabel";
import type { Zone } from "./CanvasLabel";

type Span = readonly [on: number, off: number];

export interface Step {
   name: string;
   zone: Zone;
   /** The windows (fractions of the loop) while this step runs. */
   on: readonly Span[];
}

/*
 * The strip of step names across the top of a focus-area scene (round 65):
 * each name in grey, with a lit copy in the card's colour and a bar under it
 * while its step runs, so the step on screen is always named.
 */
const StepStrip = ({
   steps,
   color,
   animate,
}: Readonly<{
   steps: readonly Step[];
   color: string;
   animate: (keys: Keys) => ReturnType<typeof loopProps>;
}>) =>
   steps.map(({ name, zone, on }) => (
      <Fragment key={name}>
         <CanvasLabel zone={zone} color={W55}>
            {name}
         </CanvasLabel>
         <CanvasLabel zone={zone} color={color} keys={animate(flashes(...on))}>
            {name}
         </CanvasLabel>
         <motion.span
            style={{
               ...box(
                  zone.left + 3,
                  zone.top + zone.height + 0.5,
                  zone.width - 6,
                  1,
               ),
               borderRadius: 0.5,
               background: color,
            }}
            {...animate(flashes(...on))}
         />
      </Fragment>
   ));

export default StepStrip;
