/* The Lantern Hours chrome colours (D-14, D-27, D-28) as literals, for the
   places Motion animates a colour (it tweens literals, not var() tokens). The
   same values as the --lh-* tokens in styles/lantern.css; lantern-layer.test.ts
   checks the two agree. */
export const LANTERN = {
   bg: "#0d121c",
   panel: "#141b28",
   panelHi: "#1a2333",
   line: "#263045",
   lineHi: "#3a4864",
   text: "#ebe4d6",
   muted: "#8f98aa",
   // The light (D-28): the spark's glass colours.
   cyan: "#04c6f3",
   violet: "#ac67f4",
   lilac: "#d1befb",
   peach: "#fcb28e",
   white: "#f1f8fb",
} as const;
