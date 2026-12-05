# One art direction for the whole site: report

Experiment on `feat/unified-direction` (cut from `feat/redesign` at `5b41065`), 2026-11-30. Not pushed, merged or deployed. Brief: [unified-direction.md](unified-direction.md), including Tristan's update of the same day (prism per Gemini; covers stay vector, not `0601bbd`). Captures: `C:\Studio\_inbox\unified-direction\captures\` (index `INDEX.md`, named like the design-review pack).

## Commits

| Commit | What |
| --- | --- |
| `611aad5` | Primary actions: one solid cream plate, the prism only as an edge glint; stair-cut plate; lavender secondary edge; slate disclosures; the nav chip reads Search |
| `1220fb4` | Sections build in idle time after the intro, as transitions; fewer off-screen pause sweeps |
| `79d2152` | One backdrop for every diagram (covers, Experience scenes, Focus Areas) |
| `a9ddbd4` | Stats in the world's palette (cyan heatmap, jewel-tone languages) |
| `6a301a2` | Contact: stair-cut fields, one clean sent state |
| `14a1d96` | Search: a quiet search window in the details windows' frame; chosen filter chips get a cyan bar |
| `74e2529` | Lanterns down the page; Stats and Contact on the page's width |
| `217c509` | Skills left-aligned; the page dissolves into the cloister; the knights clear the header on phones |
| `b3d7fb2` | Footer scene: parse each colour once (performance, picture byte-identical) |
| `06ec5cd` | Footer controls on the new plates; the 320 px hero |
| `1293544` | Lint: an unused initial assignment |

Nothing from `feat/pixel-redesign` was cherry-picked. Its stair-cut clip path was the model for the plate's corner, rewritten here. Its covers (`0601bbd`), pixel icons, pixel fonts, scene clock and pool changes were not taken.

## What changed, and why

