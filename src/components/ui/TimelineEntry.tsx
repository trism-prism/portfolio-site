import type { CSSProperties, ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { MapPin } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import { staggerItem, VIEWPORT_MARGIN } from "@utils/animations";
import { isPresent, shortMonths, splitDateRange } from "@utils/dateRange";
import { formatPlace } from "@utils/format";
import { getSectionCopy } from "@data/sections";
import { DURATION, EASING, MONO_FONT } from "@/constants/theme";
import { ENTRY_INDENT, ENTRY_SIDE_WIDTH } from "./entryStyles";
import {
   TimelineNode,
   TIMELINE_DATE_COLUMN,
   TIMELINE_TRACK_COLUMN,
} from "./TimelineSpine";

interface TimelineEntryProps {
   /** "August 2024 - Present" style range. */
   date: string;
   location?: string;
   isMobile: boolean;
   /** The card head (an EntryHeader). */
   children: ReactNode;
   /** Art edge to edge: the right column on desktop, a strip on top below it. */
   media?: ReactNode;
   /** A list for the right column on desktop (chips); inline below it. */
   aside?: ReactNode;
   /** Actions under the head: a disclosure, View details. */
   footer?: ReactNode;
}

const ACTIVE_LABEL = getSectionCopy("experience").card.active_role;
const PRESENT_LABEL = getSectionCopy("experience").card.present;

// Every card sits right of the track, so it enters from the track side only.
const desktopEntry: Variants = {
   hidden: { opacity: 0, x: -24 },
   visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: EASING.cinematic },
   },
};
const LAYOUT_TRANSITION = {
   layout: { duration: DURATION.default, ease: EASING.standard },
};

const ROW: CSSProperties = {
   display: "grid",
   gridTemplateColumns: `${TIMELINE_DATE_COLUMN}px ${TIMELINE_TRACK_COLUMN}px minmax(0, 1fr)`,
};
const DATE_COLUMN: CSSProperties = {
   display: "flex",
   flexDirection: "column",
   alignItems: "flex-end",
   gap: 4,
   paddingTop: 2,
   paddingRight: 20,
   textAlign: "right",
};
const TRACK: CSSProperties = {
   display: "flex",
   flexDirection: "column",
   alignItems: "center",
};
const START: CSSProperties = {
   fontFamily: MONO_FONT,
   fontSize: 15,
   fontWeight: 600,
   lineHeight: 1.3,
};
const END: CSSProperties = {
   fontFamily: MONO_FONT,
   fontSize: 13,
};
const PLACE: CSSProperties = {
   display: "flex",
   alignItems: "center",
   gap: 5,
   marginTop: 8,
   fontSize: 12,
};
// Phones: the date row at the top of the card body, the place pushed right.
const PHONE_DATES: CSSProperties = {
   display: "flex",
   alignItems: "center",
   flexWrap: "wrap",
   columnGap: 8,
   rowGap: 4,
   marginBottom: 14,
};

/** "Present" with a steady cyan lamp (no pulse, M-4). */
const Present = () => (
   <span
      className="lh-entry-now"
      style={{ fontSize: 13 }}
      aria-label={ACTIVE_LABEL}
   >
      <span aria-hidden="true" className="lh-lamp" />
      <span>{PRESENT_LABEL}</span>
   </span>
);

/**
 * One row of a timeline list, shared by Experience, Positions of
 * Responsibility and Education so the three read as one family, and built
 * on the Lantern layer (D-29): a stone panel (.lh-entry), mono dates, a lamp
 * node. Desktop: date column, node on the rail (drawn by TimelineSpine),
 * card with its art or list in a column on the right. Below desktop the column becomes a strip on top (art) or moves
 * into the body (a list); phones also drop the date column for a date row.
 * Each layout keeps its own viewport trigger and key: after a resize across
 * the breakpoint the parent is already "visible", so a late-mounting child
 * would stay "hidden", and the desktop entry's parked x offset would carry
 * into the phone card.
 */
const TimelineEntry = ({
   date,
   location,
   isMobile,
   children,
   media,
   aside,
   footer,
}: Readonly<TimelineEntryProps>) => {
   const { isTablet } = useBreakpoint();
   const { start, end } = splitDateRange(shortMonths(date));
   const active = isPresent(date);
   const place = location ? formatPlace(location) : "";
   // Below desktop the right column would squeeze the text: stack instead.
   const stacked = isMobile || isTablet;
   const side = media ?? aside;

   const indent = isMobile ? 0 : ENTRY_INDENT;

   const card = (
      <div
         className="lh-plate lh-entry"
         style={{
            display: "flex",
            flexDirection: stacked ? "column" : "row",
            // The stone edge is the plate's own 2 px padding.
            overflow: "hidden",
            marginBottom: isMobile ? 16 : 24,
         }}
      >
         {stacked && media && (
            <div className="lh-entry-side is-strip">{media}</div>
         )}
         <div
            style={{
               flex: 1,
               minWidth: 0,
               padding: isMobile ? 20 : 24,
            }}
         >
            {isMobile && (
               <div style={PHONE_DATES}>
                  <span
                     className="lh-entry-start"
                     style={{ ...START, fontSize: 13 }}
                  >
                     {start}
                  </span>
                  {(active || end) && (
                     <span
                        className="lh-entry-end"
                        style={{
                           ...END,
                           display: "inline-flex",
                           alignItems: "center",
                           gap: 6,
                        }}
                     >
                        -{active ? <Present /> : <span>{end}</span>}
                     </span>
                  )}
                  {place && (
                     <span
                        className="lh-entry-place"
                        style={{
                           ...PLACE,
                           marginTop: 0,
                           marginLeft: "auto",
                        }}
                     >
                        <MapPin size={11} style={{ flexShrink: 0 }} />
                        {place}
                     </span>
                  )}
               </div>
            )}
            {children}
            {stacked && aside && (
               <div style={{ marginTop: 16, marginLeft: indent }}>{aside}</div>
            )}
            {footer && (
               <div
                  style={{
                     marginTop: 16,
                     marginLeft: indent,
                  }}
               >
                  {footer}
               </div>
            )}
         </div>
         {!stacked && side && (
            <div
               className="lh-entry-side is-column"
               style={{
                  flex: `0 0 ${ENTRY_SIDE_WIDTH}`,
                  display: "flex",
                  flexDirection: "column",
               }}
            >
               {side}
            </div>
         )}
      </div>
   );

   if (isMobile) {
      return (
         <motion.div
            key="mobile"
            layout="position"
            variants={staggerItem}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: VIEWPORT_MARGIN }}
            transition={LAYOUT_TRANSITION}
         >
            {card}
         </motion.div>
      );
   }

   return (
      <motion.div
         key="desktop"
         layout="position"
         style={ROW}
         variants={desktopEntry}
         initial="hidden"
         whileInView="visible"
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
         transition={LAYOUT_TRANSITION}
      >
         <div style={DATE_COLUMN}>
            <span className="lh-entry-start" style={START}>
               {start}
            </span>
            {active ? (
               <Present />
            ) : (
               <span className="lh-entry-end" style={END}>
                  {end ?? ""}
               </span>
            )}
            {place && (
               <span className="lh-entry-place" style={PLACE}>
                  <MapPin size={12} style={{ flexShrink: 0 }} />
                  {place}
               </span>
            )}
         </div>

         {/* The rail itself is drawn by TimelineSpine. */}
         <div style={TRACK}>
            <TimelineNode ring={active} />
         </div>

         {card}
      </motion.div>
   );
};

export default TimelineEntry;
