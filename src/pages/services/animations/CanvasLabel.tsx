import { motion } from "motion/react";
import { MONO_FONT } from "@/constants/theme";
import type { loopProps } from "@pages/projects/covers/kit/sceneTokens";
import { LABEL_SIZE, LABEL_TRACK, box } from "./canvasKit";

export interface Zone {
   left: number;
   top: number;
   width: number;
   height: number;
}

/* The mono face's capital height, in em (Geist Mono: 730 units) */
const CAP_HEIGHT_EM = 0.73;

/*
 * A label centred on a zone of the canvas (round 65's rule: every label sits
 * on the centre of what it names), measured by `tools/review/align.cjs`,
 * which fails it past half a pixel.
 *
 * It is SVG text, not an HTML span. At the 3.5 to 4 canvas px a label takes
 * inside the scaled canvas, Chrome paints an HTML line's glyphs well above
 * the line box it lays out (2.7 px high at the desktop scale in round 65's
 * probe), so a flex-centred span still reads high. SVG text is placed by
 * geometry: the baseline sits half a capital height below the zone's centre
 * (`dy`), and `dx` moves the text right by half its tracking, which the
 * middle anchor counts after the last letter.
 *
 * `keys` animates the zone (a lit copy fading in over the plain one), on the
 * scene's own `looping` clock.
 */
const CanvasLabel = ({
   zone,
   color,
   keys,
   children,
}: Readonly<{
   zone: Zone;
   color: string;
   keys?: ReturnType<typeof loopProps>;
   children: string;
}>) => (
   <motion.svg
      aria-hidden="true"
      width={zone.width}
      height={zone.height}
      viewBox={`0 0 ${zone.width} ${zone.height}`}
      style={{
         ...box(zone.left, zone.top, zone.width, zone.height),
         overflow: "visible",
         color,
      }}
      {...(keys ?? {})}
   >
      <text
         data-canvas-label=""
         x={zone.width / 2}
         y={zone.height / 2}
         dx={`${parseFloat(LABEL_TRACK) / 2}em`}
         dy={`${CAP_HEIGHT_EM / 2}em`}
         textAnchor="middle"
         fill="currentColor"
         style={{
            fontFamily: MONO_FONT,
            fontSize: LABEL_SIZE,
            fontWeight: 700,
            letterSpacing: LABEL_TRACK,
         }}
      >
         {children.toUpperCase()}
      </text>
   </motion.svg>
);

export default CanvasLabel;
