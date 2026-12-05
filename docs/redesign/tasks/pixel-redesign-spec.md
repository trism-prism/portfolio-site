# The pixel world: design direction (experiment)

Written 2026-11-30 on `feat/pixel-redesign`, for comparison with `feat/redesign`. It doesn't change `STYLE-SPEC.md`: this file says what this branch replaces in it, and why. Where it says nothing, STYLE-SPEC holds as it is (identity, structure S-1 to S-7, Facet F-1 to F-8, pixel art P-1 to P-6, motion M-1 to M-5, scenes N-1 to N-6, copy T-3 and T-4, workflow).

## The idea in one line

Everything on the page is drawn the way the mascot, the lantern, the intro and the cloister are drawn: whole pixels on one grid, flat colour steps, the 4 × 4 ordered dither instead of gradients or translucency, light from above, and motion a frame at a time.

## The grid (extends P-1)

| Rule | Value | Why |
| --- | --- | --- |
| G-1 | One chrome art pixel is `--px`: 1 CSS px at 100 %, 200 % and 300 %, snapped to whole device pixels on scaled screens (0.8 px at 125 %, 1.33 px at 150 %; `utils/pixelGrid.ts`). | The cloister is drawn at `ART = 1` (P-2); the chrome shares its grid, and nothing smears across two device pixels on a scaled laptop screen. |
| G-2 | Stone edges are 2 art px, plate corners a stair of two 2-pixel steps (`--lh-step`, `--lh-edge`, `--lh-stair`). | The old corner was a smooth 45° chamfer: a vector cut. A stair is how the cloister's arches and the lantern's frame turn a corner. |
| G-3 | Icons are 16 × 16 bitmaps, drawn at 16 or 32 art px, never between. | A fractional scale would make uneven pixels. |
| G-4 | Pixelify Sans titles sit at 40, 30 and 20 px with no tracking. | Its glyphs are drawn on a 0.1 em grid, so at those sizes each of its pixels is 4, 3 or 2 CSS px; tracking pushes them off the grid. |

## What replaced what

### The plate (replaces D-27's plate)

- **Corners:** a one-pixel stair cut into the 2-pixel stone edge (was a smooth 45° chamfer).
- **Face:** lit along its top in `panel-hi` and shaded along its base in `bg`: the light comes from above, as the lantern hangs above everything (P-4). Hover swaps the light and shade one step brighter; a press sinks the plate 2 px and loses the light.
- **States snap on the frame:** no colour cross-fades anywhere in the layer (M-1).
- **Focus** still lights the edge in bone (D-27); the prism plate draws a 2-pixel frame inside itself, ink for the keyboard, white under the pointer.

### The prism plate (replaces D-28's PrismField; D1 B)

- **Only See projects carries it** (Tristan's pick D1 B). Every other highlighted action (Details, the project window's links, Send Message, Send another, search reset, News and Badges show all, the CV download, hold-to-copy, the slider's knob) is the stone plate edged in violet.
- **The face:** flat diagonal bands of the five glass colours (lilac, cyan, white, violet, peach), meeting only through the 4 × 4 Bayer dither; a white top row and a violet base row; four-point glints that open and close a pixel at a time. It steps at 8 fps. Every colour keeps the ink label at 5:1 or better (tested), and every cell is one of the five colours (tested).
- **Replaced:** the domain-warped smooth noise field at 20 fps, its blended colours, its soft threads, `filter: brightness` on hover.
- **Why:** Tristan asked for "flat colour steps in the spark's glass colours, the 4 × 4 ordered dither, no smooth swirl"; Gemini read the old field as "tie-dye" with no visible hover.

### Type (replaces D-18's roles)

| Role | Was | Now | Why |
| --- | --- | --- | --- |
| Name lockup, TM mark | Young Serif | Young Serif | The intro draws the name in it (D5 A: the intro stays). It is a logotype, not interface type. |
| Section, card and window titles; buttons, nav, links, chips | Young Serif / Atkinson 650 | Pixelify Sans 400 / 500 | A pixel face that stays legible from 13 px controls to 40 px titles. |
| Reading text | Atkinson Hyperlegible Next | Atkinson Hyperlegible Next | Body text must stay comfortably readable; no pixel face reads as well over paragraphs. |
| Data (dates, counts, labels, chips) | JetBrains Mono | DotGothic16 | A pixel face with tabular figures, crisp at 16 px. |
| Labels drawn in covers and scenes | Geist Mono 8 px 700 | Tiny5 8 px | Built for 8 px, crisp there, and no wider than the old label, so no cover layout moves. |

### Icons (replaces the Lucide line icons and the brand marks)

- Every glyph the site used (100 Lucide, 85 brand marks) is a 16 × 16 bitmap rasterised from the same glyph (`tools/pixel/icons.mjs`, 8 × supersampled, coverage threshold per glyph; four hand fixes in `tools/pixel/fixes.json`: Python, Bash, GitHub Actions, SQLite). The call sites keep their names (`src/components/ui/pixel/icons.ts`).
- **Brand colours (D-31):** each mark takes the glass colour nearest its hue (`utils/glassTone.ts`): reds to yellows peach, greens to blues cyan, violets violet, pinks lilac, greys bone. React still reads cool and Java warm, but the row is one palette. The registry keeps the real brand colours as its source.
- The contact cards' marks are one treatment, pixel glyphs in stone (B11: three icon styles).

### Colour (extends C-1, C-2; one palette family)

- The heatmap's GitHub greens (round 10) are replaced by the lantern's cyan on stone at four dither densities (a quarter, half, three quarters, solid). The levels still read as density.
- The language bar's GitHub colours (round 48) are replaced by the glass colours in turn: no two neighbours share a hue (Gemini's two blues and two purples).
- The covers' category tints (C-5) and status colours (K-2) stay: they carry meaning.

