# Site polish after the Gemini build: plan

Branch `feat/gemini-spec`, from `v3-gemini-spec` (local tag on `339d378`, the version Tristan reviewed on 2026-12-01; `git reset --hard v3-gemini-spec` or `git diff v3-gemini-spec` gets back to it or compares against it). Not pushed. Open questions are at the end; nothing below starts until they're answered.

## A. Restore point (done)
- Annotated local tag `v3-gemini-spec` on `339d378`, beside `v1-original` and `v2-lantern`. Each workstream below lands as its own commit(s), so any one can be reverted alone.

## B. Projects: everything shown, grouped
- Today: all 14 projects are in the data and on the page, but behind tabs (All 14 / Featured 5 / Community 2 / Others 7), and the page opens on Featured, so 9 are hidden until a tab is clicked. Search lists only projects with a GitHub link.
- Plan: one page, grouped, no tabs. The Spotlight (the most recent project by date, chosen automatically) on top. Then a headed group each for Featured, Community and Others, then Open Source Contributions. The search field stays and filters across the groups. Each group keeps the no-orphan grid.
- The portfolio site's own entry and cover come last, once everything else is ready to go public (G).

## C. Facet: two new poses
- About: the seated, leaning pose reads awkward, and its hover (a nod) is too small to notice. New pose and a clear hover gesture.
- Projects: the hands-on-pommel stance and sword salute don't match the rest of Facet. New pose and hover.
- Same pipeline as before: PixelLab (`generate-image-v2`, `edit-images-v2`, `animate-with-text-v3`) from the master, palette lock, leg alignment, no freehand drawing of the character (F-7), strict 1x, idle breath and props in code. Estimate 60 to 120 generations for both.

## D. Search, one more try
- Opens with three tabs: Sections, Projects, Skills. No All, no Actions, no Profiles.
- Nothing scrolls: each tab's list is laid out to fit the window it opens in (compact two- or three-column rows on desks; on phones a dense grid, fitting down to a 640 px tall screen). Typing searches all three and shows the matches grouped, capped per group so they fit, each group saying how many more.
- The header button becomes the magnifying glass alone (no "Ctrl K" text). The shortcuts (Ctrl K, /) still work, unlabeled.
- After this pass Tristan decides: keep iterating, or remove search.

## E. Settings menu (new)
- A gear button to the right of "Contact Me" opens a small dropdown: Motion (Full / Reduced) and llms.txt, plus whatever else the answers below move here.
- Phones: the same items sit in the drawer's foot, where the motion chip is now (no fourth button in a 320 px header).

## F. The world, rebuilt
- Goal: the footer's mood carried through the whole page: lit, wet, layered stone. Mood references: Hollow Knight's City of Tears, Dead Cells, a little of Shadow Keep's architecture. Everything drawn is original; nothing copied from those games.
- Layers (4 to 5, each slower than the one in front): distant spires and sky; a far colonnade with tall arched windows; mid-distance halls with bridges, chains, buttresses and lantern-lit galleries; near pilasters and sconces at the page flanks. Fog between layers.
- Lanterns are the light: each casts a warm or cyan pool, flickers slightly, and its light reaches the page. As a lantern scrolls past, the nearest cards' edges and the column's flanks pick up its colour (CSS variables written from the same scroll handler, no per-frame layout).
- Rain everywhere, on three depths: faint and slow far back, brighter nearer, heaviest as the page descends into the footer, so the footer's close-up rain is where the world was already heading. Rain stays behind the content except in the last screen above the footer.
- The descent: the zones keep their order but now end in the footer's own colours and light, so there's no seam.
- How it's drawn: in code, from the footer painter's palette and noise (as the current world and the footer are), so it matches the footer exactly and can be tuned freely. PixelLab only for small props if code can't reach them.
- Performance gates (`perf.cjs`, production, 1280 x 800, 1x and 4x CPU): long frames and scroll TBT no worse than today's, CLS 0. Rain is one canvas at reduced resolution, 30 fps, capped particles, stopped off screen, in hidden tabs and in Reduced. If full-page rain can't meet the gates, the fallback is rain only in the far layers' windows and in the lower zone.
- Reduced: the world stays, still; lanterns steady; no rain motion.

## G. Last: the portfolio site as a project
- Once A to F are done and the site is otherwise ready to go public: the portfolio's own entry (facts from the repo and the résumé, nothing invented) and its cover (STYLE-SPEC §9). It becomes the Spotlight automatically as the newest project.

## Checks for every step
`check.ps1 -Tier full`, `sideways.cjs` (320 to 1920), `probes.cjs` and `cover-trips.cjs` on the production build, `perf.cjs` for F, captures looked at and added to `C:\Studio\_inbox\gemini-spec\captures\` with INDEX entries.

## Order
B, then D and E together, then C, then F (the largest), then G when Tristan says the site is otherwise ready.

## Open questions
Asked 2026-12-01; answers recorded here.
1. **Missing projects:** the hidden ones. Drop the tabs; show all 14 in groups (B as written). No new projects.
2. **Settings menu:** Motion, llms.txt, Schedule a Chat, How it's built. Download resume stays on the hero and footer; Profiles leave search and stay in the footer and Contact.
3. **About pose:** sketchbook. Sits on the ledge sketching in a small book; hover turns the book round to show the page, a tiny glowing doodle.
4. **Projects pose:** tinkering. Kneels at a tiny workbench tightening something with glowing seams; hover holds the finished gadget up and it lights in prism colours.
5. **World drawing method:** in code from the footer painter (F), unless Tristan says otherwise.

## Done (2026-12-01)

| Step | Commit | Notes |
| --- | --- | --- |
| A | tag `v3-gemini-spec` | local |
| B Projects | `56521be` | groups, no tabs; the spotlight stays the pinned `spotlight` in projects.json (dates are months, so "newest" ties) |
| D, E Search, settings | `21a7ce6` | fits at 1280 x 800 and 680, 360 x 640, 400 x 860; with a phone keyboard up only Sections still fits |
| Content (asked mid-run) | `63f24b9` | new Formwork role; no `position` label for it until Tristan names one (full-time?) |
| C Facet | `da9ae26` | 68 generations (balance 1,436) |
| F World | `6507eeb` | painted in slices, images encoded off-thread; light strips in plain alpha (a screen blend cost every scroll frame); sections mount 100 % ahead |
| G Portfolio cover | waiting | when the site is otherwise ready |

Checks at `6507eeb`: check full OK (164 tests), sideways 0 at all eight widths, probes OK, paired perf above. Captures: `C:\Studio\_inbox\gemini-spec\captures\` re-shot (INDEX updated).
