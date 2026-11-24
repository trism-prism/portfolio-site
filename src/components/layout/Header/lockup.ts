/* The name lockup's pure parts (style spec D-20): how the name splits into
   its two lines, where the dotless i is, and how the lantern hangs over it.
   Kept free of the DOM so it can be tested. */

import {
   LANTERN_MAP,
   LANTERN_OX,
   LANTERN_OY,
} from "@components/lantern/lanternArt";

/** The lockup's lantern is drawn on the intro's 2x grid (D-19, D-20), so the
    mark in the hero and the lantern in the intro are the same picture. */
export const LOCKUP_ART = 2;

/** The second line sits this far right of the first, in em (the concept
    board's -0.32em and +0.5em). */
export const LOCKUP_STAGGER = 0.82;

/** The fixed nav bar's height (NavBar.tsx). At rest the chain hangs from the
    bar's lower edge, so it never crosses the nav links; during the intro
    the night covers the bar and the intro draws the chain to the top. */
export const NAV_BAR_HEIGHT = 64;

/** The gap between the lantern's base point and the i's stem, in em: about
    the gap between a dot and its stem. */
export const DOT_GAP = 0.07;

export interface LockupParts {
   /** First line, split around the i that loses its dot. */
   before: string;
   i: string;
   after: string;
   /** Second line. */
   last: string;
}

/** "Tristan Morton" → "Tr" + "ı" + "stan" / "Morton". The first lowercase i
    of the first line becomes a dotless ı, whose dot is the lantern. A first
    line without an i keeps its letters and gets no lantern (i is empty). */
export const splitName = (name: string): LockupParts => {
   const words = name.trim().split(/\s+/);
   const first = words[0] ?? "";
   const last = words.slice(1).join(" ");
   const at = first.indexOf("i");
   if (at < 0) return { before: first, i: "", after: "", last };
   return {
      before: first.slice(0, at),
      i: "ı",
      after: first.slice(at + 1),
      last,
   };
};

export interface LanternPlacement {
   /** The canvas's box relative to the lockup, in CSS px (whole device px). */
   left: number;
   top: number;
   width: number;
   height: number;
   /** Art rows of chain above the lantern. */
   chainRows: number;
   /** The glass centre relative to the lockup, in CSS px. */
   glassX: number;
   glassY: number;
}

const snap = (v: number, dpr: number) => Math.round(v * dpr) / dpr;

/**
 * Where the lantern hangs. All inputs are CSS px relative to the lockup's
 * box. `stemX` is the i's stem centre, `stemTop` its top, `ceiling` the top
 * of the hero (where the chain is fixed). `originX`/`originY` are the
 * lockup's own viewport offsets, so the canvas lands on whole device pixels.
 */
export const placeLantern = (
   stemX: number,
   stemTop: number,
   ceiling: number,
   fontSize: number,
   dpr: number,
   originX = 0,
   originY = 0,
): LanternPlacement => {
   const art = LOCKUP_ART;
   const cols = LANTERN_MAP[0].length;
   const rows = LANTERN_MAP.length;
   const bottom = stemTop - fontSize * DOT_GAP;
   const lanternTop = bottom - rows * art;
   const chainRows = Math.max(0, Math.floor((lanternTop - ceiling) / art));
   const height = (chainRows + rows) * art;
   const left = snap(originX + stemX - (LANTERN_OX + 0.5) * art, dpr) - originX;
   const top = snap(originY + bottom - height, dpr) - originY;
   return {
      left,
      top,
      width: cols * art,
      height,
      chainRows,
      glassX: left + (LANTERN_OX + 0.5) * art,
      glassY: top + (chainRows + LANTERN_OY + 0.5) * art,
   };
};