1. **Primary actions: one solid cream plate** (rule A). See projects, Details, Send Message, the CV's Download PDF, hold to copy and the slide knob, plus the other actions that carried the prism (News, Badges, Send another, the project window's primary link, the empty-filter reset). Fill: the headings' parchment cream with the night's ink (14.8:1). *Why cream:* lavender is the cloak's colour and now the secondary edge, and cyan is the lantern's light (note 3 keeps light as it is). Cream is the one lit surface the chrome already has, so it adds no new colour. The prism survives only as a 1 px edge in flat bands of the glass colours on hover and keyboard focus, plus the TM mark. `PrismField`, `prismPaint` and their test are deleted: eleven 20 fps canvases, one on every project card.
2. **One shape: the stair-cut plate** (rule D). Every plate's corner is two 2 px steps (it was a 45° chamfer), and so are the contact fields, the footer's email controls, the portrait frame and the search rows. *Why:* it is the cloister's stone corner on the site's pixel grid, and fields were the last square shapes.
3. **Border hierarchy** (rule D). At rest, a slate edge, including the collapsed disclosures ("2 achievements", "Full details"), which were violet. Secondary actions (Read resume, Contact Me) get a crisp lavender edge, white under the pointer. The chosen filter, in Projects, News and search, is a raised face with a small cyan bar on the slate edge, so it no longer shares the focused field's lilac (B8). Keyboard focus is the bone edge on every plate; on the cream plate it is the glint plus an ink ring.
4. **One backdrop for every diagram** (rule C, note 1). Covers, Experience scenes and Focus Areas art share one ground (the kit's) and one faint dithered dot canvas: single pixels on a 4 px diagonal lattice, the 4 × 4 ordered dither's second level, echoing the lantern's halftone. The kit's four texture names stay and all draw it. The drawing, loops, light and timing are unchanged (proof below). The viewports already shared one grammar: edge to edge in a stair-cut card, parted from the text by a slate rule. They now also share the ground.
5. **Stats in the palette** (rule A). The heatmap is four flat steps of the lantern's cyan on stone. The language bar takes distinct jewel tones by share: cyan, violet, peach, then the category set's moss, amber and window blue. Stats and Contact now use the page's width, so every section starts on the same left edge.
6. **Search** (note 5): see the next section. All windows (project and Experience details, CV viewer, search) share one frame, the same header and the same stone close button. Search enters and leaves at the details windows' pace (0.4 s, the cinematic ease; Radix holds it for the exit).
7. **Lanterns through the page** (note 7). Four small lanterns hang from the right end of the Experience, Skills, Focus Areas and Stats heading rules. Projects and Contact are the mascot's perches. Each uses the footer's lantern art with the hero's prism glass, at the hero lockup's 2 px grid, with a small copy of the hero's halftone pool. They are drawn once and never move, so there is nothing to pause off screen and Reduced shows the same still. They sit behind content, take no pointer, show only from 1024 px (below that the content sits too close under the rule), and fade in after their rule draws.
8. **The page dissolves into the cloister** (rule B). Over the last 320 px of Contact the night covers the fixed dot lattice, and the footer's ground is now the page's night (it was upstream's darker `#0b1012`). The scene rises out of it with no seam.
9. **Knights never touch the header** (rule B). On phones, after a jump, the Projects knight's hood sat against the fixed header. The two perch headings get 16 px more room above, below 768 px.
10. **Contact sent state** (rule D): one left-aligned layout inside the form card (status line, mark, title, thanks, Send another), not a framed window inside it.
11. **Skills** (rule D): category rules start at the left edge and run right, like section headings, with chips from the left.
12. **The About portrait** (rule B): a plain stair-cut stone frame (it was a 28 px octagon porthole).
13. **Small fixes found on the way:** under 360 px each hero action takes its own row ("Read resume" was cut, also on `feat/redesign`). The slide knob dropped upstream's blue edge.

## The search window (note 5)

Mocked as captures (`15-search-option-*`), each at 1280 and 400:

- **A, built.** The details windows' frame. The header is the field plus the windows' close button (desks also show "esc" in it), the lists sit in a row of chips, and the entries run in one column with each description under its name. The chosen entry is a raised row with a 6 px cyan square. Typing shows matches under their list's name. Key hints sit along the bottom on desks.
- **B: two panes.** The lists stand in a column left of the entries. It is close to the old layout and to Tristan's "lists beside" complaint, and it squeezes descriptions on phones.
- **C: a top command bar.** Plain-text tabs, with a description only on the chosen row. It is the most compact, but it hides most descriptions and reads closer to a command line, which the note rules out.

**Why A:** people come to search to jump somewhere: a section, a download, a setting or a project. A shows every destination with its description, so nobody has to arrow through entries to learn where each one goes, and there is no empty preview box. The chips are the site's own filter control, so search speaks the page's language. The marker is small (6 px) and the frame is the same as every other window. Content and keys are unchanged: the same lists, entries, descriptions, key hints, ↑/↓ choose, ←/→ lists while browsing, Enter, Esc. The two-column long-list layout is gone, so ←/→ always switch lists. Each entry is named by its name and described by its description (`aria-labelledby` / `aria-describedby`). On touch screens it stays at the top of the screen, because the on-screen keyboard covers a bottom sheet (S-4's earlier reason).

## Content check (rule 9)

- `git diff feat/redesign --stat -- data public`: `data/ui.json | 2 +-`, the one change being `nav.palette_key` "Ctrl K" → "Search". The key name stays, and the chip renders it in a `span` (it was a `kbd`). The shortcut still works and is still announced (`aria-keyshortcuts`).
- `src`: every added or removed line carrying `aria-label`, `alt`, `title`, `placeholder` or a text node in the `.ts`/`.tsx` diff was checked. One addition: the search close button's `aria-label` reuses the existing copy `palette.keys.close` ("Esc close"); nothing new was written. Every word on the sent state and the search window is still shown: the status line keeps "Your message" and "sent"; search keeps every description, now inline instead of in the box.

## Timing proof (note 1)

`src/utils/sceneClock.ts`, `src/hooks/useSceneClock.ts`, every cover, scene and Focus Areas file: `git diff feat/redesign` touches only `kit/sceneTokens.ts` (the backdrop tile) and `services.css` (the backdrop). Measured on both branches from their own dev servers: this one, and a temporary detached worktree of `5b41065`.

- **`cover-trips.cjs`, all 14 covers** (K-24: packets, trips, median trip ms, length, speed, peak, holds): output **identical** line for line. For example, `minivmm 7 5 500ms 84u 355u/s 1115u/s 0.07`, `tripwire 5 3 800ms 95u 119u/s 392u/s 0.10`; Kiln and Crumble Rumble have no dot packets on either branch.
- **Motion fingerprint** (a new scratch probe): each cover and Focus Areas scene stepped through one loop at 30 fps on the lab clock. Every frame hashes every element's box, transform, dash offset and SVG geometry, plus opacity for the covers. For the Focus Areas art, one entrance fade isn't on the lab clock (it differs run to run on the same branch), so opacity is left out there. **All 17 hashes identical** across branches. Loop lengths: covers 6000 ms; Focus Areas 8000, 9000 and 9000 ms.
- **`clip.cjs`**: two loops of Minivmm and Kiln at 30 fps on both branches, in the pack (`11-cover-*`). The frames differ only by the backdrop.
- **Experience scenes:** no diff at all in `src/pages/experience/scenes`. They take the backdrop through the shared tokens, and the lab can't hold them.

## Smoothness (note 6)

**Method.** Production builds served locally. Chromium with CPU throttling, a cold load (cache off), then a first scroll starting one second after the intro clears: 120 wheel steps of 100 px, 40 ms apart. Long tasks and requestAnimationFrame gaps were recorded, and a CPU profile was attributed per long task (scratch scripts `perf.cjs`, `longattr.cjs`, `trace.cjs`).

**What I found** (per-task attribution on unminified builds, 4× CPU):

- **The footer scene** was the biggest single cost on every branch. Its static set paint parsed a hex string for every pixel of the stage, and its rain built and parsed a colour string for every drop pixel on every frame. Those produced single tasks of **3.3–3.5 s** during the first scroll. After caching (`b3d7fb2`), the set paint is one task of **~1.4 s**. Its remaining cost is the per-pixel stone noise, which is the picture itself. The rain no longer shows among the long tasks. The canvases are byte-identical to `feat/redesign` (hashed in Reduced).
- **Sections built mid-scroll:** React built each lazy section as it arrived (the largest JavaScript share of the first scroll). They now build in idle time after the intro and the hero's entrance, one per idle slot, as transitions, so they yield to a scroll in progress (`1220fb4`).
- **Off-screen pause sweeps:** `getAnimations({ subtree: true })` forces a style recalculation of the whole host. It ran four times per visibility change and on every child mutation while off screen (~2.8 s at 4× in one profile). A burst now shares one set of looks.
- **The prism fields:** eleven 20 fps canvases, one on every project card, are gone (rule A).
- What remains, the same on every branch: the covers' Motion loops (their timing is fixed by note 1), the Stats number roll's layout reads, and the footer's set paint.

**Numbers, honestly.** This machine had about 1 GB of memory free all session, and its other load swung widely, so whole-run totals are noisy. The same build varied by 3× between rounds, and Claude Code stopped the last comparison run for low memory.

- 2× CPU, calm machine, 3 runs each, before the footer fix: median first-scroll blocking time 451 ms (`feat/redesign`), 448 ms (pixel), 511 ms (this branch). At that load, no branch differs measurably.
- 4× CPU, calm machine, before the footer fix, three interleaved rounds: scroll blocking 1.36–1.55 s (redesign), 1.08–1.32 s (pixel), 1.16–1.76 s (this branch). The longest task was ~0.75 s on every branch.
- 4× CPU, after the footer fix, under memory pressure (7 of 9 runs completed). Longest single first-scroll task: redesign 3.56 / 1.37 / 2.90 s; pixel 1.34 / 2.29 s; this branch 1.02 / 1.66 s. Frames over 100 ms: redesign 163 / 94 / 214, pixel 104 / 163, this branch 53 / 129.

The firm result is the attribution: the multi-second footer tasks are gone, and the section mounting and pause sweeps are smaller. The whole-run totals point the same way but are within the machine's noise. A rerun on a quiet machine, `perf.cjs` against the three builds, would settle it.

## Checks

- `pwsh -NoProfile -File scripts/check.ps1 -Tier full` at `1293544`: **check (full): OK** (formatting, lint, types, data validation, 26 files / 175 tests, dependency audit, build). An earlier full run at `06ec5cd` failed on one lint error (fixed in `1293544`). In that run the test workers also aborted with exit 134 (out of memory on this machine); the suite passed with two workers, and in the final full run.
- `sideways.cjs` (with 1920 added, waiting on the intro class because a production build has no dev hooks): nothing scrolls sideways, the page never scrolls sideways, and nothing is cut, at 320, 375, 400, 768, 1024, 1280 and 1920, with search open or closed.
- `probes.cjs` on the build: the internal name absent, nothing running in Reduced, no endless loop off screen, no long tasks at Projects: **probes: OK**.
- Captures at every width in Full and Reduced were looked at (W-2).

## PixelLab

**No generations.** The existing lantern art covers the props, and the brief asks for it first. A new prop would add art Tristan hasn't seen on a board, and the lanterns' job (the cloister's mood, quietly) is done by four of the same lantern. No credits were spent and no payment was asked for.

## Open questions

1. **Cream for every primary action**, including the footer's hold to copy, which now reads as the brightest thing at the page's end. If that's too loud there, a stone hold control with the lavender edge is a one-rule change.
2. **The lanterns: four, desks only.** On tablets and phones they would crowd the content under the rule. If you want them on phones, they would need a different place (the gutter beside the eyebrow) rather than under the rule.
3. **The search window stays at the top on touch screens** (the keyboard reason), so its phone placement differs from the details sheets'. A bottom sheet that rises above the keyboard (the `visualViewport` API) is possible but more work.
4. **Viewports:** the diagrams stay edge to edge inside their stair-cut cards (already one grammar). Gemini's "chamfered viewports" could also mean insetting each one as a framed window in the card; I didn't, because it shrinks every cover and scene.
5. **Pre-existing, not touched:** the heading rule's short stub beside a wrapped heading on phones (B11), the white paper CV (C7), and the More menu's square panel.
6. **Performance:** the remaining footer set paint (~1.4 s at 4×) could move off the main thread (OffscreenCanvas in a worker) or be built in idle time before the footer approaches. Both are bigger changes to a scene note 3 asks to keep as it is.

## Waiting on Tristan

Nothing blocking. The decision is the comparison with `feat/redesign` (and `feat/pixel-redesign`): merge, take parts (the commits are themed), or drop.
