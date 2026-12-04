import { useRef, type ReactNode } from "react";
import {
   motion,
   useMotionValue,
   useScroll,
   useSpring,
   type Variants,
} from "motion/react";
import useBreakpoint from "@hooks/useBreakpoint";
import useMotionPreference from "@hooks/useMotionPreference";

// Desktop timeline row: date column, track column, card. Cards lay their grid
// out with these so the rail lands exactly under their nodes.
export const TIMELINE_DATE_COLUMN = 176;
export const TIMELINE_TRACK_COLUMN = 48;

const RAIL_WIDTH = 2;
const NODE_OFFSET = 4;
// Distance from a row's top edge to the centre of its node (16 px tall).
const NODE_CENTRE = NODE_OFFSET + 16 / 2;
const RAIL_LEFT =
   TIMELINE_DATE_COLUMN + TIMELINE_TRACK_COLUMN / 2 - RAIL_WIDTH / 2;

// A zero-width first column holds the spine item, which spans every row but
// the last so the rail can stop at the last node. The .timeline-spine-list
// rule pins every card to the second column: without it, the last row's free
// first cell would capture the final card and collapse it to 0 px.
const LIST_STYLE: React.CSSProperties = {
   display: "grid",
   gridTemplateColumns: "0px minmax(0, 1fr)",
};

interface TimelineNodeProps {
   /** The currently active entry: its lamp is cyan. */
   ring?: boolean;
}

const nodeFade: Variants = {
   hidden: { opacity: 0 },
   visible: { opacity: 1, transition: { duration: 0.3 } },
};

/** Timeline marker, on the Lantern layer (D-29): a small stone plate holding
    a lamp, cyan while current; steady, with no pulse or ring (M-4). Fades in
    with its card (inherits the card's variant state). */
export const TimelineNode = ({ ring = false }: TimelineNodeProps) => {
   const { reducedMotion } = useMotionPreference();

   return (
      <motion.div
         aria-hidden
         variants={reducedMotion ? undefined : nodeFade}
         className="lh-plate lh-node"
         style={{ marginTop: NODE_OFFSET, zIndex: 2, flexShrink: 0 }}
      >
         <span className={ring ? "lh-node-lamp is-now" : "lh-node-lamp"} />
      </motion.div>
   );
};

interface TimelineSpineProps {
   /** Number of cards rendered as children. */
   count: number;
   children: ReactNode;
}

/* On the Lantern layer: a square stone rail that fills in a lighter stone
   (lantern.css: .lh-rail, .lh-rail-fill). */
/* Where the browser has view timelines (Chrome, Edge), the fill follows
   the scroll in CSS on the compositor (lantern.css .lh-rail-fill-scroll),
   with no script per frame (2026-12-02: motion's useScroll measured the
   list every scroll frame); elsewhere motion drives it, sprung. */
const CSS_SCROLL =
   typeof CSS !== "undefined" &&
   typeof CSS.supports === "function" &&
   CSS.supports("animation-timeline: view()");

const Rail = ({ count, fill }: { count: number; fill: ReactNode }) => (
   <div
      aria-hidden
      style={{
         gridColumn: 1,
         gridRow: count === 1 ? "1" : `1 / ${count}`,
         position: "relative",
      }}
   >
      <div
         className="lh-rail"
         style={{
            position: "absolute",
            left: RAIL_LEFT,
            top: NODE_CENTRE,
            bottom: -NODE_CENTRE,
            width: RAIL_WIDTH,
         }}
      >
         {fill}
      </div>
   </div>
);

const listClass = (count: number) =>
   `timeline-spine-list${count === 1 ? " is-single" : ""}`;

const CssDrawnList = ({ count, children }: TimelineSpineProps) => (
   <div className={`${listClass(count)} lh-spine-scroll`} style={LIST_STYLE}>
      <Rail
         count={count}
         fill={<div className="lh-rail-fill lh-rail-fill-scroll" />}
      />
      {children}
   </div>
);

const MotionDrawnList = ({ count, children }: TimelineSpineProps) => {
   const listRef = useRef<HTMLDivElement>(null);
   const { reducedMotion } = useMotionPreference();

   // Empty while the list top sits below 80% of the viewport, full once its
   // bottom passes 60%: the rail fills as the cards are read.
   const { scrollYProgress } = useScroll({
      target: listRef,
      offset: ["start 0.8", "end 0.6"],
   });
   const smooth = useSpring(scrollYProgress, {
      stiffness: 100,
      damping: 30,
      restDelta: 0.001,
   });
   // Scroll-linked values bypass MotionConfig, so Reduced pins the fill open.
   const filled = useMotionValue(1);
   const scaleY = reducedMotion ? filled : smooth;

   return (
      <div
         ref={listRef}
         // One entry (spec 6.02): a short rail fading below its node, so the
         // node is anchored, not orphaned.
         className={listClass(count)}
         style={LIST_STYLE}
      >
         <Rail
            count={count}
            fill={
               <motion.div
                  className="lh-rail-fill"
                  style={{
                     position: "absolute",
                     inset: 0,
                     transformOrigin: "top",
                     scaleY,
                  }}
               />
            }
         />
         {children}
      </div>
   );
};

const DrawnList = CSS_SCROLL ? CssDrawnList : MotionDrawnList;

/**
 * Wraps a desktop timeline list in one continuous rail that runs from the
 * first node's centre to the last node's centre and fills top-down with
 * scroll. Mobile cards have no track column, so phones render the list bare.
 */
const TimelineSpine = ({ count, children }: TimelineSpineProps) => {
   const { isMobile } = useBreakpoint();

   // One entry still draws: a short stub under its node (spec 6.02).
   if (isMobile || count < 1) return children;

   return <DrawnList count={count}>{children}</DrawnList>;
};

export default TimelineSpine;
