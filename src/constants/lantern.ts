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
   // Derived along the panel's hue, 219 (answer 8).
   abyss: "#080b12",
   inset: "#0c111b",
   ink: "#b7c0d4",
   // The light (D-28): the spark's glass colours.
   cyan: "#04c6f3",
   violet: "#ac67f4",
   lilac: "#d1befb",
   peach: "#fcb28e",
   white: "#f1f8fb",
   // The prism edge and the teleport's motes (answers 8.1 and 11).
   rim: "#c4a1ff",
   rose: "#f4b6c2",
   // Stats (answers 8.2 and 8.3).
   heat0: "#182132",
   heat1: "#0e3b50",
   heat2: "#0b627e",
   heat3: "#0792b8",
   lang1: "#4da3ff",
   lang2: "#b388ff",
   lang4: "#f06e8b",
   lang5: "#e8a84c",
   lang6: "#7bc88f",
} as const;

/** The layer's accent where a component takes an accentColor (the
    Experience, Education and project details): the light's lilac, not the
    category (C-2). A token, so it follows styles/lantern.css. */
export const LAYER_ACCENT = "var(--lh-lilac)";
