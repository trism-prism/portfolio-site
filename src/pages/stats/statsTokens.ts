import type { CSSProperties } from "react";
import { MONO_FONT } from "@/constants/theme";
import { LANTERN } from "@/constants/lantern";

/** One slice of a SplitBar: `weight` sizes it, `display` is the legend value. */
export interface SplitSegment {
   key: string;
   label: string;
   weight: number;
   display: string;
   color: string;
}

/** Small mono caption shared by the tiles and platform cards: sentence case,
 *  muted, on the Lantern layer (T-1, D-29). */
export const CAPTION_STYLE: CSSProperties = {
   fontFamily: MONO_FONT,
   fontSize: 12,
   fontWeight: 500,
   letterSpacing: 0,
   color: LANTERN.muted,
};

// On the Lantern layer the charts read in the light's lilac (Tristan's pick
// for drawn signals, round 9) at different strengths, as hex alpha on the
// token. Top languages take GitHub's own colours (round 48, like the
// heatmap's greens: a convention people read); these shades are only for a
// language GitHub gives no colour, alternating strong and weak.
const LILAC = LANTERN.lilac;
/* Languages by rank (answer 8.3): six distinct swatches, given in order of
   share. The data is live, so a colour belongs to a place, not a name. */
export const LANGUAGE_RANK = [
   LANTERN.lang1,
   LANTERN.lang2,
   LANTERN.cyan,
   LANTERN.lang4,
   LANTERN.lang5,
   LANTERN.lang6,
];

// Difficulty reads as lilac strength, hard at full strength.
export const DIFFICULTY_SHADES = {
   easy: `${LILAC}59`,
   medium: `${LILAC}a6`,
   hard: LILAC,
};

// The Stats band tile figures: lilac at three strengths, as outlines and as
// strokes, plus a stone track. They are SVG presentation attributes, which
// cannot read var(--lh-*), so the colours are literal.
const ROUND = { strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const FIGURE_TONES = {
   solid: { fill: LILAC },
   half: { fill: `${LILAC}99` },
   faint: { fill: `${LILAC}40` },
   ring: { fill: "none", stroke: LILAC, strokeWidth: 1.2 },
   line: { fill: "none", stroke: LILAC, strokeWidth: 1.6, ...ROUND },
   bold: { fill: "none", stroke: LILAC, strokeWidth: 2.2, ...ROUND },
   dim: { fill: "none", stroke: `${LILAC}73`, strokeWidth: 1.2, ...ROUND },
   track: {
      fill: "none",
      stroke: LANTERN.lineHi,
      strokeWidth: 1.2,
      ...ROUND,
   },
} as const;

export type FigureTone = keyof typeof FIGURE_TONES;
