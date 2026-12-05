# The pixel world: report

Experiment on `feat/pixel-redesign` (cut from `feat/redesign` at `5b41065`), 2026-11-30. Not pushed, merged or deployed. The direction, rule by rule, is in [pixel-redesign-spec.md](pixel-redesign-spec.md). The captures are in `C:\Studio\_inbox\pixel-redesign\captures\` (index: `INDEX.md` there), named like the review's pack in `C:\Studio\_inbox\design-review\captures\` so the two sets sit side by side.

## Commits

| Commit | What |
| --- | --- |
| `4b46fd6` | Foundation: pixel icons, the stair-cut plate, the redrawn prism (D1 B), the pixel faces, `--px` |
| `6fab495` | Controls in Pixelify, glyph colours, heatmap, ground, footer edge, search pointer |
| `0601bbd` | Covers, engagement scenes and Focus Areas art, restyled; the 12 fps scene clock |
| `f0158d7` | Windows, menus and motion in steps; contact glyphs; phone fixes |
| `076f474` | The title scale, the stack tiles' drift, the pool's weight |
| `e57e942` | An unused import; formatting |
| `301c38a` | Hero actions on their own rows at 320 px |

(The report itself and the spec are in `docs/`, which the repo keeps local.)

## What changed, and why (the main decisions)

1. **One grid, the cloister's.** The chrome's art pixel is 1 CSS px snapped to whole device pixels (`--px`), the footer scene's `ART = 1`. *Why:* the brief's finish line is one grid per layer; this one already holds the scene everything else should match.
2. **The plate keeps its shape and gains a light.** Corners are a one-pixel stair (was a smooth 45° chamfer); the face is lit along its top and shaded along its base; a press sinks it 2 px. *Why:* the chamfer was the plate's one vector edge, and light from above (the lantern) is P-4.
3. **States snap on the frame.** No colour cross-fades; windows, menus, toasts and reveals move in four steps; no scaling of anything drawn in pixels. *Why:* M-1 for the whole page; a scaled plate smears its pixels.
4. **The prism plate, redrawn and alone.** Flat bands of the five glass colours, Bayer-dithered seams, a lit top row and violet base, pixel glints, 8 fps, on See projects only (D1 B). *Why:* Tristan's description of the redraw, word for word; Gemini's "tie-dye"; D1 B.
5. **Pixel faces where words are short, Atkinson where they are read.** Pixelify Sans for titles and controls, DotGothic16 for data, Tiny5 for labels drawn in the art; Atkinson stays for paragraphs; Young Serif stays for the name and the mark. *Why:* the brief's legibility condition, and D5 A keeps the intro's lockup.
6. **Every icon a bitmap from the same glyph.** 185 glyphs rasterised to 16 × 16 (four hand fixes), named as before. *Why:* Lucide's 2 px line icons and the brand marks were the most visible vector pieces; rasterising the real glyph keeps every meaning without redrawing a vocabulary.
7. **One palette family.** Brand marks take the nearest glass colour; the heatmap is the lantern's cyan at four dither densities; the language bar takes the glass colours in turn; the contact marks are stone. *Why:* the brief's palette rule, and Gemini's two clashes (brand colours, GitHub green).
8. **Dither instead of every soft edge.** The scrim, the footer scene's edges, the cover's bottom fade, the hero's pool, the Focus Areas light. *Why:* P-3; and the footer seam (B11) goes with it.
9. **The art, restyled, not redrawn.** Covers, engagement scenes and Focus Areas keep every panel, label and beat; they take a flat ground, stepped light, crisp textures, notched panels, square packets, aliased shapes, Tiny5 labels and a 12 fps clock. *Why:* the brief's "restyle only"; K-17 to K-24 (the measured stories) stay valid.

## Rule 1: no content changes

- `git diff feat/redesign --stat -- data public`: empty.
- Every changed line in `src/**/*.ts(x)` that carries an `aria-label`, `alt`, `title`, `placeholder` or a text node was checked: none changed wording (the only matches are a deleted code comment and a colour line). The icon swap keeps each glyph's meaning; `ContactIcons.tsx` (three hand-copied SVG marks, no text) was replaced by the pixel marks.

## Rule 2: nothing lost

Every section, the intro, the mascot's travel, search (Ctrl/Cmd+K), the CV viewer (Web and PDF), the contact form (captured sent and failed with the EmailJS request answered locally: nothing sent), filters, details windows, Reduced and phones were captured and work. Deleted as dead: the heatmap's green rules, the footer accent's gradient text, `ContactIcons.tsx`, the scene clock's refresh-rate sampling, nine prism fields.

## Rule 5: the review's fixes and picks

Kept: nothing fixed in a corner over content; the scrolled nav opaque; icons never shrink (A2: the pixel icon is `flex-shrink: 0` and fixed-size); controls keep their width (A5); the project window's overview above the fold; Focus Areas stacking from 1024; the CV toolbar sticky; Reduced complete at once; no page-wide flank tiles (D2 C); lining figures in stats (D7 B); the intro as it is (D5 A). Built: D1 B (only See projects carries the prism) and the prism redraw. Fixed on the way: the phone project chips on one row at 400 (B9; at 320 they still wrap 3 + 1), one icon style in Contact (B11), the seam above the footer scene (B11). Found and fixed in the breakpoint pass: at 320 px Pixelify's wider labels cut "Read resume" in its half-width cell, so there both hero actions take their own row.

## Checks

- `pwsh -NoProfile -File scripts/check.ps1 -Tier full`: see "Final check" below.
- `tools/review/sideways.cjs` at 320, 375, 400, 768, 1024 and 1280: no sideways scroller, no page scroll, nothing cut (with the search open too).
- Breakpoint captures at 320, 375, 400, 768, 1024, 1280 and 1920 looked at (W-2).

## PixelLab

**No generations.** Everything new here is UI pixel art (plates, icons, the prism face, dither ramps, the pool, the pointer), which the brief allows to be drawn in code (P-1 to P-6, deterministic). The character, the lantern and the scenes needed no new drawing: they are the reference. Spending credits on a generated texture or frame would have added art nobody asked for (rule 6).

## What I was unsure of

- **The covers are pixel art on the device grid, not on a coarse art grid.** At 2× density their pixels are finer than the mascot's. Drawing them at 2 stage units a pixel would need a new renderer for ~30 Motion-driven scenes and a re-check of every measured story; I judged that outside "restyle only". It is the biggest open question if Tristan wants more.
- **Pixel faces off their grid.** Controls (13 to 15 px) and data (12 to 13 px) sit between Pixelify's and DotGothic16's crisp sizes; they render slightly soft. Moving them to 16 px would widen chips and the nav.
- **Reversals of older picks:** the heatmap's greens (round 10) and GitHub's language colours (round 48) are gone for the palette rule; brand colours (D-31) became glass tones. All three are one-line changes to undo.
- **The CV stays white paper** (C7): it is the document. It may still read as the one bright thing in the world.
- **The tint's light on covers** reads as two faint rings; on some covers it might be better gone.
- **Stepped chrome motion** includes the nav label's colour change, which now passes through intermediate colours in four steps.

## Final check

`pwsh -NoProfile -File scripts/check.ps1 -Tier full` at `301c38a`: **check (full): OK**. Formatting, lint, types, data validation (14 projects), 27 test files / 180 tests passed, dependency audit, build. (The first full run, before `e57e942`, failed on formatting and one unused import; both fixed. In one earlier parallel run `smoke.test.tsx` timed out under load and passed alone, the known flake W-3 describes; it passed in both full runs.)

## Waiting on Tristan

Nothing blocking. The decision is the comparison itself: merge, take parts (each commit is themed), or drop. The open questions are under "What I was unsure of".
