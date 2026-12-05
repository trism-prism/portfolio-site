# Gemini's "Nocturnal Atelier" spec, built: report

`feat/gemini-spec`, cut from `feat/redesign` at `5b41065`, 2026-11-30 to 12-01. Not pushed, merged or deployed. Brief: [gemini-spec.md](gemini-spec.md). Captures: `C:\Studio\_inbox\gemini-spec\captures\` (`INDEX.md`, named like the design-review pack). 

## Commits

| Commit | What (spec reference) |
| --- | --- |
| `a78890b`, `0e4aa70` | Cherry-picked from unified-direction: idle-time section mounts; the footer's colour parsing |
| `e4d4863` | Foundations: tokens (answer 8), chamfer scale and plate primitive, corner ticks, one focus ring (2.3), type and layout vars, 1040 column (answer 4); intro, stack tiles, hold/slide controls and prism fields deleted; footer copy button and utility bar |
| `b59bef3` | One window shell, symmetric 150/120 and 200/160 ms (5.2); header, progress rail, hamburger morph, drawer (5.4); fields, toasts (5.5) |
| `7721f09`, `acf04de` | Search (0, 5.3, answer 10) |
| `b97404b` | Ledges on every heading, ten hosts, the teleport (3.2, answers 1, 2, 3, 7, 11); Skills bento |
| `92d21d8` | About, Projects grid, Stats, Contact, Education/Experience splits (6) |
| `ee32a9f` | The world: zones, strips, flanks, weather, scrim, footer join (3.1, answers 4-6) |
| `8084d0e` | Diagrams (4, answer 9) |
| `6bb2f80` | Hero fold and phone actions; single-entry rail stub |
| `e7e3004` | Sprites repacked losslessly: 292 to 130 KB |
| `c1fa47f` | `cross-spawn` override for a critical advisory new this week (fails on `feat/redesign` too) |
| `85f697c` | World placed by transform (no CLS); card backdrop blur dropped (performance) |
| `30c7431` | CV zoom readout on phones |
| `b1ee6b9` | The world on production (data: URLs: the CSP blocks blob:), Reduced hover on the hero, Scroll at 720 |
| `339d378` | Reduced: each project cover held on its clearest frame (4.4) |

## How the main pieces work

- **Chamfer and focus.** A plate draws its face (`::before`) and 1 px edge (`::after`, an even-odd ring) so the host stays unclipped. The one focus ring is a generated 9-slice SVG `border-image` with a 5 px outset, one per cut (xs/sm/md/lg), set by `:focus-visible` globally. All old outline focus rules are gone; `lantern-layer.test.ts` checks it.
- **Companion.** `components/mascot/travel.ts` (pure) and `utils/mascotState.ts`: ten hosts, 250 ms settle, visibility = max(section share, screen share) ≥ 40 %, 500 ms cooldown, a dissolve cancelled when scrolling resumes, 180 / 40 / 180 ms teleport in cyan, lavender and rose motes. Reduced: same rules, instant swaps, rest frame still, hover swaps in the gesture's peak. Exactly one instance (the hero starts nowhere and gathers onto the T as its entrance).
- **World.** `components/world/`: painters cut from the footer's own palette and noise (`stone.ts`, moved out of `paint.ts`, footer picture unchanged). L1 at 0.12x, L2 at 0.25x, by transform from one passive scroll handler writing `--sy` on the world element only. Rain over Zone 1, motes in Zone 2, 30 fps, ≤ 24 particles, off in Reduced and hidden tabs.

## Ambiguities and choices

1. **80 x 80 cells (answer 7)** contradict its own reason ("matching the existing perched sprites ~64-76 px", which are really 105-117 px) and the brief's "extend Projects and Contact, don't redo them". A 2/3-size character would need a new master (F-5) and could not be on-model. Kept the master's scale at strict 1x (the hero dropped from 1.5x to 1x); headroom measured instead: after an anchor jump every host clears the header by ≥ 20 px (400) and ≥ 53 px (1280).
2. **Spec hexes vs real tokens.** Kept every real token; added answer 8's derived tones (abyss, inset, body ink), its prism edge colours (`#c4a1ff`, `#f4b6c2`, also the teleport motes), heatmap steps and six language swatches. Secondary edge and inline links use the existing lilac; errors the existing peach; success the cyan.
3. **Fonts.** Young Serif has one weight, so the spec's 700/600 headings stay 400; sizes, leading and tracking are the spec's.
4. **CV web tab parchment (6.09)** would be a fifth colour shift; answer 8 says four only. Paper stays white.
5. **Card backdrop blur (answer 4)** dropped: invisible at 93 %, cost ~80 long frames per first scroll (below).
6. **Reduced keyframes for diagrams (4.4):** each of the 14 project covers names its still in `coverRegistry.ts`, picked by eye from lab sheets at twelve points of the loop: 0.86 (the whole story, held) for ten; GengaRate 0.64 (the rotation through the hub), docs-qa 0.43 (the cited answer, not the later "Not found"), syncboard 0.72 (the shape in both tabs, B's cursor in A, the snapshot), Lucid Blocks 0.82 (the lease in the guest's slot). In Reduced the cover's loops run as in Full and are held there, then released, so nothing ticks (`HeldScene`, `useFreezeAnimations(ref, still)`). One catch on the way: Motion 14 runs transforms as Web Animations segments, and a held one leaves a short one-shot animation carrying the held value, which the old rewind-to-0 put back at its first keyframe; held covers leave those alone. The Experience and Focus Areas scenes were not changed: they still hold at t = 0. The same `still` field would extend to them if wanted.
7. **No-orphan rule (Projects):** six-column desk grid; the last row is never one card: remainder 2 → two halves; remainder 1 → the last four as 2 x 2 (Featured = spotlight + 2 x 2, Community = two halves); a lone card keeps a third, centred.
8. **Vault cap on the first screen:** at 0.12x the strip would show behind the hero; the first screen is held to Zone 1.
9. **Phone inputs** stay 16 px (iOS zooms below that); desks 15 px.
10. **Rule upgrade side effect (answer 11):** a short section wholly in view counts 100 %, so on very tall windows it can win over the section filling more of the screen.

