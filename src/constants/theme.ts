// Centralized design tokens -- single source of truth for visual consistency.
// CSS custom properties in index.css handle Tailwind classes; these are for
// inline `style={{}}` usage and animation variants in React components.

// ===== Colors =====
// Upstream's palette, still drawn by the project covers and scene art (their
// drawing is kept, D-29). The chrome takes the Lantern tokens instead
// (constants/lantern.ts, styles/lantern.css).
export const BLUE = "#2563eb";
export const BLUE_LIGHT = "#60a5fa";
export const GREEN = "#22c55e";
export const AMBER = "#f59e0b";

export const TEXT_PRIMARY = "#f4f6f7";
export const TEXT_SECONDARY = "#9ca9b0";
// Clears WCAG 1.4.3 (4.5:1) for small informational text on the near-black bg.
export const TEXT_MUTED = "#8a97a0";

// Surface -- mirrors --color-bg-primary in index.css.
export const BG_PRIMARY = "#0b1012";

// ===== Fonts =====
export const MONO_FONT = "Geist Mono Variable, ui-monospace, monospace";

// ===== Layout =====
// One reading column for every section (answer 4: 1040, so the 1280 screen
// keeps 120 px flanks for the cloister's pilasters). --page-max in lantern.css.
export const MAX_WIDTH = 1040;
export const MAX_WIDTH_NARROW = 960;
export const MAX_WIDTH_WIDE = 1040; // Stats, on the page's width
export const MAX_WIDTH_FORM = 1040; // Contact, on the page's width

// ===== Responsive Breakpoints =====
// Align with Tailwind defaults -- single source of truth for media queries.
const BREAKPOINTS = {
   sm: 640,
   md: 768,
   lg: 1024,
   flanks: 1344,
} as const;

export const MEDIA_QUERIES = {
   mobile: `(max-width: ${BREAKPOINTS.md - 1}px)`,
   tablet: `(max-width: ${BREAKPOINTS.lg - 1}px)`,
   /** Wide enough that the gutter beside the 1152px section column clears a
    *  44px corner control (BackToTop); narrower, it covered copy (A6,
    *  prelaunch review). */
   flanks: `(min-width: ${BREAKPOINTS.flanks}px)`,
   /** The primary pointer can hover: the gate for pointer-driven decoration. */
   hover: "(hover: hover)",
   /** Touch-first primary pointer: the gate for 44px hit areas. */
   coarse: "(pointer: coarse)",
} as const;

// ===== Animation Tokens =====
// Shared across Framer Motion variants and CSS transitions.
export const EASING = {
   standard: [0.4, 0, 0.2, 1] as const,
   cinematic: [0.16, 1, 0.3, 1] as const,
   brisk: [0.25, 0.1, 0.25, 1] as const,
} as const;

export const DURATION = {
   quick: 0.25, // hover, tooltip
   default: 0.4, // card reveals, transitions
   slow: 0.7, // section / hero entrance
} as const;

// ===== Shared inline style objects =====

/** Transparent box centred on a small link (which must be position:
 *  relative), so its tap target is at least 44 x 44 px with no visual change.
 *  Render it only under MEDIA_QUERIES.coarse. */
export const TOUCH_HIT_AREA: React.CSSProperties = {
   position: "absolute",
   top: "50%",
   left: "50%",
   width: "max(100%, 44px)",
   height: "max(100%, 44px)",
   transform: "translate(-50%, -50%)",
};
