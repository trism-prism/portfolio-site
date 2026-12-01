// Shared measures of the timeline cards (TimelineEntry, EntryHeader,
// EntryDetails and the section contents that line up under them).

/** The logo tile, sized like the floating stack tiles (StackTile "wide"). */
export const LOGO_TILE = 44;
export const LOGO_GAP = 14;

/** Desktop indent of everything under the name, so it starts under the name. */
export const ENTRY_INDENT = LOGO_TILE + LOGO_GAP;

/** Width of the art or list column on the right of a desktop card: 340px on
 * the full 1152px column, never under 260px so a 1024px screen keeps the text
 * readable beside it. */
/** The card's right column (spec 6.02, 6.03): 45 %, the details 55 %. Wide
 *  enough that JMU's coursework wraps two to a row. */
export const ENTRY_SIDE_WIDTH = "45%";