## Added interface strings (`data/ui.json`)

`footer.copy_email` "Copy {email}", `footer.back_to_top` "Back to top ↑", `motion.chip` "Motion: {mode}", `palette.clear` "Clear search", `palette.section_tag` "Section {number}", `palette.chips` All / Sections / Projects / Actions, `palette.groups.actions` "Actions & Settings". Removed with their features: `footer.hold_copy`, `copy_failed`, `slide`, `slide_label`, `slide_sent`, `motion.button`, `palette.close_key`, `keys.lists`, `groups.shortcuts/settings/feeds`. No content string changed; the mail link's name reuses the contact option's own "Email"; search rows are named by their existing labels (the tag is aria-hidden).

## Art

PixelLab, 140 generations of the 600 allowed (balance was 1,642): six base poses (60), six hover peaks (60), ten rise/return runs (20). Picks: About #2, Experience #1, Education #3, Skills #0, Focus #1, Stats #1. Rejects: About's peak came back mirrored (its nod is scripted from the pose's own pixels instead); Experience's return and Focus's middle frames grew the "tall hood" drift (Experience returns by the rise reversed; Focus skips those frames); Stats' return run did not come back (rise reversed). Built by `tools/facet/gs_build.py` (git-ignored, also in the main checkout): palette lock, leg alignment, largest piece; breath and props (lantern, books, shard, runes, slate glint) drawn in code. The footer's mug salute already existed and is unchanged. Architecture (ledges, zones, strips, pilasters, sconces) is code from the cloister's palette: no generations.

## Timing proof

`cover-trips.cjs`, all 14 covers, before (`5b41065`) and after the diagram restyle, and again after the Reduced stills (`339d378`): **identical line for line** (e.g. `minivmm 7 5 500ms 84u 355u/s 1115u/s 0.07`). `sceneClock.ts` and every loop untouched. The motion fingerprint was not rebuilt.

## Performance (production builds, 1280 x 800, cold load, then 120 wheel steps; `perf.cjs` in the session scratchpad)

| | load TBT | scroll TBT | frames > 50 ms | frames > 100 ms | CLS after load |
| --- | --- | --- | --- | --- | --- |
| redesign, 1x (2 runs) | 91-139 ms | 425-516 ms | 16-24 | 2-3 | 0 |
| this branch with card blur, 1x | 164-239 | 183-290 | 102-120 | 4-5 | 0.0001 |
| this branch final, 1x (2 runs) | 154-194 | 266-351 | 27-29 | 1 | 0.0001-0.0003 |
| redesign, 4x (6 runs) | 1.7-2.6 s | 12.0-26.6 s | | 57-145 | 0.995 |
| this branch, 4x (6 runs, before final fix) | 1.2-2.0 s | 12.2-18.6 s | | 83-124 | 0.0001-0.995 |