### Ground and light

- The page lattice is square 2-pixel stone studs on a 24-pixel grid, with no fade mask (was soft round dots under a radial mask).
- The hero's lamplight pool is painted in art pixels (`lampPool.ts`): one- and two-pixel dots on a 4-pixel lattice, each lit or dark by the ordered dither against the light's falloff, in flat cyan, violet and peach bands with dithered seams. Drawn once per layout, never animated.
- The footer stands on the page's own ground; the cloister meets it through dithered edges in the night's ink (was a soft gradient mask). The seam where the lattice stopped (B11) is gone.
- Scrims are the night's ink laid in the ordered dither (most cells solid), not a translucent wash.
- The search pointer is a 5 × 9 pixel arrow; the chosen entry's has the glass colours in columns and is still (was a drifting gradient). The hold-to-copy ring is a square pixel frame filled two pixels at a time; the send spinner turns a quarter at a time.

### Covers, engagement scenes, Focus Areas (replaces K-4, K-6 to K-8, K-13's look; K-17 to K-24 untouched)

K-4 said covers are vector, never pixel art; the brief asks for the opposite, restyle only. Every cover keeps its contents, labels, structure, story and timing.

- **Ground:** one flat night (was a 160° gradient). **Tint light:** two flat steps round the focus (was a soft radial wash). **Textures:** crisp one-pixel studs and rules (were soft dots and hairline gradients).
- **Shapes:** panels take a one-step pixel notch for their rounded corner; bars and packets are square; wires end square; every shape draws aliased on the device grid (`shape-rendering: crispEdges`, stage-wide rules in `index.css` cover the scenes' own raw shapes too).
- **Labels:** Tiny5 at 8 px.
- **Motion:** the shared scene clock steps at 12 fps on every screen (was 60 Hz on fast screens, the display's rate elsewhere), so the art moves a frame at a time (M-1) and costs less.
- **The cover's bottom fade and the Focus Areas light** are dithered bands and hard rings.
- **Not done, on purpose:** the stage is not redrawn on a coarse art grid (2 units a pixel). The scenes are about 30 animated SVG and HTML compositions driven by Motion; drawing them on a coarse grid would mean a new renderer, and every cover's measured story (K-20 to K-24) would have to be re-checked. They are pixel art on the device's own grid instead.

### Motion (extends M-1)

- `EASING` (every chrome motion: windows, menus, toasts, reveals, the nav) is a four-step ease; the smooth curves survive as `BEZIER` for the intro's melt into the hero only (D5 A).
- Windows open and close in four steps with no scale (a scaled plate smears its pixels); a phone sheet dragged by a finger still follows the finger.
- The hero's stack tiles are opaque, drift without turning in whole-pixel steps, and their parallax lands on whole pixels.
- Reduced (M-3) is unchanged: one composed still.

## Kept, with reasons

| Thing | Why it stays |
| --- | --- |
| The CV's white paper (web sheet and PDF pages) | It is the document itself, what a recruiter downloads and prints (C7, round 20); restyling it would misrepresent the PDF. It sits in a pixel window. |
| Atkinson body text | Legibility of paragraphs (the brief's own condition). |
| Young Serif name and mark | The intro (D5 A) and the brand (D-33). |
| The covers' tints and status colours | Category and status are meaning (C-5, K-21). |
| The scroll progress bar's smooth growth | It follows the scroll position continuously; stepping it would lag the page. |
| Text anti-aliasing | Every face is drawn by the browser's text renderer; at their grid sizes the pixel faces render crisp, elsewhere slightly soft. |

## Checks

- `lantern-layer.test.ts`: the step token is on the grid; exactly one prism plate on the site, in the hero, with its field.
- `prism-field.test.ts`: every cell of the face is a glass colour; deterministic; 5:1 everywhere over time; it moves in steps.
- `colour-lint.test.ts`: the exceptions list lost the heatmap greens and the contact brand colours.
- Rule 1 (no content changes): `git diff feat/redesign --stat -- data public` is empty.