At 4x CPU both branches intermittently log ~1.0 CLS during the scroll (sections mounting under heavy throttle); at 1x neither does. Noise is large between runs; the 1x blur result is the firm one.

## Checks

A finding late in the build: the world's layers were `blob:` URLs, which the production CSP (`img-src 'self' data:`) blocks, so the production build showed no world until `b1ee6b9` switched them to `data:` URLs. The dev server has no CSP, which is why it went unseen. Every capture in the pack was re-taken after the fix.

- `pwsh -NoProfile -File scripts/check.ps1 -Tier full`: **check (full): OK** (format, lint, types, data, 26 files / 164 tests, audit, build), after the `cross-spawn` override; before it, FAILED at the audit only.
- `sideways.cjs` on the build at 320, 360, 375, 400, 768, 1024, 1280, 1920: page 0, scrollers 0, cut 0, search 0, errors 0 at every width. (The script waited on the intro's clock; it now waits for load: local, git-ignored edit.)
- `probes.cjs` on the build: name 0, Reduced running 0, off-screen loops 0, long tasks 0: **probes: OK**.
- After `339d378` (Reduced stills): check full OK (26 files / 164 tests), sideways 0 at all eight widths, probes OK, cover-trips identical; in the lab every held cover changed 0 px over 1.2 s.

## §8 matrix (1280 and 400 measured; others from the sweep and captures)

| Gate | Result |
| --- | --- |
| Zero occlusion (no fixed control over the column) | Pass: motion and Back to top moved to the footer; the floating Back to top only from 1536 |
| Zero header bleed | Pass: 94 % bar with 12 px blur (02-skills-*) |
| Zero sprite clipping (≥ 16 px) | Pass: min 20 px (400), 53 px (1280) |
| Zero edge clipping | Pass (sideways sweep) |
| Seamless footer join | Pass (03-footer-*, 15-zones-3) |
| Balanced grids | Pass: Featured 2 x 2, Community halves, Focus stacks, JMU 2 columns, tabs one row at 400 |
| Icon integrity | Pass: Read resume 16 x 16; icons body ink on inset (~10:1) |
| Primary CTA ≥ 10:1 | Pass: abyss on cream ~16:1 |
| Single focus system | Pass (07-focus-ring-nav; one global rule) |
| Distinct hierarchy | Pass: slate disclosures, lavender secondary, lilac+cyan-bar tabs |
| Single-frame confirmation | Pass (12-contact-sent) |
| Numeral alignment | Pass: plain count-up, lining tabular |
| Stats legibility | Pass: cyan steps, six swatches by rank, 11 px captions ≤ 375 |
| Immediate hero usability | Pass at 1280 x 800 and 720 (Scroll and its chevron above the fold) |
| Symmetric modal transitions | Pass (windows keep content through the exit) |
| Above-the-fold modal content | Pass: plates capped 240 / 250 (04-details-*) |
| Pinned resume toolbar; phone PDF one row with % | Pass (12-resume-pdf-tab-400: 100 % on the one row) |
| Mobile search compliance | Pass: top sheet sized to the visual viewport, 44 px close, no esc, no hints |
| Hamburger continuity | Pass by construction (same three bars throughout); no frame strip taken |
| Companion teleport and hover | Pass: a whole teleport strip, an arrival strip, every host's hover |
| Full Reduced pass | Pass: one still companion at every host, hover swaps in the peak frame (the hero too, since `b1ee6b9`); each cover on its clearest frame, the same after a live toggle as on a fresh load (0 px apart), nothing running (08-reduced-covers-1280) |
| Performance budget | Sprites 130 KB, CLS ≈ 0 at 1x; scroll smoothness near redesign's after dropping the blur |

## Open questions and what's left

1. The 80 x 80 decision (choice 1) is the biggest departure; a smaller character is possible only as a new master.
2. Not done: Reduced stills for the Experience and Focus Areas scenes (they hold at t = 0); captures at 768, 1024 and 1920 go beyond full pages and parallax only for the hero, About and Projects.
3. The world's art is first-pass code drawing: worth Tristan's eye at 1280 and 1920 (15-parallax-*).

## Waiting on Tristan

Nothing blocking. The comparison with `feat/redesign`, `feat/pixel-redesign` and `feat/unified-direction` is his call.
