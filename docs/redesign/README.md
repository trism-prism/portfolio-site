# Redesign record (`feat/redesign`)

The source of truth for the redesign. `feat/showcase-rebuild` stays as it is.

**The rules live in [STYLE-SPEC.md](STYLE-SPEC.md)** (Lantern Hours, 2026-11-22). It has numbered MUST/SHOULD rules, decisions with what they rejected, the open questions, and a verification map. Build against it; this file is the history behind it.

## Why a redesign

The showcase rebuild came out very good, but not exceptional. Tristan's diagnosis (2026-11-21):

- **The concept was wrong.** Constellations, cartography and the moth were the wrong direction.
- **The art style was never pinned down.** It wasn't defined and refined from references before building, and building straight from a concept got messy quickly.
- **The animation fell short.** It wasn't fluid and detailed enough.
- **The project covers drifted.** They didn't match the reference site's covers for consistency and refinement. Describing the behaviour wasn't enough to replicate the art conventions.

## Decisions

| Date       | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-21 | Start from an exact fork of the reference site, Sagar Gupta's `portfolio-react` @ `83b9cab`. It's GPL-3.0, so our code is GPL-3.0 too, with a visible credit. Personalise from there.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-11-21 | Carry nothing over from the showcase rebuild.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-11-21 | Placeholder content only until the design is settled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-11-21 | Explore three concept and style directions as mockups on the fork before writing any style handoffs. Each one is defined from references, and none goes straight from a concept to build.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-11-21 | Project covers use upstream's own cover kit and its stated grammar, so new covers match exactly and don't drift. That grammar: a 320×200 stage, 8 px Geist Mono labels, low-contrast panels, blue and semantic signal colours, and one mechanism per scene. A written cover method will be pinned down from the kit and its scenes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-11-22 | Meta's Astryx (MIT, v0.7.18 beta) was evaluated and **not adopted** as a dependency. It's a product-UI kit: no illustration, character or expressive-motion support; one 49 KB gzipped stylesheet; a global reset and `data-theme` on `<html>`; and an agent skill that bans plain CSS and divs. The fork already has every primitive this site needs. **Borrowed as method:** its design-record format for our style guide (numbered MUST/SHOULD rules, anchor values recorded as decisions with a `Rejected:` line, a verification map, reference images that name the decision they show); its vibe-test approach for a cover and pose drift check (static token lint, plus a vision judge against approved reference images, median of 3 runs); and its interaction-harness approach for motion checks (sample real animation curves in Playwright and compare them with the spec, with storyboard contact sheets). |
| 2026-11-22 | **Direction first, independent of any codebase; then a spike picks the base.** The root problem is a style that was never pinned down and didn't stay consistent, and no codebase fixes that. The order is: references (via [REFERENCES.md](REFERENCES.md)), then extract, converge on 2–3 candidates, choose, write the style spec, and prove it with the avatar rig, three reference covers, the drift check and motion checks. Only then comes the spike: the same two screens (hero, and projects with one cover and the detail modal) built on the fork and on Astryx with a custom theme. Whichever base the evidence favours becomes the base, and Sagar's art machinery is ported across if needed.                                                                                                                                                                                                             |

## Directions (research, 2026-11-21)

[`directions.html`](archive/directions-round1.html) (published privately as https://claude.ai/artifact/6RoAgCdebeHHzVDJXDSTDt). Six avatar-led directions, each drawn on the same live visibility-engine cover:

1. Keys & Inbetweens (Naka)
2. Shadow Theatre (Hinge)
3. Fig. 1 (Tick)
4. Two-Ink Burrow (Chuck)
5. Pixel Valley (Cobble)
6. Minimal Realism (the cardinal)

The designer recommends 2, with 1 as runner-up. Tristan wants a crafted personal avatar, not a likeness of himself, and will name his own references before we narrow down.

Tristan killed all six on 2026-11-22 (too illustrated, precious and loud; the art headlined an engineer's site). The page is kept as round 1 in [`archive/directions-round1.html`](archive/directions-round1.html).

## References review (2026-11-22)

[REFERENCES.md](REFERENCES.md) was filled in with Tristan in `7a376d3`. The designer's review:

- **Meets the template.** 16 entries (10 references, 6 anti-references), 5 non-web, 3 loves, and the contradictions are written down.
- **Gaps.**
   - There's no positive reference for type or colour, only anti-references, so round 2 proposes both and needs his reaction.
   - Motion timestamps are missing for R-05, R-07 and R-08.
   - The "Projects idles near 150 % of a CPU core" figure has no source in the analysis. Measure it before using it as a budget.
- **Facet, the existing mascot** (`trism-prism` README scene). It has a strong silhouette: hood, scarf, crystal pauldron and blade, which fits R-08. Two problems:
   - Its colours are the R-11 palette: a purple cloak and a rainbow-gradient blade.
   - Its pixel grid is inconsistent: mixed pixel sizes, smooth fog, and a non-pixel title.

   So every direction re-authors Facet, on a fixed grid or as vectors. It keeps the silhouette and features, and the gradient becomes one restrained spectral detail.

- **Refraction risk.** "Prism" pulls toward light and optics, which sits close to the lighting-engine mistake. Proposed rule: refraction lives on Facet (pauldron, blade) and nowhere else. It never becomes a site-wide light system or a cover motif.
- **Conflicts with the kept upstream details.** The spec has to settle these, because covers can't drift later:
   - R-13 bans Geist and tiny interface text, but the cover kit uses 8 px Geist Mono labels.
   - R-12 bans identical card grids, but R-02 keeps Sagar's grid.
- **Not adopted.** R-16's nav list (Projects, Architecture, GitHub, Resume) came from a pasted list, not from Tristan's decision.
- **Recommend a MUST.** Reduced-motion handling is still open. Upstream already does it, and it belongs with the keyboard and screen-reader basics.

## Directions, round 2 (2026-11-22)

[`facet-directions.html`](facet-directions.html) (published privately as https://claude.ai/artifact/MYGip5ETuQnBFaxPRDQ5sm): six directions rebuilt from the references. Each is Sagar-quiet, with Facet as a backdrop rather than the headline.

**Tristan's call (2026-11-22):**

- **Direction.** Lantern Hours, in general.
- **Section order.** Sagar's order is kept: hero, about, experience, education, skills, projects, achievements, services, stats, news, contact (`src/constants/sections.ts`). Tristan named "about, experience, skills, projects, more", so whether Education keeps its slot between Experience and Skills is still open.
- **Character.** The redrawn Facet on the round-2 page is rejected as off-model. Facet must match the actual Prism Spellblade:
   - **Identity authority.** The vault's v8 design contract and turnaround: `vault/assets/characters/prism-spellblade/reference/current-design.md`, with images in `vault/_attachments/character-art/prism-spellblade/pixel-art/turnaround-v8/`.
   - **Small-scale sprite reference.** The approved v10 gameplay sprite (`celeste-sprite-v10`).
- **Supersedes the review's "re-author Facet" line.** The canon palette stays on Facet: purple hood and scarf, teal-grey coat, opalescent pauldron, and a cyan, violet and amber sword. That satisfies R-11, because it's a chosen identity palette, not a default. It stays confined to Facet. The page chrome keeps Lantern Hours' night slate and lantern amber.
- **Known gap.** No production sprite exists yet. The v10 sheet isn't on a strict integer grid, and v12 is pose swapping, not hand-animated cycles.

## Character pipeline (proposed 2026-11-22, awaiting Tristan)

**The failure, proven twice.** Image generation drifted across v1–v12 in the vault. The agent-drawn round-2 Facet came out off-model. Claude Code is the right harness for the engine, the scripts, the spec and the checks. It is the wrong one for placing pixels.

| Tool                                                               | Verdict (4-gate rubric)                                                                                                                                                         | Why                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aseprite (`.aseprite` files, one locked palette, CLI + Lua export) | **Adopt** as the source of truth. It's a desktop app, not installed yet.                                                                                                        | It's the standard for frame-registered sprite sheets with named tags. A CLI script covers the export, so no MCP is needed.                                                                                                                                    |
| PixelLab, hosted MCP or REST                                       | **Trial only:** one month on the entry tier, idle plus scarf clips at 64 px, from the v8 front view. Tristan buys it, and it's removed afterwards if it doesn't hold the model. | It's the only tool found that takes a reference character and builds skeleton-driven clips on a fixed canvas. It has no palette lock, and its on-model quality with a two-tailed scarf and pauldron is unproven. Output is raw material for an Aseprite pass. |
| Retro Diffusion API                                                | **Hold** as the fallback.                                                                                                                                                       | It has a real palette lock (`input_palette`), but no MCP and no stated output licence.                                                                                                                                                                        |
| Aseprite MCP servers (diivi, willibrandon and others)              | **Reject.**                                                                                                                                                                     | A Lua or CLI script does 80 % of it reproducibly.                                                                                                                                                                                                             |
| Rive, Spine                                                        | **Reject** for the sprite.                                                                                                                                                      | They deform and smooth bitmaps, which breaks the fixed grid.                                                                                                                                                                                                  |
| Figma MCP                                                          | **Reject** for now.                                                                                                                                                             | It does nothing for sprites, and the site tokens live in code.                                                                                                                                                                                                |

**Flow.** Pick a reference crop and a palette of 16–24 colours, then generate raw frames. A script snaps them to the grid and quantises them to the palette. A human cleans up the key frames in Aseprite. `build-sprites` then exports the sheet and JSON per tag. A small canvas player (no library) plays it with integer scaling only.

**Drift gate (scripts).** Every pixel must be in the palette. The anchor pixel and silhouette bounds must be fixed per tag. Exported hashes must be stable. A Playwright golden at integer scale guards the renderer.

**Who does the cleanup pass.** This is the open choice: Tristan in Aseprite, or a commissioned pixel artist briefed with the v8 turnaround and the design contract.

**Revised the same day: agent-driven, with Tristan reviewing.** Tristan isn't an artist, so the agent does the pixel work and he approves or rejects with notes. The consistency comes from the method. One master sprite gets approved, and every frame is the master's own pixels moved by scripts, so frames can't drift off-model. Generation (PixelLab) or a small commission is only for genuinely new poses, like sitting with the mug.

## Sprite proof, round 1 (2026-11-22)

Review page: [`facet-review.html`](facet-review.html), published privately as https://claude.ai/artifact/5R8nUgMvxXi6nurFWdfjCS. Verdicts are saved in its db (`reviews/<item>`) and read back with ArtifactData.

| Step         | Script                                         | Result                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------ | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Master       | `tools/facet/build_master.py` (Pillow + numpy) | The v8 front-right view (`turnaround-v8/aligned/02-front-right.png`) has no consistent grid: it averages about 9 px per pixel and drifts. The script fits pitch and phase per axis (9.22 × 8.9), samples each cell's inner half, locks to 28 colours with k-means, and removes stray pixels. The result is a **69 × 113** master. A coarser fit (92 px tall) lost the scarf and hood embroidery, so it was rejected. |
| Loops        | `tools/facet/animate.py`                       | Three loops: **breathe** (upper body and scarf down 1 px, 8 frames at 4 fps), **scarf** (each tail column on a travelling wave, weighted to 0 at the knot, 8 frames at 6 fps) and **idle** (both together, 16 frames at 6 fps). Output is sheets plus `sprites.json` in Aseprite json-array style.                                                                                                                   |
| Drift checks | built into `animate.py`                        | All three loops pass: 0 off-palette pixels, 0 pixels changed outside the moving parts, and the feet never move. Up to 3 scarf pixels hide behind the arm on the down-breath.                                                                                                                                                                                                                                         |
| Review page  | `tools/facet/review_page.py`                   | Shows the master beside v8, a hold-to-swap comparison, the palette, and a player per loop. The player has zoom, fps, background, a ghost of the master and a moved-pixel overlay. Each item gets an Approve or Needs-changes verdict with a note.                                                                                                                                                                    |

Rebuild everything: `python tools/facet/build_master.py <v8 png> tools/facet/out` then `python tools/facet/animate.py tools/facet/out/master.png tools/facet/out` then `python tools/facet/review_page.py tools/facet/out <v8 png> docs/redesign/facet-review.html`. The source art stays in the vault; only derived files are in the repo.

**Round 1 verdicts (Tristan, 2026-11-22):** the palette, breathing, scarf and idle were approved. The master came back as needs changes: "there is a knife in a scabbard attached to the waist directly on the back … the handle faces the character's right (sword arm) and the blade points to their left (free arm)."

**Round 2 (same day):**

- **What the master was missing.** The v8 front-right art already showed the dagger, but only as a 2 × 2 pale pommel at the right hip, which read as a sparkle.
- **The patch.** A reviewed pixel patch (`tools/facet/patches/master.json`, applied by `build_master.py`, logged to `out/changes.json`) recolours it as a dark amethyst pommel with facets and adds a grip going behind the coat. That follows `current-design.md` (07 Nov): guard, handle and pommel are dark amethyst, and the v8 art predates that note.
- **A breathing bug fixed.** In round 1 the pommel straddled the breathing seam, so its top row slid 1 px on every breath. `animate.py` now has `BELT_LOCKED` regions that never move with the breath, plus a check for them.
- **Results.** All three loops pass. The page tracks rounds (`tools/facet/review.json`), so the master, breathing and idle ask for a fresh verdict while the palette and scarf keep their approvals.

**Round 2 verdicts (Tristan, 2026-11-22): all five approved** (master, palette, breathing, scarf, idle). The 69 × 113 master in `tools/facet/out/master.png` is now the approved base for Facet's front-right sprite. The method is proven: moving the master's own pixels holds the model, and the drift checks pass.

## Site sprite player (2026-11-22)

**Pieces:**

- **Player.** `src/components/mascot/spritePlayer.ts` is plain DOM, so both the footer scenes (plain DOM) and React callers can use it. It draws on a canvas with no smoothing and a whole-number scale: CSS size is frame × scale, and the backing store is frame × round(scale × devicePixelRatio). It redraws only when the frame changes and resumes in phase after a pause. Reduced shows the rest frame and never loops. Without a 2D context every call is a no-op.
- **Footer scene `lantern`.** `scenes/lantern/` is the new default scene, the first in `FOOTER_SCENE_IDS`. The mascot plays the approved idle loop at 2× on both footer heights (300 and 360 px), on a CSS wall-and-lantern placeholder. It uses the footer's own scene contract, so it pauses off screen and in hidden tabs and follows the site's motion toggle.
- **Assets.** `src/assets/mascot/{idle.png, sheets.json}` are copied from `tools/facet/out` by `python tools/facet/export_site.py idle`. Only loops approved on the review page get exported.
- **Naming.** Shipped code and DOM use `lantern` and `mascot`, never the internal name. It's checked: the rendered DOM contains no "facet".

**Verified 2026-11-22:**

- Dev server checked headlessly at 1280 px (dpr 1) and 400 px (dpr 2): no console errors; sprite at 138 × 234 CSS px with a whole-pixel backing (138 × 234 and 276 × 468); frames change while on screen and hold while off screen.
- The motion toggle to Reduced holds the sprite still, and back to Full animates again.
- `scripts/check.ps1 -Tier quick` passes, with 9 new tests in `src/__tests__/sprite-player.test.ts`.
- Two earlier quick-check runs each failed one different upstream test (`navigation-state`, then `contribution-calendar`). Each passes alone, the suite passed 4 of 4 runs outside the check, and the pre-change commit passed 3 of 3. So it's intermittent upstream flakiness under load, not this change.

## Lantern scene, round 1 (2026-11-22)

The footer scene `lantern` is now designed. Review page: [`lantern-review.html`](lantern-review.html), published privately as https://claude.ai/artifact/TAT15rDo1RhPo4oBQ6wP86. Verdicts go in its db; captures come from `tools/facet/scene_review.py`.

- **The set** is `scenes/lantern/paint.ts`, painted in code on the sprite's 2 px art grid. It's pure and deterministic (same size, same picture).
   - **Setting.** A covered stone arcade: piers every 152 art px with 76 px arch openings, and 16 × 8 ashlar with quiet joints and lighter voussoirs.
   - **Beyond the arches.** Night sky, a low balustrade, and rain only in the openings. There's no fog and no distant city (R-10).
   - **Floor and props.** Wet paving that reflects the openings and glints amber where the lantern lands. A bench with a steaming mug sets up the sitting pose.
   - **Layout.** The figure stands at the left of its pier, so the lit stone shows beside it.
- **The light.** The lantern is the only warm light. Its pool comes in four dithered steps and hangs below the glass, so the lantern's cap shades the wall above and it never haloes the head. The light multiplies the stone's own colours, so texture survives. Pools are cached by radius.
- **The twist.** Holding the email control (desktop) or sliding (phones) grows the pool as the gesture fills. A copy flares it, then it settles over 1.4 s. Nothing moves in Reduced.
- **Design iterations before review.** Each was caught by looking at the captures:
   1. a halo around the head;
   2. light only on a hidden sliver of pier;
   3. a flat lit panel with two light steps, fixed with four steps and multiplied light;
   4. a floor swallowed by the bottom fade.
- **Verified:**
   - Desktop, wide and phone had no console errors and no "facet" in the DOM.
   - The set animates on screen, holds off screen and in Reduced, and resumes in Full.
   - 3 s of play caused 0 long tasks.
   - A hold brightens the set by about 17 %. The copy flare can't be checked headless, because the clipboard is blocked there.
   - `scripts/check.ps1 -Tier quick` passes, with 13 sprite and scene tests.
   - The upstream `navigation-state` tests failed once in 7 full-suite runs. That's the same load flakiness seen before this work.

**Round 1 verdicts (Tristan, 2026-11-22):** the phone crop was approved. The rest came back as needs changes:

- Composition: "the character is absolutely enormous compared to the surroundings".
- Stone: "the perspective is hard to read … did not recognize that as a pier".
- Light: the lighting was good, but the lantern "looks somewhat simple up close".
- Rain: "the animation is extremely fast across the scene".
- Twist: "can't really tell a difference … probably not worth keeping".

**Round 2 (same day):**

- **Scale.** The scene moved to a 1× grid (`ART = 1`), so the 117 px sprite draws at native size. The arches stand above 1.3× its height (tested), and the stones, bench and mug are sized to it.
- **Depth.** Depth is now drawn:
   - pilaster piers with plinth bases and impost blocks;
   - each arch's thickness, shown as the inner reveal on the side away from the viewer and a soffit band;
   - voussoirs with radial joints;
   - a floor in perspective, with rows that widen toward the viewer and joints that converge on the vanishing point.

   The figure now stands forward on the floor, in front of a dark arch, so it reads against the night (R-08).

- **Lantern.** Redrawn as a hand-placed 15 × 24 pixel map: a hood and finial, a paned frame with a mullion, graded glass and a base point. It hangs on a chain from a scrolled bracket on a wall plate.
- **Motion.** Rain falls at 38–60 px/s and steam cycles at 0.32 per second. With the 1× grid, the rain is about 3× slower on screen than round 1. The draught dip is rarer.
- **Twist.** Removed.
- **Verified:**
   - Desktop, wide and phone had no console errors and no "facet" in the DOM.
   - The set animates on screen, holds off screen and in Reduced, and resumes in Full.
   - 3 s of play caused 0 long tasks.
   - `scripts/check.ps1 -Tier quick` passes, with 77 tests.

**Round 2 verdicts (Tristan, 2026-11-22):** depth, the lantern, the light and the phone were approved. Two came back as needs changes:

- Composition: "sizing looks better but the desktop zooms out so much it looks unnatural".
- Motion: "rain is somewhat choppy and the breathing and steam feel too fast; rain's speed is good, just needs to be smoother".

**Round 3 (same day):**

- **Framing.** `ambientAt` in `paint.ts` darkens the arcade in an elliptical, finely dithered vignette starting about 190 art px from the figure and lantern. A wide screen now frames about three bays, like the phone, at the same human 1× scale. The CSS side fade is narrowed to the stage's edges. Zooming in instead would have cropped the arches at the 300–360 px footer height.
- **Rain.** The scene is now three canvases: a static set (repainted only on resize, a Reduced change or the draught), a weather layer redrawn every display frame (measured at 120 of 120 frames over 2 s), and the sprite. Rain keeps its approved 38–60 px/s and now moves a pixel at a time.
- **Breathing.** The idle loop is rebuilt at 24 frames (`animate.py`): a 4 s breath with three scarf waves per breath, so the scarf keeps its approved pace. All drift checks pass, and it's re-exported to `src/assets/mascot/`.
- **Steam.** 0.18 cycles per second, about 45 % slower.
- **Verified:**
   - No console errors at any width.
   - The weather holds off screen and in Reduced.
   - 0 long tasks.
   - `scripts/check.ps1 -Tier quick` passes, with 78 tests.

**Round 3 verdicts (Tristan, 2026-11-22): all six approved** (composition, depth, lantern, light, motion, phone). The lantern scene at `9133b74` is the approved Lantern Hours footer. What's still placeholder: the standing idle, which becomes the sitting-with-mug pose once that art exists. That pose needs new drawing, either from the PixelLab trial or a small commission.

## Intro, round 1 (2026-11-22)

Review page: [`intro-review.html`](intro-review.html), published privately as https://claude.ai/artifact/1mDMsAL3vLf2STWfz6EEJn.

- **Built.** `IntroSplash.tsx` keeps upstream's gating and holding of the hero, and replaces its signature curtain with `layout/intro/lanternIntro.ts`.
   - Rain falls on black, and the lantern catches with a flicker at 0.45–0.67 s.
   - Its light widens through a dithered, warmed edge from 0.68 s to 1.95 s, and the hero's entrance starts at 0.95 s.
   - The lantern dissolves, and the intro is gone at 2.3 s.
   - A visible Skip control joins upstream's any-input skip.
   - The lantern art is shared with the footer (`components/lantern/lanternArt.ts`).
   - The skip label is copy (`ui.json` `intro_skip`).
- **Fixed before review.** Caught on the captures:
   - the 1× lantern was too small;
   - a fixed-width edge read as a circular wipe;
   - the lantern hung over the avatar, then over the nav links.

   The intro now also skips for the OS reduce-motion setting, where upstream played regardless.

- **Verified:**
   - No console errors at desktop and phone.
   - Skip takes about 15 ms by control or key.
   - No intro on deep links, in site Reduced, or with OS reduced motion.
   - The hero is visible afterwards.
   - `scripts/check.ps1 -Tier quick` passes, with 82 tests.
- **Not yet.** The hero it reveals is still upstream-styled (blue accent, Bricolage, script name). Restyling it to the spec is separate work.

**Round 1 verdicts (Tristan, 2026-11-22): all five approved** (the lantern, the light, timing, skip, phone). Then a new concept:

- **The lockup.** His name in a display face, stacked, with "Tristan" above and shifted left and "Morton" below and shifted right, on black with rain.
- **The lantern.** The dot of the "i" is the lantern, hanging on a chain from the top. It lights and illuminates the site, keeping the melt into the page.
- **Maybe the mascot** lights the lantern.

Being worked as a concept first (concept board: `intro-concept.html`).

**Concept board decisions (Tristan, 2026-11-22), recorded as D-20:** Young Serif for the name; the mascot in, as the Prismblade spark; about 2.9 s in full on every load; the lockup stays as the hero headline.

## Intro, round 2: the lantern-dot lockup (2026-11-22)

Review page: https://claude.ai/artifact/MJhxP7LLdoVWvnZo2yUEHK (verdicts in its db, `reviews/<item>`). Its source and media were built in the session scratchpad from headless captures; no review images are in the repo.

- **Built.**
   - `layout/Header/HeroLockup.tsx` is the hero's `h1`: the name from `data/personal.json` (now "Tristan Morton", the first real content), stacked, with the second line 0.82 em right. The first `i` becomes a dotless ı, and the shared lantern hangs over its stem on the 2× grid, found from Young Serif's metrics (`measureText` ascent of ı, a zero-size baseline mark). `layout/Header/lockup.ts` holds the pure parts: `splitName`, `placeLantern` (whole device pixels), `LOCKUP_ART = 2`, `NAV_BAR_HEIGHT`.
   - `layout/intro/lanternIntro.ts` is rewritten: night and rain, the idle sprite shaded by the night (its sword keeps its colours), the Prismblade drawn in code (7 × 13, amber tip, violet middle, cyan base, pale energy line) rising from beside the sword into the lantern, the approved flicker, then the name warming and the approved dithered pool.
   - The lockup is raised above the intro canvas while it runs (`html.intro-active`), and driven through `utils/lockupBridge.ts`, so the headline is the same element before, during and after: nothing moves at the hand-over.
   - Young Serif is self-hosted (`@fontsource/young-serif`, latin subset, which includes U+0131), for `font-src 'self'`.
   - The hero's headline area: the placeholder mark above it, "Hi, I'm [Name]." and the headline line are removed; the role pill and tagline sit under the name. The rest of the hero is still upstream-styled.
- **Fixed before review** (caught on the captures):
   1. the mascot stood beside the name, not below it as on the board;
   2. the spark (5 × 8) was unreadable on a phone;
   3. the hero overflowed 1280 × 800;
   4. at rest the chain ran through the "About" nav link at 1920; it now hangs from the nav bar's lower edge, and the intro draws the stretch above until the light reveals the bar;
   5. the name painted in the fallback serif for about 160 ms before Young Serif landed; it now stays hidden during the intro until its face is measured;
   6. on phones the mascot stood over the buttons as the light arrived; there it now dissolves in the night before the light gets there.
- **Verified:**
   - Desktop 1280, wide 1920 and phone 400 at 2×: no console errors, no "facet" in the DOM, no horizontal scroll.
   - A full run takes 2.85 s; skip by key takes 43 ms; deep links, site Reduced and OS reduced motion never show it; every exit leaves the lantern lit and the name in plain ink.
   - `scripts/check.ps1 -Tier quick` passes (87 tests).
- **Review tooling (dev only):** `window.__introClock()` and `window.__introSeek(ms)` exist only in dev builds, so captures can take exact frames.

**Dagger rule for every future pose.** The backup dagger lies horizontally across the lower-back belt. Its hilt is at the character's right (sword arm), its tip points to the left, and it sits in an open carrier with two plum straps.

- It's foreshortened or hidden by the turn, and never moved to the front.
- Front and front-right views show only the hilt at the right hip.
- Back views show the whole blade.
- Per the 07 Nov canon, the blade matches the pauldron's opalescent crystal, and the guard, grip and pommel are dark amethyst.

**Not covered yet:**

- the sitting-with-mug pose, which needs new drawing;
- other directions of the turnaround;
- a vision-judge pass against v8;
- the site's sprite player.

## Intro, round 2 verdicts, and the PixelLab pipeline (2026-11-22)

**Round 2 verdicts (Tristan):**

- Approved: lockup, lantern, light, hero, phone.
- Skip, needs changes: remove the Skip button, since the intro is too short to need one. Keep the fallback that drops the intro when the name's face or the mascot hasn't loaded.
- Spark, needs changes: a new model of the mascot raising its left hand to cast. The spark must visibly hit the lantern, which plays a brief animation before it lights.
- Timing, needs changes: the length is fine. The mascot should cast from where it will stand on the site, then stay there, instead of fading as the light spreads.

**The casting pose needs new drawing.** In the master, the left hand barely shows: it sits behind the satchel and coat. There are no pixels to move into a raised arm, and F-7 rules out freehand drawing by Claude. The old 64 × 48 side-view `cast` sprite in the vault is a different scale and angle, so it can't be reused.

**Pipeline set up (D-22):**

- `tools/facet/pixellab.py` is a small REST client: `balance`, `skeleton <png>`, and `run <endpoint> <request.json> <name>`. Each run keeps its request (images as source paths), its response (image data stripped) and the untouched frames in `tools/facet/gen/<name>/`. Runs are never overwritten. The token is read from `PIXELLAB_API_KEY` or the git-ignored `tools/facet/.env`, and is never printed.
- `tools/facet/normalise.py <run>` makes the frames on-model: grid, hard alpha, the 28-colour palette, placement on the master's legs, and a report of how much of the hood, dagger hilt and legs still match. It writes `norm/frame-NN.png`, `norm/report.json` and `norm/sheet@4x.png`.
- Self-test: copies of the master, scaled 2×, shifted by up to 5 px and made semi-transparent, came back pixel-identical to the master. With ±9 colour noise added, placement was still exact, and about 250 pixels per frame landed on a neighbouring palette colour, which the report flags.
- The useful endpoints for poses: `animate-with-text-v3` (a reference frame plus an action, 4 to 16 frames), `animate-with-skeleton-v3` (one skeleton per frame, 3 to 15 frames, from `estimate-skeleton`), `interpolation-v2` (in-betweens that take a target palette, up to 128 px) and `edit-images-v2` (text edits). All frames up to 256 px, so the 69 × 113 master fits a 128 px canvas at its real size.

**First run on the free trial (2026-11-22).** The free trial has 40 generations, and the API takes the free token for both `estimate-skeleton` (0.1) and `animate-with-skeleton-v3` (3 for 8 frames). After the first run, 36.9 were left.

- `estimate-skeleton` on the master put every joint in the right place, with the left arm on the character's left (the viewer's right).
- `cast-01` (request in `tools/facet/requests/cast-01/`, frames in `tools/facet/gen/cast-01/`): the master on a 104 × 124 canvas so the arm has room, with the left arm raised over 8 frames to point up and right, toward where the lantern hangs.
- Result: the hood and its void, pauldron, satchel, belt, sword, legs and boots stay on-model, and the raised arm and glove read clearly. PixelLab also drew a pale violet glow in the hand on the raised frames. The colours all landed on the palette, with nothing far off.
- Off-model: the scarf. Both tails were redrawn streaming sideways and thinner, without their outline, and one frame broke the lower tail. Swapping the master's own tails back in (the tail mask from `animate.py`) fixes it. That swap becomes a step of the cast build, so the idle's scarf wave can run on top.
- `normalise.py` gained `--pad L,T,R,B`, so poses that reach past the master keep a bigger canvas.
- `cast-02` adds Tristan's note that the head should look where the arm aims, at the lantern. The same skeleton has the face tipping up toward the hand: nose and eyes move up and toward it, and the ears drop slightly. The hood now tilts back toward the lantern, and its opening stays a dark void with the obscured helmet (F-2). The scarf needs the same tail swap.
- `cast-03` follows Tristan's "tilt the head more": twice cast-02's head offsets, with cast-02's seed so the rest stays close. The hood now tips well back, and its opening faces up toward the hand and the lantern, still a dark void. The hand glow from cast-02 is gone, which suits the build, since the spark is drawn in code. The dagger's violet pommel drifted to a duller palette violet, so the build restores the master's belt-locked pixels (`BELT_LOCKED` in `animate.py`) along with the tails. After this run, 30.9 generations are left.

**Round 3 plan:**

1. The casting pose and a short cast clip from the master, plus the standing pose the mascot keeps on the site.
2. The spark hits the lantern, and the lantern reacts briefly before it catches.
3. The mascot casts from its place on the site and stays there.
4. The Skip button goes; the load fallback stays.

## Intro, round 3: the cast, the strike, the mascot's home (2026-11-22)

Review page: the same artifact, republished as round 3 (https://claude.ai/artifact/MJhxP7LLdoVWvnZo2yUEHK). Verdicts are saved with `round: 2` in its db, so the round 2 verdicts on the same item ids don't count as answers. Only changed items are asked again: pose, spark, timing, home, phone, skip.

- **Built (D-23):**
   - `tools/facet/cast_build.py` turns `gen/cast-03/norm` into `out/cast.png`: 8 frames on a 104 × 128 canvas with the idle frame at (6, 11), the scarf tails from idle frame 0 and the belt-locked parts from the master, palette-checked, at 16 fps. It also records the raised hand's tip. `export_site.py idle cast` ships it with `sheets.json` (`loops.cast`).
   - `layout/Header/HeroMascot.tsx` is the mascot's home on the hero: one canvas the size of the cast frame on the 2× grid, placed by `mascotHome.ts`. On wide screens it stands on the first screen's ground left of the name. On phones there's no room there, so `#hero[data-mascot="under"]` turns the role, tagline and intro into a left-aligned block with a 150 px gutter, and the mascot stands in it. At rest it plays its idle loop, holds still off screen, in hidden tabs and in Reduced. The intro drives it through `utils/heroMascotBridge.ts`, like the lockup.
   - `lanternIntro.ts`:
      - `mascotPoseAt` raises the hand (0.10 to 0.48 s), thrusts as the spark leaves (0.60 s), holds, then lowers once the lantern is steady (1.44 to 1.82 s) and returns to idle.
      - `sparkPath` throws the spark on an upward arc from the raised hand.
      - The strike (1.00 to 1.22 s) jolts the lantern up to 2 art px on its chain and flashes its glass white, cyan, violet and amber through the lockup handle's new `LanternLook`.
      - Everything after it is the approved timing, 0.12 s later. The intro ends at 3.02 s.
   - The Skip button and its copy are removed. Any input still ends the intro, and the 1.5 s load fallback stays.
- **Fixed before review:** on phones the tagline stayed centred in the new left-aligned block.
- **F-8 note:** the cast clip is exported to `src/assets/mascot/` before its approval, because the intro under review needs it. If the pose item is sent back, the next run replaces it. The branch stays private until then.
- **Verified:**
   - Desktop 1280, wide 1920 and phone 400 at 2×: no console errors, and no "facet" in the page.
   - Deep link, OS reduced and site Reduced: no intro, the mascot home and lit, and the name in plain ink.
   - Reduced shows one still frame, and Full motion loops. A key ends the intro in 25 ms. A full run takes 3.00 s. No skip control.
   - `scripts/check.ps1 -Tier quick` passes (93 tests).

## Intro, round 3 verdicts and round 4: the shot, the wave, the T (2026-11-23)

**Round 3 verdicts (Tristan):**

- Approved: the casting pose, and the mascot's home on wide screens.
- Spark, needs changes: the spell should fly in a straight line from the hand to the lantern, as a larger projectile; it appeared and zipped up on an unnatural curve. The hit itself is good. The whole thing needs more impact; it felt underwhelming.
- Timing, needs changes: on phones the mascot was far too large and central, and the layout read strangely as it switched to the phone view. Standing still afterwards doesn't read; it should do something more, like sitting down to rest, or waving to the viewer before casting a spell to vanish in a fleeting aura of prismatic particles and reappear elsewhere on the page.
- Phone, needs changes: see the timing note.
- Skip, needs changes: no skipping at all; the intro is fast enough.

**Asked and answered before building:**

- After the cast: wave, vanish, and reappear sitting on the name. It must sit somewhere that makes sense, like the ledge the top of the T makes, and it must not look like the upright pose with a sitting position underneath. It must look fluid and natural.
- Phones: the mascot at 1× (half size), an exception to the shared 2× grid.

**PixelLab, on the free trial (9.1 generations; 21.8 left):**

- `wave-01`: the left hand rises to the side and waves, 8 frames from the master on the cast canvas (`tools/facet/pose_requests.py` writes the skeletons). On-model; the scarf tails needed the usual swap.
- `sit-01`: sitting down on a ledge at hip height, with the torso leaning in and slumping and the front hand on the thigh. PixelLab seated the whole body about 4 px lower and right than asked, with the thighs level and the shins hanging. Its last frame is the seated body.
- `seat-01`: the seated rest loop, from that frame and a skeleton estimated on it (`estimate-skeleton`, 0.1): the shins swing in turn.
- `tools/facet/seat_build.py` puts the approved scarf tails back on poses whose body moves: it finds the hood's offset against the master, clears the redrawn tails, and pastes the idle's tails there (frame by frame on the loop, so the scarf keeps the idle's wave). `tools/facet/pose_build.py` builds `wave.png` and `seat.png` on the cast frame, palette-checked, and records the seat's point on the ledge.

**Built (D-24):**

- The spark: a charge (motes spiral into the hand as a pale glow grows), then a straight shot that gathers speed, as a 22 art px Prismblade with a three-colour trail and shed sparkles, and a launch flash at the hand. The strike adds a white core, a short bloom, two shock rings and a spray of falling crystal shards; the lantern's answer is round 3's, unchanged.
- The routine (`routineAt` in `mascotHome.ts`, played by `HeroMascot`): once its hand is down (1.82 s) it waves (0.83 s), takes a beat, vanishes from the feet up into rising prismatic motes with a dithered outline aura (0.46 s), and reappears on the T, settling from the hood down (0.44 s). Then it rests there, legs swinging. The intro hands it over through `heroMascotBridge`'s new `depart()`.
- The ledge: the T's crossbar is measured from the first glyph's ink, and the seat goes 42 % along it. The hero's top padding grows so the seated mascot clears the nav: 208 px from md, 136 px on phones. On wide screens the ground spot now keeps left of any hero block level with it, because the lower name moved the intro paragraph into its row.
- Phones: 1× art below 768 px. It casts from under the name in the night, and the rest of the hero arrives as it vanishes (3.13 s), so it never stands on the text. The round 3 gutter layout is removed. The stack field's two top-left tiles move beside "Morton", clear of the seat.
- Skip: the input handler is gone. The intro holds the page at its top with the overlays' scroll lock, because Lenis drives the wheel itself and a plain wheel block let it scroll. The 1.5 s load fallback stays.

**Fixed before review:**

- The first impact flash was a large dithered disc that read as noise. It is now a small core with a short bloom, and the shards are small crosses.
- The waving mascot overlapped the start of the intro paragraph at 1280 × 800.
- The seated mascot sat on two floating stack tiles on phones and tablets.

**F-8 note:** the wave and seat clips are exported before approval, because the build under review needs them. If they're rejected, the next run replaces them.

**Verified:**

- Headless at 1920 × 1080, 1280 × 800, 1024 × 768, 768 × 1024, 400 × 860 at 2× and 375 × 667 at 2×: no console errors, and no "facet" in the page.
- Escape, PageDown, the wheel and a click during the intro: it keeps playing and the page stays at 0.
- Deep link, OS reduced and the site's Reduced mode: no intro, the mascot seated on the T, one still frame in Reduced.
- `scripts/check.ps1 -Tier quick` passes (98 tests). The first run lost 2 tests in `navigation-state.test.tsx`, the known upstream flake under load; the rerun was clean.

## Intro, round 4 verdicts and round 5: the charge, the scabbard, the hello (2026-11-23)

**Round 4 verdicts (Tristan):**

- Approved: the routine after the cast (wave, vanish, the T), phones, the name sitting lower, and no skipping.
- Spark, needs changes: good, but add a charge-up animation before it fires.
- Seat, needs changes: have the sword sheathed so it looks actually at rest.

**Asked while this round was being built:** when the cursor hovers over the mascot, it should wave. And while waving at the audience, its head should turn to face them.

**PixelLab (19.1 generations this round; 2.7 of the trial left):**

- `sheath-01`, `edit-images-v2`: the seated body with the sword in a slim plum scabbard at the hip and the right hand open on the thigh. It cost **10 generations**, not the 1 I expected: it's a Pro endpoint, and its price isn't in the API schema. It also lost the satchel at the front hip. Rather than regenerate the seated loop from it (3 more), `tools/facet/sheath_build.py` composes the loop from generated pixels: the edited body, `seat-01`'s swinging shins, and the idle's scarf.
- `seatwave-01`: the seated wave for the hover. PixelLab drew the sword back out from frame 2, because the shared description asked for it in the hand. Superseded.
- `seatwave-02` and `wave-02`: both waves with the head turned to the viewer, the seated one described with the sword sheathed. Turning the head made PixelLab draw a face in the hood (pale eyes, a pink mouth). `tools/facet/void_face.py` returns the opening to a void (F-2): inside the opening, every pixel that isn't the void's own colour takes the nearest void colour, repeated until nothing changes, then the deep interior is flattened to black. It's bounded by the run's own head skeleton, because the sprite's outline is the void's black, and a waving hand passing the hood would otherwise count as inside.
- `pose_requests.py` gained `face_viewer` (nose to the middle of the ears, eyes either side) and a sheathed description; `estimate-skeleton` (0.1 each) gave the seated skeletons.

**Built (D-25):**

- The charge-up, 0.52 s (was 0.22): three rings close on the raised hand in turn (cyan, violet, amber); 24 motes spiral in on short streaks; the blade grows inside a glow that pulses faster and faster; it trembles a pixel just before a white ring snaps and it fires. Everything after moves 0.30 s later, so the intro is 3.32 s, and 3.47 s on phones.
- The seat: the sheathed loop. The seat point moved by 2 art px, recomputed by `pose_build.py`.
- The hover wave: `HeroMascot` hit-tests the pointer against the seated sprite's pixels, with 2 px of slack, since its canvas never takes the pointer. When the pointer arrives it plays the seated wave once (13 frames at 12 fps), and a tap on a phone does the same. It never plays in the site's Reduced mode, during the routine or off the ledge. The site's Reduced mode is a stored setting; the OS setting only stops the intro, so under OS reduce the site is in Full motion and it waves.
- The ground wave after the cast now turns its head to the viewer too.

**F-8 note:** the sheathed seat, both waves and the seated wave are exported before approval, because the build under review needs them.

**Verified:**

- Headless at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×: no console errors, and no "facet" in the page.
- Hover: the pointer on the seated mascot starts the wave in Full, and nothing in Reduced. The element under the pointer is the hero content, so clicks pass through.
- `scripts/check.ps1 -Tier quick` passes (100 tests). One run lost 2 tests in `navigation-state.test.tsx` (the known flake); that file alone passed 11 of 11, and the rerun was clean.

## Intro, round 5 verdicts and round 6: in front of the name, resting on the T (2026-11-23)

**Round 5 verdicts (Tristan):**

- Approved: the charge-up, and the wave when the pointer is on it.
- Turned head, needs changes: looks great, except the spell should be cast in the foreground, so it's in front of the letters as it travels to the lantern. He loves the legs swinging while it sits.
- Seat, needs changes: it's fine, but it looks like it's hovering slightly above the T rather than resting on it. Probably no new generations needed, but it must read as actually resting on the T.

**Measured before fixing:** at 1280 × 800 the T's crossbar top renders at 216 px, exactly where the code measures it. The seat point is right too, but the coat's hem ended 2 art px above the bar, with only the shins in front of the letter, so nothing showed contact.

**Built (D-26), no PixelLab:**

- The spell's charge-up and flight are drawn on a front layer above the name and the mascot. The strike stays behind, round the lantern, as approved.
- The seat sinks 3 art px into the bar, so the hem overlaps the crossbar's top by a pixel. A soft two-row contact shadow in the night's ink lies on the bar under the seat, clipped to the bar and fading in as it appears.

**Verified:** headless at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×. The blade crosses the letters on its way up, and the seat rests on the T at every size. `scripts/check.ps1 -Tier quick` passes (100 tests).

## Intro, round 6 verdicts: approved (2026-11-23)

**Round 6 verdicts (Tristan): both approved** (the spell in front of the name, and the mascot resting on the T). Every item on the intro review is now approved, across six rounds:

- the lockup, lantern, light and hero (round 1);
- the cast pose and the wide-screen casting spot (round 3);
- the routine, phones, the lower name and no skipping (round 4);
- the charge-up and the hover wave (round 5);
- the front layer and the seat's contact (round 6).

**What that settles:**

- The intro as built at `d1d8928` is final (D-20, D-21, D-23 to D-26).
- The F-8 notes from rounds 3 to 5 are resolved: the cast, wave, seat and seated-wave clips in `src/assets/mascot/` are now approved loops.
- The seated pose ships without the satchel, which the sheathing edit lost. It was raised on the round 5 page, and the seat was approved without asking for it back.

**PixelLab:** 2.7 trial generations are left. New poses (the sitting-with-mug pose, a walk) need the paid plan, which Tristan buys when there's work for it (D-22).

## Hero restyle: concept board (2026-11-23)

Tristan chose the rest of the hero restyle as the next piece of work.

**What's still upstream on the first screen:**

- Inter and Geist Mono, and a blue accent: neither is the approved type (D-18) or colours (D-14).
- A green pulsing dot on the role pill, which M-4 rules out.
- Brand-coloured stack logos, one of them purple, which C-2 rules out.
- A white "Contact Me" button, and the blue ambient glow.

Only the name uses Young Serif. The approved tokens aren't applied site-wide yet; Atkinson Hyperlegible and JetBrains Mono still need adding as `@fontsource` packages (CSP is `font-src 'self'`).

**Concept board:** https://claude.ai/artifact/C284gDvjShTy5MxhPE5Zav (verdicts in its db, collection `reviews`, round 1; ids `dirA`, `dirB`, `dirC`). The mocks put each direction on the approved name, lantern and mascot, captured from the site on transparency, at 1280 × 800 and 400 × 860, using the measured positions of every hero element.

- **A, Lamplight:** the approved tokens applied quietly, with 6 px corners, a panel pill with a steady amber lamp, and amber on "See projects" only.
- **B, Stone and brass:** stepped corners cut on the pixel grid and 2 px stone borders. The amber button has a darker step along its base, and a faint pool of lamplight falls from the lantern in 4 px dots.
- **C, Night ledger:** the text aligns to the T's left edge, the role and latest work become a mono ledger, and the buttons sit left-aligned. It departs from upstream's centred composition (S-5).

Shared by all three: the approved colours and type; a steady amber lamp in place of the green pulse; monochrome stack glyphs; and the nav restyled, with "Contact" as an outline button.

**Spec fix:** S-4 still asked for an intro skip button. It now records Tristan's round 3 and 4 decision: no skip control (D-24).

## Hero restyle, round 1: Stone and brass, built (2026-11-23)

**Concept board verdict (Tristan):** B, Stone and brass. He likes it, on one condition: the art direction must not drift as it's pursued; if that's too hard, A instead. He also raised two later ideas:

- a site background later on (O-09);
- the mascot following the scroll, teleporting from section to section, never two on screen, each place with its own pose, idle and wave (O-10).

**How B is kept from drifting (D-27):**

- One layer, `src/styles/lantern.css`, with ten colour tokens and one primitive (the stone plate) plus its brass variant. Components only swap class names; they set no colour, border or radius of their own.
- `src/__tests__/lantern-layer.test.ts` fails on:
   - any colour outside the tokens, or any rounded corner;
   - more than one brass action in the hero, or any in the nav;
   - a restyled part going back to upstream's blue, green pulse, glass border or old buttons.
- The test was proved by planting a blue `#2563eb` with an 8 px radius: it failed on both, then passed again once they were removed. Vitest is told to load the layer's CSS as text (`css.include` in `vite.config.js`).

**Built:**

- The fonts: Atkinson Hyperlegible (400, 700) and JetBrains Mono, as `@fontsource` packages.
- The hero:
   - the role on a stone plaque with a steady amber lamp;
   - the tagline and intro in Atkinson, the latest work in mono, "Latest" in sentence case;
   - "See projects" in brass, "Read CV" in stone, "Download PDF" as a link;
   - stone social tiles, and a mono scroll cue.
- The stack glyphs: muted on stone, without brand colours, on the phone field and the wide flanks.
- The nav: initials in Young Serif on stone (the upstream mark is gone from the nav), Atkinson links with the active one on stone, stone chips, and a stone Contact.
- The motion control: a stone chip.
- The lamplight pool: amber dots on the hero's ground, placed from the lantern's glass through the lockup bridge.
- The site's ground: no blue glows or beams; the dot lattice stays. This is the one site-wide change, and the review page asks about it.

**Fixed before review:** the CV's load-failure button still used the old outline style, and the phone pool covered the whole top of the screen, so it's smaller there.

**Verified:**

- Headless at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×: no console errors.
- The intro gates still pass (no input ends it, the page holds, deep links and Reduced skip it), and so does the hover wave.
- `scripts/check.ps1 -Tier quick` passes (105 tests).

**Review page:** first published as round 2 of the board's artifact (https://claude.ai/artifact/C284gDvjShTy5MxhPE5Zav). Items: plates, text, nav, tiles, pool, ground.

**Review page moved (2026-11-23):** the board's artifact is in a claude.ai org this account can't reach, so its verdicts can't be read from here. The same page source (`tools/review/pages/hero-review.html`, unchanged) and the same nine images, copied from the earlier session's scratch folder rather than recaptured, are now at https://claude.ai/artifact/Gvv9watSzjHNKoz6g9fBab, still round 2 and with an empty `reviews` collection. Later rounds publish there.

## Hero restyle, round 2 verdicts and the round 3 board (2026-11-23)

**Round 2 verdicts (Tristan):**

- **Approved:** text, nav (it looks small on wide screens, but that can wait), pool, ground.
- **Plates, needs changes:** the words look a little choppy up close. Rethink the button colours and the lighting in general to match Facet's magic, so the spell visibly causes the lantern's light and the site is less dour. The main action becomes a prismatic, kaleidoscopic animated button; the rest are coloured to match and not animated.
- **Tiles, needs changes:** keep their general brand colours, but follow the site's design.

**Why a board, not a build:** the plates note changes the colour direction, and four approved rules forbid it: C-1 (amber is the only accent), C-2 (no purple or cyan in the chrome), C-4 (Facet's colours are never sampled for UI) and M-4 (no motion that asks for attention). It also recolours the approved pool and the intro's catch. Round 3 asks Tristan to pick one option per group and to confirm the rule changes (O-11).

**Round 3 board** (https://claude.ai/artifact/Gvv9watSzjHNKoz6g9fBab, version 2):

- **The light** (captured on the real hero with the options' CSS injected by `tools/review/mock.cjs`, and the lantern's glass swapped to the spark's own glass colours from `lanternArt.ts` by `glass.py`): A violet flame, B prism light (cyan at the glass, violet, then peach at the rim, blended through the dots), C cyan arc. Each also colours the role's lamp and the stone buttons' edges.
- **The main button** (live CSS on the page): K1 kaleidoscope (wedges turning a sixth of a turn per 24 s), K2 cut glass (spectrum bands sliding under a diagonal lattice, 18 s a pass), K3 prism sweep (a lilac plate crossed by a narrow spectrum band every 7 s). All stop under reduced motion. The label is the night's ink at 5.3:1 or more on every colour used.
- **The stack glyphs** (live, with the site's own glyph SVGs and brand colours): T1 brand colours, T2 toned a quarter toward the night, T3 brand-coloured plates with bone glyphs.
- **Up close:** the labels in Atkinson Hyperlegible Next at semibold, with 0.01em spacing, against the current bold.
- **The rules:** the changes to C-1, C-2, C-4, M-4 and the anti-drift test, for Tristan to confirm.

**Fixed before review** (seen on the captures, W-2): a tagline caught mid-change (the capture now waits for its animations to finish); B's hard colour rings read as a halo, so its colours now blend through the dots; the kaleidoscope stretched badly on the full-width phone button, so the captures use the cut glass, which holds up at any width.

**Verified:** captures at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, no console errors; the board rendered at 1100 and 400 px with no sideways scroll and no script errors.

**Code:** `StackTile` now carries its brand colour as `--brand` (and its name as `data-brand`). Nothing visible changes until an option is chosen.

## Hero restyle, round 3 verdicts and round 4 build (2026-11-23)

**Round 3 verdicts (Tristan):**

- **The light:** B, prism light. (A was approved by accident and is treated as unreviewed.)
- **The main button:** K1 sent back. "Kaleidoscopic" steered it wrong: he wants an ephemeral prismatic animation that shifts in a dreamlike, transient, seemingly random pattern, less like a circus tent, in the spirit of the Destiny 2 Prismatic subclass and the gate into the Traveler. K2 and K3 not reviewed.
- **The glyphs:** T1, brand colours. **Type:** Atkinson Hyperlegible Next. **Rules:** the changes to C-1, C-2, C-4 and M-4 approved.

**Built (D-28):**

- `src/styles/lantern.css`: the light tokens (cyan, violet, lilac, peach, white) replace the amber ones; `.lh-prism` replaces `.lh-brass`; stone actions edged in violet; a cyan lamp; the prism pool; `.lh-tile` takes `--brand`; the body face is Atkinson Hyperlegible Next (`@fontsource-variable/atkinson-hyperlegible-next`; the old Atkinson package is removed).
- `src/components/ui/prismPaint.ts` (pure, deterministic) and `PrismField.tsx` (the canvas loop): the new main button.
- `lanternArt.ts`: a `prism` glass set, used by `HeroLockup` whenever the hero's lantern is lit. The footer scene keeps its warm lantern.
- `lanternIntro.ts` and `HeroLockup.tsx`: the name lights cool, and the spreading light tints the night and rain cyan and violet.
- Tests: `lantern-layer.test.ts` allows exactly one prismatic action and bans `lh-brass`; the new `prism-field.test.ts` covers determinism, motion and label contrast (5:1 or more).

**Fixed before review (W-2):** the prism canvas painted once and then never again in development. React's second effect run found the canvas already sized, so it never made a new image buffer; a remount in production would do the same. The buffer is now made whenever the run has none. Measured at about 20 repaints a second afterwards.

**Verified:**

- Headless at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×: no console errors; the field canvas matches the button at every size; the body face resolves to Atkinson Hyperlegible Next; "facet" is absent from the page.
- The intro seeked through the strike, catch and spread; the intro gates and the hover wave still pass (`gates.cjs`, `hover.cjs`; in Full, the hover script's `backToRest` is false because the idle loop keeps breathing).
- `scripts/check.ps1 -Tier quick` passes (109 tests).

**Round 4 page:** https://claude.ai/artifact/Gvv9watSzjHNKoz6g9fBab (version 3). Items: `main` (the new button, live on the page from the site's own code), `light` (with a question: should the footer's lantern scene take the prism light too?), `intro`, `tiles`, `type`.

## Hero restyle, round 4 verdicts: approved (2026-11-23)

**Round 4 verdicts (Tristan): all five approved** (the prism main button, the prism light, the intro, the brand-colour glyphs, Atkinson Hyperlegible Next). His note on the light answers the footer question: the whole site should take the prism light.

**What that settles:**

- The hero restyle as built at `d43ca90` is final (D-27, D-28).
- The prism light is the site's light, not just the hero's. Still amber, and pending conversion: the footer's lantern scene (its lamplight, P-4) and every section below the hero, which also still uses upstream's styling until it moves onto the Lantern layer.

## Sections onto the layer: About, round 1 (2026-11-23)

Tristan chose the next step: move the sections onto the Lantern layer, one per round. About is first (D-29).

**Built:** an opt-in `lantern` prop on `PageSection` and `SectionHeader`; About's header, status plaque, greeting, four highlight panels, facts band, portrait porthole and stack ring, all from the hero's approved parts. About's files are on the anti-drift test's `ON_LAYER` list.

**Fixed before review (W-2):** on phones the wrapped plaque and eyebrow floated their lamps to the middle (now on the first line); the placeholder face's shoulders showed a tilted flat edge inside the porthole as it leaned (now drawn larger and sunk); the first captures missed the facts band, which only fades in when scrolled into view (the capture now scrolls through the section first).

**Verified:** headless at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, no console errors; the title resolves to Young Serif; "facet" absent. The before capture was taken from the last commit with the changes set aside.

**Checks:** types and lint pass. The machine was short of memory all session (the commit charge reached 94 to 98 percent), and the dev server, headless Chromium and the test workers crashed repeatedly. Run one file at a time, 107 of 109 tests pass; the two `navigation-state` failures also fail on the last commit under the same memory pressure (with a third), although all 109 passed there earlier in the day. They are environmental, not this change. Rerun the quick tier once memory allows.

**Checks, settled (later the same day, with memory back):** `scripts/check.ps1 -Tier quick` passes (109 tests). The two `navigation-state` failures were load flakes after all, now shown properly: at `c1624dd` the file passes alone three times out of three, it passes before About as well, and reverting any single About file (even the CSS alone) made no difference. The earlier note above called them environmental before that was proven.

## Sections onto the layer: About approved (2026-11-23)

**Round 1 verdicts (Tristan): all six approved** (the section, the header, the plaque, the highlights, the facts band, the portrait). On the portrait: fine for now, open to change in later design passes. The header was approved with the accent word in plain ink, so it stays plain. D-29 is final for About; the next section is Experience.

## Sections onto the layer: Experience's timeline, round 2 (2026-11-23)

**Scope:** the timeline as it shows on the page (roles and positions). The details modal behind "View details" uses `ModalShell`, which Projects and the CV viewer share, so it moves in its own round. The role scenes are left as they are: they draw the upstream owner's engagements and `REPLACE-BEFORE-PUBLIC.md` already lists them for replacement.

**Built (D-29):** `lantern` props on the shared timeline parts, off by default; Experience opts in, and its text defaults to the body face (`.lh-section`). See D-29 for the parts.

**Fixed before review (W-2):** the role card's art column would have covered the plate's stone edge (the card now pads by the edge); the capture tool missed cards and the scroll-drawn rail, which only appear in view, and repeated the fixed page chrome in a stitch of screens. `tools/review/section.cjs` now makes the window as tall as the section, so it is all in view at once, hides the fixed chrome, and adds one plain screen with the chrome for context.

**Verified:** headless at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, no console errors; Education captured before and after, visually identical (the only pixel differences are sub-pixel text shifts across the whole section, header included, from the capture's scroll position). On wide screens the hero's stack glyphs stay fixed at the screen edges down the whole page; that is existing behaviour, now in brand colours (T1).

**Checks:** `scripts/check.ps1 -Tier quick` passes (109 tests) with the dev server stopped. With it running, the two `navigation-state` tests failed under load again; the file alone passed three times out of three.

**Review page:** the Section Layer Board, round 2 (version 2). Items: `experience-section`, `entry`, `timeline`, `actions`, `positions`.

**Review page moved (2026-11-23):** the board's artifact (https://claude.ai/artifact/EcVfwV7bwFHLcBAKdFrYWC) is in a claude.ai org this account can't reach, so round 2's verdicts can't be read from here. The same page source (`tools/review/pages/section-review.html`, unchanged) and the same seven images, copied from the earlier session's scratch folder rather than recaptured, are now at https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK, still round 2 and with an empty `reviews` collection. Later sections publish there.

**Review page:** https://claude.ai/artifact/EcVfwV7bwFHLcBAKdFrYWC ("Section Layer Board", db collection `reviews`, round 1). Items: `about-section`, `head` (asks about the accent word), `plaque`, `cards`, `facts`, `portrait`. Later sections publish to the same page, each as its own round.

## Sections onto the layer: Experience approved (2026-11-23)

**Round 2 verdicts (Tristan), read from the moved board: all five approved** (the section, the role cards, the timeline, the actions, the positions). On the section: good for now, may be revisited in a future design pass. D-29 is final for Experience's timeline; next is the details window behind "View details" (`ModalShell`, shared with Projects and the CV viewer).

## Sections onto the layer: Experience's details window, round 3 (2026-11-23)

**Scope:** the window behind "View details". `ModalShell`, `ModalHeaderShell` and `CaseStudyBrief` take `lantern`, off by default, so Projects and the CV viewer keep upstream's window until their sections move. Experience's own modal parts (`ExperienceModal`, `ModalHeader`, `ModalContent`, `ModalProjectCard`, `ModalContributions`, `ProjectSourceLink`) are converted outright and join the anti-drift test. The engagement scenes keep upstream's tint (due to be replaced). Opening and closing motion and the phone sheet's swipe to close are unchanged.

**Built (D-29):** see D-29. `CONTRIB_TYPE_COLOR` is gone: contributions and achievements no longer take their own colours.

**Fixed before review (W-2):** the brief's outer box clipped its rows (`overflow: hidden` upstream), hiding the outcome's stone bar; decision markers were round discs, now square.

**Verified:** `tools/review/modal.cjs` (new) at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, the first role and the second (one engagement, no scene); no console errors; the window's clip path is the stepped polygon and its radius 0. The close button is focused when the window opens, as before (upstream showed a blue ring; the layer shows the plate's bone edge); asked on the board.

**Review page:** https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK, round 3 (version 2). Items: `modal-window`, `modal-head` (asks about the focused close button), `modal-card`, `modal-brief`, `modal-groups`.

## Sections onto the layer: Experience's details window approved (2026-11-23)

**Round 3 verdicts (Tristan): all five approved** (the window, the header, the engagement card, the brief, the groups), with no notes. The header was approved with the close button focused on opening and showing the plate's bone edge, so that stays. D-29 is final for Experience, window included; next in page order is Education, which shares the timeline parts.

## Sections onto the layer: Education, round 4 (2026-11-23)

**Scope:** Education switches on the timeline parts Experience already uses (`lantern` on `PageSection`, `TimelineSpine`, `TimelineEntry`, `EntryHeader`, `EntryMeta`, `EntryChipList`, `Disclosure`, `EntryBullets`), with the lilac accent; its three files join the anti-drift test. No shared part changed, so Experience is untouched. No row is current, so every node is a stone lamp.

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, before and after; no console errors.

**Checks:** `scripts/check.ps1 -Tier quick` passes (109 tests). The first run failed the two `navigation-state` tests again, right after the capture runs; the file alone then passed three times out of three and the full rerun passed, the same load flake as before.

**Open question on the board:** the grade (`AnimatedCounter`) still rolls up once in view (still in Reduced). Keep it or show the number still (M-4)?

**Review page:** https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK, round 4 (version 3). Items: `education-section`, `education-card` (asks about the counter), `education-achievements`.

## Sections onto the layer: Education approved (2026-11-23)

**Round 4 verdicts (Tristan): all three approved** (the section, the school card, the achievements toggle). On the grade's counter: keep it as upstream has it, no need to change it unnecessarily, so the roll stays (it holds still in Reduced). D-29 is final for Education; next in page order is Skills.

## Sections onto the layer: Skills, round 5 (2026-11-23)

**Scope:** Skills' upstream motion breaks M-4: each category ran as a marquee rail (`SkillRail`, on the badge rail's loop) and the primary glyphs breathed. On the layer every category is the still, wrapped group upstream used only in Reduced, in Full too; `SkillRail.tsx` and its `.skill-rail` rules in `badge-rail.css` are removed (the badge rail itself stays for Achievements), along with the breathing variants, the rail split and the chip's hover spring (`CHIP_LIFT`). The skills list stays upstream's (REPLACE-BEFORE-PUBLIC already lists it). The five Skills files join the anti-drift test.

**Built (D-29):** see D-29.

**Fixed before review (W-2):** with no rails, the phone section ran to about 5,400 px; phones now take the small chip spacing (`dense`), about 4,000 px. Still long, so it's asked on the board.

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, before (desk) and after; no console errors.

**Open questions on the board:** keep the longer still section or hold long categories behind "Show all"; skills bare (as now, closer to upstream) or each on a small stone plate like the hero's stack tiles.

**Review page:** https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK, round 5 (version 4). Items: `skills-section` (asks about length), `skills-rule`, `skills-chips` (asks about plates).

## Sections onto the layer: Skills approved (2026-11-23)

**Round 5 verdicts (Tristan): all three approved** (the section, the rule, the skills). On length: keep it as it is; phone readers can jump past it with the nav that follows their scroll. On plates: the skills stay bare, closer to upstream. D-29 is final for Skills; next in page order is Projects.

## Sections onto the layer: Projects, round 6 (2026-11-23)

**Scope:** the toolbar, the cards, the open-source block and the project details window (`ModalShell` with `lantern`, as Experience). Not restyled: the cover scenes and the "How it works" demos (drawn content). The twelve Projects files and `projectConstants.ts` join the anti-drift test.

**Built (D-29):** see D-29. Category colours move to the approved Lantern set (C-5, D-15), so each card's category label and its cover's signal (K-2) follow it; `CategoryColors` is now just `accent` (the gradient bar and tinted pills are gone). Removed as the spec requires: the pointer light on card borders (C-2), the card hover lift, the filter pill's spring and the layout spring (M-4; the glide is now a 0.32 s tween), the Live badge's pulse and the terminal caret's blink (M-4), and the rounded inset of the cover reveal. `projects.css` drops every rule that no longer has a user (the old search, card frame, actions, evidence badges, contribution links and copy link).

**Fixed before review (W-2):** a script pass that pruned dead rules also took `.project-card-evidence` (still used); its spacing now lives on the layer.

**Verified:** captures at 1280, 1920 and 400 × 2 (plain screens, the first rows, the top of the open-source block, the window) before and after, no console errors. `section.cjs` can't capture the whole section (it's taller than its 6,000 px cap), and full-page clips show the covers blank because they pause off screen; the board says so.

**Review page:** https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK, round 6 (version 5). Items: `projects-section`, `projects-toolbar`, `projects-cards`, `projects-oss`, `projects-window`.

## Sections onto the layer: Projects round 6 verdicts and the round 7 light (2026-11-23)

**Round 6 verdicts (Tristan):** the toolbar, the cards, the open-source block and the window approved. The section went back with one note: bring back the light that followed the cursor, themed for the site, like the hero's "See projects" button.

**Built (round 7, provisional):** upstream's pointer light, repurposed. `ProjectGrid` again sets `--mx`/`--my` on the card under a mouse pointer, snapped to the 2 px grid; under `:hover` (fine pointers, not Reduced) the card's own background, which shows only as its 2 px stone edge, becomes hard bands of the glass colours round the pointer (lilac core 36 px, cyan to 96 px, violet to 168 px) over the stone. The face stays stone, so nothing glows past the edge. Verified headless with a real mouse at three spots on a card at 1 × and 2 ×; in Reduced the computed background has no gradient; no console errors.

**Rules it needs (asked on the board):** C-2 and M-4 each gain one exception, the card edge light under a mouse pointer. Without approval the light goes back out.

**Review page:** https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK, round 7 (version 6). Items: `projects-light` (asks stronger or softer), `projects-light-rules`.

## Sections onto the layer: Projects approved (2026-11-23)

**Round 7 verdicts (Tristan): both approved.** The edge light: fine for now; he'd need to see it in motion to be certain, so a short clip (a pointer looping round a card and across the row, recorded headless) went to him in the session, not into git. The rule changes: approved, so C-2 and M-4 now carry the card edge light exception. D-29 is final for Projects; next in page order is Achievements.

**Edge light withdrawn (2026-11-23):** after the clip, Tristan asked for the card edge light and its spec exception to be reverted. `ProjectGrid` no longer tracks the pointer, the `.lh-project:hover` light is gone from `lantern.css`, and C-2 and M-4 are back to their round 6 wording. The cards have no pointer light. D-29 stays final for Projects; next is Achievements.

## Sections onto the layer: Achievements, round 8 (2026-11-23)

**Built (D-29):** the section opts into `lantern`; the three subheadings are `.lh-subhead` with stone count tags; certification badges no longer float or spring (M-4), the level is a stone tag and the expiry muted mono (bone when past or within 90 days, instead of red and amber); learning badges are always the still wrapped grid (no rail, M-4), so `BadgeRail.tsx` and `badge-rail.css` are removed; badge names are 12 px mono (T-1) and the name tip is a flat stone label; competition rows have stone rules, the placing in Young Serif and bone with no medal colours, and no hover light or slide. Badge art is unchanged. The seven files join the anti-drift test.

**Fixed before review (W-2):** results with no placing showed upstream's round "•" glyph in Young Serif; they now take `.lh-result-marker`, a 6 px muted square, like the layer's other markers.

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, before (`19c17a5`, served from a temporary worktree on port 3218 with `BASE`) and after, plus 2× close-ups of the three groups and a hovered learning badge; no console errors. `section.cjs` now waits until the section has stayed at the top for three checks (lazy sections above it mount late and pushed Achievements off screen at 1280) and grows the tall window with the section. Two dev servers sharing `node_modules/.vite` through a junction reload each other, so stop one while the other captures.

**Checks:** `scripts/check.ps1 -Tier quick` passes (109 tests).

**Open questions on the board:** on phones the still learning grid makes the section about 2,800 px (the rail was about 2,000): keep it or show one row behind "Show all"? The badge name tip (upstream's, for names the rail cut off) now repeats a name shown in full and covers the badge's lower edge: keep it or show it only when a name is cut off?

**Review page moved again:** https://claude.ai/artifact/QZqESQwxQzme9zVYaZCwqK can't be read from this account ("not found"), so round 8 is on a new private board, https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2 (same page source, `db`, collection `reviews`, round 8, empty at publish). Items: `achievements-section` (asks about phone length), `achievements-certs`, `achievements-learning` (asks about the name tip), `achievements-competitions`. Later sections publish there.

## Sections onto the layer: Achievements approved (2026-11-23)

**Round 8 verdicts (Tristan), read from https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2: all four approved** (the section, the certifications, the learning badges, the competition results). On phone length: show "Show all" on phones. On the name tip: show it only when a name is cut off.

**Built:** on phones the learning grid shows its first six badges (three rows of two) and a violet-edged stone "Show all 16" (`.lh-badges-more`, copy in `sections.json` under `achievements.badges`), which becomes "Show less" and holds its place when collapsing (News's `useScrollAnchor`); desk and tablet show every badge with no button. The section is about 2,300 px on a phone collapsed (2,850 open), near the old rail's 2,000. The name tip renders only when the clamped name overflows its lines (`useNameCut`, re-measured on resize and once fonts load), for certifications and learning badges; no placeholder name is cut today, so no tip shows.

**Verified:** headless at 400 × 860 at 2× (6 badges and "Show all 16", aria-expanded false; 16 and "Show less" after the click; collapsing keeps the button at the same height on screen) and 1280 × 800 at 2× (no button, no tips; a name lengthened in place gains its tip, which shows on hover; a name that fits only brightens); no console errors. `scripts/check.ps1 -Tier quick` passes (109 tests).

D-29 is final for Achievements; next in page order is Services (Focus Areas).

## Sections onto the layer: Services (Focus Areas), round 9 (2026-11-23)

**Scope:** the seven focus-area cards. Not restyled: the scenes' drawing and timing (drawn content, as the project covers), including their green check marks and status lights. `Services.tsx`, `ServiceCard.tsx` and `servicesConstants.ts` join the anti-drift test.

**Built (D-29):** the section opts into `lantern`. Each card is a stone plate (`.lh-plate.lh-service`, stacked on phones with `.is-stacked`) with its scene on the night behind a stone rule (`.lh-service-art`); `GlassCard` is gone from Services, so there is no pointer tilt, hover lift or border shift (M-4), and the glow behind each scene (`service-art-light`) is removed (C-2); the faint dot lattice stays. Titles in Young Serif with the icon on a small stone tile (`.lh-panel-icon`), the points in the body face, muted, with 4 px muted square markers; "Ask me about this" is the lilac text action (`.lh-card-link`) without the arrow's hover nudge. The scenes' signal moves from upstream's three cycling blues (`accentFor`, removed) to one tone, `SCENE_SIGNAL`, window blue `#7fa3d4` from the Lantern set (asked on the board).

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, before and after, plus 2× close-ups of the lead card and a paired card, hovered and with the action focused (the card's transform stays `none`; clip path stepped, radius 0, title Young Serif, action lilac); no console errors. The section is about 1,490 px at 1280 (was 1,370) and 3,680 px on a phone (was 3,450). `section.cjs` lets the tall window grow up to six times (the first phone capture stopped short). `scripts/check.ps1 -Tier quick` passes (109 tests).

**Open question on the board:** the scenes' signal: one window blue, the light's lilac, or stone and bone only.

**Review page:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2, round 9 (version 2). Items: `services-section`, `services-cards`, `services-scenes` (asks about the signal colour).

## Sections onto the layer: Services approved (2026-11-23)

**Round 9 verdicts (Tristan): all three approved** (the section, the cards, the scenes). On the scenes' signal: the light's lilac. `SCENE_SIGNAL` is now `LANTERN.lilac`; checked at 1280 with close-ups (no console errors) and `scripts/check.ps1 -Tier quick` passes (109 tests). D-29 is final for Services; next in page order is Stats.

## Sections onto the layer: Stats, round 10 (2026-11-23)

**Scope:** the number band (five groups of tiles), the coding platform cards, the contribution heatmap, the rating chart and the share bars. Not changed: the figures' drawing (`tileFigures.ts`), the counters' roll (kept, as Education's), the heatmap's one-off diagonal reveal, and the placeholder data (REPLACE-BEFORE-PUBLIC). Ten Stats files join the anti-drift test (`ContributionCalendar.tsx` is styled from `lantern.css` only).

**Built (D-29):** the section opts into `lantern`. Tiles are stone plates (`.lh-stat`), the number in Young Serif and bone (`.lh-stat-value` over `AnimatedCounter`), the caption mono 12 px sentence case (`CAPTION_STYLE`), the note in the body face; the group headings and the profiles heading are `.lh-subhead`. Platform cards are stone plates (`.lh-profile`), the platform name in bone, meta in mono, View the lilac text action; the two compact cards are stone links (`.lh-profile-link`: no lift, the plate's own hover and bone focus edge, no GfG green or HackerRank blue). Every drawn signal is the light's lilac at strengths (Tristan's round 9 pick for drawn signals): tile figures (`FIGURE_TONES`), language and difficulty bars (`LANGUAGE_SHADES`, `DIFFICULTY_SHADES`), the rating line, and the heatmap's four levels (`color-mix` with the panel), cells square; tracks and gridlines are stone. The figures' pop no longer overshoots (`backOut` to the cinematic ease, M-4); the heatmap's loading pulse is off; the date picker and the day tip are flat stone. The rating peak label is sentence case ("Peak {rating}" in `personal.json`).

**Fixed before review (W-2):** the compact cards' caption first used the one-line header style and was cut off on phones; it now wraps (`.lh-profile-caption`).

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, after, and before from a temporary worktree of `b73e67d` (the first before pass overlapped the first edit, so it was redone clean), plus 2× close-ups (a tile group, the GitHub card, LeetCode with the compact cards, a compact card focused): compact card hover edge `--lh-line-hi`, focus edge bone, transform none; numbers Young Serif in bone; the top heatmap level lilac with radius 0; no console errors. About 2,760 px at 1280 (was 2,640) and 3,730 px on a phone (was 3,600). `scripts/check.ps1 -Tier quick` passes (109 tests).

**Open question on the board:** the heatmap in lilac (as built) or GitHub's own greens.

**Review page:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2, round 10 (version 3). Items: `stats-section`, `stats-tiles`, `stats-github` (asks about the heatmap colour), `stats-cards`.

## Sections onto the layer: Stats approved (2026-11-23)

**Round 10 verdicts (Tristan): all four approved** (the section, the tiles, the GitHub card, LeetCode and the small cards). On the heatmap: GitHub's greens. The lilac level overrides are removed from `lantern.css`, so `calendar.css`'s greens apply again; cells stay square and empty days stay stone (`--lh-line`). Checked at 1280 at 2× (top level `#39d353`, radius 0, no console errors); `scripts/check.ps1 -Tier quick` passes (109 tests). D-29 is final for Stats; next in page order is News.

## Sections onto the layer: News, round 11 (2026-11-23)

**Scope:** the type filters, the year groups, the commit rail and rows, and "Show all". Not changed: the list's filter and expand motion (quick fades and position tweens, still in Reduced), the scroll anchor, the hashes, and the placeholder items. `News.tsx`, `NewsFilters.tsx`, `NewsRow.tsx` and `newsTypes.ts` join the anti-drift test.

**Built (D-29):** the section opts into `lantern`. The filters are Projects' stone chips (`.lh-plate.lh-chip.lh-filter`, counts in `.lh-filter-count`), a little tighter under `.lh-news` (13 px, 10 px padding) so all eight hold one row at the narrow width; the sliding pill (`layoutId` spring) and the press shrink are gone (M-4). Years are `.lh-subhead`. The rail is `--lh-line-hi`; nodes are square with no ring: muted for normal items, 10 px bone for major, hollow for minor; they fade in with a 0.25 s cinematic ease instead of a spring, and no longer grow on hover or focus. Linked rows get a `--lh-panel` face on hover and a bone ring on focus, with no slide; the arrow is lilac with no nudge; date and hash in mono, muted. The per-type blues (`tone`, `--news-tone`) are removed: icons are one muted tone. "Show all" is `.lh-plate.lh-btn.lh-btn-sm`.

**Fixed before review (W-2):** the chips first kept upstream's `news-chip` class, whose rounded border would have won over the plate (news.css loads later); a `:is()` with a pseudo-element would have dropped the focus rule; at Projects' size the eighth chip wrapped alone onto a second row.

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, before (no edits yet) and after, plus 2× close-ups (chips with All and with Launches chosen, rows with one hovered, a row focused): one chip row at 1280; row hover face `rgb(20, 27, 40)` and transform none; nodes square; no console errors. Height about 750 px at 1280 and 890 px on a phone, as before. `scripts/check.ps1 -Tier quick` passes (109 tests).

**Open question on the board:** keep the type icons (now one stone tone) or drop them.

**Review page:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2, round 11 (version 4). Items: `news-section`, `news-filters`, `news-rows` (asks about the icons).

## Sections onto the layer: News approved (2026-11-23)

**Round 11 verdicts (Tristan): all three approved** (the section, the filters, the rail and rows). On the type icons: keep them, in the one stone tone. No code change. D-29 is final for News; the last section in page order is Contact.

## Sections onto the layer: Contact, round 12 (2026-11-23)

**Scope:** the contact links, the vCard link, the form, its sending and sent states, and the error toast (`Toast`, used only here). Not changed: the send itself (still the local stand-in, `TODO(R-contact)`; nothing leaves the page), the form logic, the push log's timing, and the placeholder handles. Contact's four components, `contactConstants.ts` and `Toast.tsx` join the anti-drift test.

**Built (D-29):** the section opts into `lantern` (the header's italic "talk" reads as plain ink, as About's did). Each contact link is a stone card (`.lh-contact`) with its icon on a small stone tile, title in mono, value in bone, the cue lilac; no lift spring, icon spin, arrow nudge or blue side rule. LinkedIn, Instagram and GitHub keep their brand colour on the glyph only (T1, as the hero's stack tiles); email and the calendar are stone (`contactConstants` keeps one `tone` per icon). "Save contact card" is a lilac text action (`.lh-card-link`). The form is a stone plate (`.lh-form`): mono labels in sentence case, fields on the night with a 2 px stone edge that lights lilac while typing and no drawn underline, errors in peach (`.lh-form-error`); Send is the full-width violet-edged stone action with no press shrink or arrow nudge, its loading mark a small stone square turning with one bone side (still in Reduced, by the global rule). The sent state is the same plate: the push log a stone box (prompt lilac, done line cyan), the check cyan and settling with a tween instead of a spring, the heading Young Serif, "Send another message" the stone action. The toast is a flat stone plate with no blur, halo or rounding, its icon cyan for success and peach for an error, a tween instead of a spring.

**Fixed before review (W-2):** the sending mark first had a transparent side and read as a broken square.

**Verified:** `tools/review/section.cjs` at 1280 × 800, 1920 × 1080 and 400 × 860 at 2×, before (no edits yet) and after, plus 2× states on localhost with test values only: a card hovered (edge `--lh-line-hi`, transform none), the email field focused (edge lilac), an address the site's pattern refuses (field error and toast), sending, and sent; no request left localhost; no console errors. Height unchanged (about 850 px at 1280, 1,230 px on a phone). `scripts/check.ps1 -Tier quick` passes (109 tests).

**Open question on the board:** brand colours on the three network glyphs, or every contact icon in stone.

**Review page:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2, round 12 (version 5). Items: `contact-section` (asks about the glyph colours), `contact-form`, `contact-sent`.

## Sections onto the layer: Contact round 12 verdicts and round 13 (2026-11-23)

**Round 12 verdicts (Tristan):** the section and the sent state approved; on the glyphs, keep the brand colours on the three networks, the same as the hero's stack tiles. The form went back with one note: no need for a toast, the message already says it under the field.

**Built (round 13):** `sendReducer` toasts only an error with no field (`toast: !event.field`), so the email error shows under its field alone and a failed or timed-out send still toasts. `src/__tests__/send-state.test.ts` (new) covers both and the edit that clears a field error, since the local stand-in never fails.

**Verified:** the refused-address state at 1280 at 2× shows the field error and no toast (`.lh-toast` count 0); hover, focus and sent unchanged; no request left localhost; no console errors. `scripts/check.ps1 -Tier quick` passes (112 tests).

**Review page:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2, round 13 (version 6). Item: `contact-form`.

## Sections onto the layer: Contact approved, every section done (2026-11-23)

**Round 13 verdict (Tristan): approved** (the email error under its field, no toast). D-29 is final for Contact, so every page section from About to Contact is on the Lantern layer. Still off it: the shared chrome (the More menu's panel, the mobile menu, the command palette), the footer's lantern scene (still amber, C-1), the CV viewer (`CvViewerModal`, `CvDocument`) and the sections' loading and error fallback (`DeferredSection`), which still use upstream's global `btn-*` classes.

## Shared chrome onto the layer: the menus and the palette, round 14 (2026-11-23)

**Scope:** the More menu's panel (`NavMoreMenu`), the phone menu (`MobileMenu`) and the command palette (`CommandPalette`), chosen by Tristan after Contact. Not changed: their behaviour (open and close rules, focus trap, scroll lock, Escape order, cmdk), the nav bar itself (already on the layer), and the palette's commands. The three files join the anti-drift test.

**Built (D-29):** More: the panel is `.lh-plate.lh-menu` (no shadow, rounding or `GLASS_BORDER`), fading down 4 px instead of growing; rows (`.nav-more-item` under `.lh-menu`) get a `--lh-panel-hi` face on hover and when current, a bone ring on focus, no press shrink; the trigger loses its tap shrink. Phone menu: `.lh-mobile-menu` (the night behind a 2 px stone edge, no shadow) over `.lh-scrim`; it slides in with a 0.26 s cinematic tween instead of a spring, rows fade in without sliding; rows are square with a stone face when current or hovered, the current number cyan, arrows lilac; its close button is `.lh-plate.lh-icon`. Palette: `palette lh-plate lh-palette` over `palette-overlay lh-scrim` (no blur); `.lh-plate.lh-palette` keeps `position: fixed` and restates border, rounding and background, since `command-palette.css` loads later; prompt and selected command lilac, selected row `--lh-panel-hi`, group headings sentence case, the esc key a stone tag.

**Verified:** `tools/review/chrome.cjs` (new) before (no edits yet) and after: the More menu at 1280 with a row hovered, the palette at 1280 with a row selected and after typing, the phone menu and palette at 400, all at 2×; no console errors. `scripts/check.ps1 -Tier quick` passes (112 tests).

**Open questions on the board:** the phone menu's second close button (keep both, as upstream, or drop the panel's); the scroll progress bar, still upstream's blue (move it next or leave it).

**Review page:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2, round 14 (version 7). Items: `chrome-more`, `chrome-mobile` (asks about the close buttons), `chrome-palette` (asks about the progress bar).

## Shared chrome: round 14 verdicts (2026-11-23)

**Round 14 verdicts (Tristan):** the More menu approved. The phone menu approved with a change: drop the close button inside the panel and move everything up into its space. The command palette went back: change it entirely as a concept and make the site's own search bar, consistent with the prismatic, RPG feel. The progress bar question had no answer, so the bar is left as it is.

**Built:** the panel's close button is gone (the nav's own menu button, which turns into an X, still closes it, as do Escape and a tap on the ink); the rows start 12 px under the top. The now unused `nav.menu_dismiss` copy is removed from `ui.json`, its type and `validate-data.js`. Focus lands on Home when the menu opens.

**Fixed:** `tools/review/chrome.cjs` (round 14) declared a function named `open`, which ESLint rejects as a redeclared global, so the quick check after `4ea0bb3` failed lint; it is now `openPage`.

**Verified:** `chrome.cjs` at 400 at 2×: the rows start under the nav, focus on Home, Escape closes; no console errors. `scripts/check.ps1 -Tier quick` passes (112 tests). D-29 is final for the More menu and the phone menu; the palette waits for a new concept.

## Shared chrome: round 15, the search (2026-11-24)

**Options, live:** three directions for a search of the site's own, replacing the command palette. All three search the palette's real commands, keep Ctrl K and the stone plate, and light the chosen result with the prism.

- **A · Waystone:** fast travel. "Where to?" under a lantern; results under Places, Deeds, Lore, Works and Elsewhere; a cyan lamp marks where you are; the chosen row takes the prism edge and says "Travel".
- **B · Spellbook:** commands as spell cards with a rune tile and a key letter, under page tabs (Tab turns the page); Enter casts.
- **C · Command window:** a classic RPG menu: double stone frame, categories left, entries right, a pointer on the chosen entry and a description box below.
- **Rule question (`search-prism`):** C-1 keeps the prism for the main action alone; the open search hides the hero, so each direction lights its chosen result with the prism. Approving adds that one exception to C-1; otherwise the chosen result takes a stone action's lilac edge.

**Verified:** the board, opened headless at desk and phone width: each demo renders, filters as you type, moves the selection and confirms on Enter, with exactly one prism element lit and no page errors.

**Review page moved again:** https://claude.ai/artifact/JBuY6YAuV7jfWQoCJhrMd2 can't be read from this account ("not found"), so round 15 is on a new private board, https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s (version 1). Items: `search-a`, `search-b`, `search-c` (approve one), `search-prism`. Nothing in `src/` changes until a direction is approved.

## Shared chrome: round 15 verdicts and round 16, the search (2026-11-24)

**Round 15 verdicts (Tristan):** C, the command window, approved ("menu looks good"), with one note: keep the wording consistent with the rest of the site; no renaming to things like Deeds or Lore, and (clarified in the session) no shell commands either, since the window no longer looks like a terminal. The prism rule (`search-prism`) approved, so C-1 gains its one exception. A and B had no verdict and are dropped.

**Built:** the palette is now the command window (`CommandPalette.tsx`, `command-palette.css` for layout, `lantern.css` for the look). One stone plate over the ink, a double stone frame inside; the field (`›`, "Search the site", an `esc` tag), the lists on the left (Go to, Actions, Under the hood, Projects, Elsewhere: the palette's own group names) with a stone pointer on the chosen one, the entries on the right, and a description box for the chosen entry (its label in Young Serif, one plain line under it), with a key line under the frame (hidden on touch screens). ←/→ switch lists while the field is empty; typing searches every list at once (labels and keywords, never internal ids) and the lists go unmarked; a click on a list switches to it and keeps focus in the field; each opening starts on Go to with an empty field, scrolled to the top. The chosen entry's pointer carries the prism bands (C-1's exception, now in STYLE-SPEC), drifting slowly, still in Reduced.

**Wording:** every row is plain site copy in `ui.json` `palette` (`label`, `detail`, `keywords`): "Top of the page", the nav's section names with "Section 02 · Where I've worked" from each section's subtitle, "Copy email", "Download the CV", "Book a call", "Calm the animations", "Show the build notes", "Index for AI agents", "This page as Markdown", "News feed", "Save contact card", project titles ("Open the source on GitHub.") and profile names (their address). The nav button's name is "Search the site". `prompt` stays for the contact form's push log. Types and `validate-data.js` follow.

**Verified:** headless at 1280 and 400 (2×) against the dev server: focus stays in the field, exactly one prism pointer lit, ←/→ and clicks switch lists, "pro" finds Projects first, a miss shows "Nothing matches that." with no pointer, reopening resets, the window fits 400 px with each list name on one line, no console errors. `navigation-state.test.tsx` now opens "Search the site" and picks "About". `scripts/check.ps1 -Tier quick` passes (112 tests) three runs in a row; two earlier runs failed in the unit tests and passed on rerun with no change, a flake not yet traced.

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 16 (version 2). Items: `search-window`, `search-find`, `search-phone`, `search-words`.

## Round 16 verdicts and round 17: two columns, and nothing scrolls sideways (2026-11-24)

**Round 16 verdicts (Tristan):** searching, the phone layout and the wording approved. The window went back with two notes: a list with many items should run in two columns, left to right then top to bottom, so names don't need much scrolling; and nothing on the site may ever scroll sideways: if something doesn't fit, change its layout, length or size, or the size of its field.

**Built, the window:** a list of more than six entries (`GRID_FROM`) takes two columns where the entries column is at least 360 px wide (a container query: desks yes, phones keep one column). While browsing, ↑/↓ step a row and ←/→ step across, then on to the previous or next list past the edge; in one column ←/→ switch lists as before. While typing, ←/→ stay with the caret and ↑/↓ follow the results in reading order. A label too long for its column wraps; nothing is cut off with an ellipsis.

**Built, the rule (S-6 in STYLE-SPEC):** the site had three sideways scrollers, all fixed:

- the News filter chips on phones scrolled in a row with a hidden scrollbar; they now wrap onto more rows;
- the Stats heatmap kept an 11 px cell and scrolled the year inside the card on phones; it now draws only the newest weeks that fit at that size (`fitWeeks` in `calendarData.ts`: the full year on desks, about 20 weeks on a 375 px phone), and the day picker still reaches the whole year;
- the CV viewer's page view zoomed to 125 % and 150 % and panned sideways; zoom is now 60, 80 and 100 % of the viewer's width (80 % to start on desks, 100 % on phones), with "Open the PDF in a new tab" for a larger read.

**Guarded:** `no-sideways-scroll.test.ts` fails on any horizontal scroller in the site's CSS, inline styles or class names (CSS modules aside: only upstream's `MakerMark.module.css`). `tools/review/sideways.cjs` sweeps the live page at 320, 375, 400, 768, 1024 and 1280 with the search open too, for sideways scrollers, page overflow and content cut off past the right edge.

**Verified:** the sweep is clean at all six widths (no scroller, no page overflow, nothing cut off, no errors). Headless at 1280: Go to and Projects in two columns of 213 px, the walk ↓ → ↓ ← ↑ lands where it should, → at the right edge goes to Actions; at 375 one column. The heatmap holds 136 cells at 11 px inside the card at 375; the chips wrap to three rows. `contribution-calendar.test.tsx` and `cv-viewer.test.tsx` follow the new behaviour. The quick check's flake was `navigation-state.test.tsx` waiting 1 s for the lazy search chunk; it now waits up to 5 s, and `scripts/check.ps1 -Tier quick` passes three runs in a row (116 tests).

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 17 (version 3). Items: `search-grid`, `sideways-heatmap`, `sideways-news`, `sideways-cv` (no capture; to try in the viewer).

## Round 17 verdicts and round 18: plain names, and the year on a phone (2026-11-24)

**Round 17 verdicts (Tristan):** the CV zoom and the News filters approved. The search went back: two-column lists should run top to bottom, then left to right; sections need a visible line between them and their contents (Projects and a project); "Top of the page" (the hero should be "Home" if anything), Copy email and This page as Markdown come out; Actions, Under the hood and Elsewhere get clearer names; names stay one or two words or match their on-site counterparts, because renaming things after the theme conflicts with keeping the theme a backdrop. The heatmap: fine, but is something else better on phones for parts that are more trouble than help there?

**Built, the search:** two-column lists are column-major (`--rows`, half the count rounded up, `grid-auto-flow: column`). ↑/↓ follow that order (down a column, then the top of the next); ←/→ jump to the same row in the other column, and past the edge to the previous or next list. The lists are Go to (the ten sections), Shortcuts (Download CV, Save contact card, and Schedule a Chat when a cal.com link exists), Settings ("Reduced motion"/"Full motion" from the motion switch's own copy, "How it's built" from the nav), Feeds (llms.txt, RSS feed), Projects, Profiles; home, email and markdown rows are gone from `ui.json`, its type and `validate-data.js`. While typing, each list's matches sit under its name on a stone rule (`.lh-window-group`), lists ordered by their best match; matching is word-start (each typed word must start a word of the name or keywords, the name ranking first) instead of cmdk's scattered-letter score, so "rss" finds only the RSS feed. The window does its own matching (`shouldFilter={false}`) so each list's count is known for the columns.

**Rule:** T-4 in STYLE-SPEC: names are one or two words or the same thing's on-site name; the theme never renames things.

**Options, the heatmap on phones:** A · Months (twelve lilac bars, tap for a month's total), B · Numbers (four tiles: this year, current streak, longest streak, busiest month; the last two would need computing), C · Recent weeks (the last eight weeks, cells big enough to tap). Live on the board with sample numbers. Desks keep the full year. The board also asks whether any other part is more trouble than help on a phone.

**Verified:** headless at 1280: Go to in two columns of five rows, the walk About ↓ Experience ↓ Education → Stats ↓ News ← Skills ← Profiles; "pro" gives Go to (Projects) then Projects (eleven, two columns); "rss" gives Feeds (RSS feed) alone; a miss shows the empty line with no pointer; at 375 one column. The three mocks render and respond to taps with no page errors. `scripts/check.ps1 -Tier quick` passes (116 tests).

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 18 (version 4). Items: `search-order`, `search-names`, `search-groups`, `heat-months`, `heat-numbers`, `heat-recent` (approve one), `phone-others`.

## Round 18 verdicts and round 19: the year on a phone, built (2026-11-24)

**Round 18 verdicts (Tristan):** the search's order, names and grouped results approved, so D-29 is final for the search (now in STYLE-SPEC D-29). For the heatmap on phones, B · Numbers approved. Nothing else on a phone needs the same treatment for now.

**Built:** on phones (`useBreakpoint().isMobile`) the GitHub card's heatmap is four number tiles (`.lh-plate.lh-stat.cal-tile` in a two-column `dl.cal-tiles`, value over label), no chart, no legend and no day picker. Desks keep the full-year heatmap; tablet widths keep the newest weeks that fit (round 17). One change from the mock: the card's synced headline already shows total contributions and the longest streak, and the heatmap is meant to add only what the headline lacks, so the tiles are current streak, active days, best day (with its date) and busiest month (with its year, since a year can hold the same month twice), not "this year" and "longest streak" again. `summarize()` gains `activeDays`, `bestDay` and `busiestMonth`; `formatTiles()` words them; the copy is in `personal.json` (`active_days`, `best_day`, `best_day_on`, `busiest_month`), typed and validated.

**Fixed on the way:** on phones the headline's "Contributions" label split mid-word ("Contribution / s"); the headline's columns now size to their words on phones and labels wrap only between words.

**Verified:** headless at 375 (four tiles, no grid, card inside the width), 800 (332 cells, the weeks that fit) and 1280 (the full year, 365 cells), no console errors; `tools/review/sideways.cjs` clean at all six widths. New tests: the summary maths and tile wording (`calendarData.test.ts`) and the phone view (`contribution-calendar.test.tsx`, now under `BreakpointProvider`). `scripts/check.ps1 -Tier quick` passes (118 tests).

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 19 (version 5). Items: `heat-tiles`, `heat-tiles-swap` (the two swapped tiles).

## Round 19 verdicts (2026-11-24)

**Round 19 verdicts (Tristan):** both approved: the GitHub card's four tiles on phones, and the swap to active days and best day, so the card never repeats its headline. D-29 is final for Stats on phones. Tristan asked what the dated dropdown under the desk heatmap opens: it is the heatmap's day picker (a native select of all 365 days; choosing one shows that day's count beside it and outlines the day in the grid). It is the keyboard and screen-reader route to the heatmap, whose cells only answer a pointer; it is unchanged pending his call.

## Round 19: the day picker goes (2026-11-24)

**Tristan:** remove the heatmap's day picker entirely; a 365-day list is a UX nightmare and nobody will miss it. Devise a better way after the site is live; until then, no absurd or inconvenient dropdowns.

**Done:** the picker (a native select of every day, with the chosen day's count beside it and its outline in the grid) is gone from `ContributionCalendar.tsx`, with its state, its selected-day outline and its styles (`calendar.css`, `lantern.css`). The heatmap stays one image to screen readers, described by its summary ("Daily GitHub contributions over the last year. Current streak 3 days."); a pointer still gets each day's tip. It was the site's only dropdown. **S-7** in STYLE-SPEC: no dropdown lists (chips for a short choice, search for a long one); `no-dropdowns.test.ts` fails on a `<select>` or `<datalist>`.

**Verified:** `contribution-calendar.test.tsx` now checks there is no dropdown and that the heatmap reads as one described image; tips on hover and tap are unchanged. `scripts/check.ps1 -Tier quick` passes (120 tests).

## Round 20: the CV viewer onto the Lantern layer (2026-11-24)

**Asked (Tristan):** of what is still off the layer (the footer, the CV viewer, the build notes, the jargon tooltips, Back to top, the scroll progress bar, the loading and error fallbacks), the CV viewer next.

**Built (D-29):** the viewer takes `lantern` on `ModalShell` and `ModalHeaderShell`, so it is the details window: one stone plate over the ink with no blur, a sticky header with the document icon on a stone tile and "Curriculum Vitae" in Young Serif, a stone icon close. The toolbar sits on a stone rule: Web and PDF are stone chips (`.lh-filter`, the chosen one lit lilac on a raised face, as the News filters); the version or page count in mono; zoom out and in and "Open the PDF" are stone icon buttons (`.lh-icon`, a disabled one dims to stone); Download is the violet-edged stone action (`.lh-btn-sm`). Every control is 44 px on touch. The CV itself stays paper: the web sheet and the PDF page images keep the document's white and type, squared (no radius, no shadow) on a stone edge. The fallback when the CV can't load is muted body text over the same stone action. Upstream's `btn-primary`, `btn-outline`, blue and rounded toggle are gone from the viewer.

**Verified:** headless at 1280 and 375 (2×), both views, before and after, no console errors. `scripts/check.ps1 -Tier quick` passes (120 tests); one run before it died on worker crashes from the machine's memory pressure, not on a test.

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 20 (version 6). Items: `cv-window`, `cv-phone`, `cv-paper` (asks whether the CV stays paper).

**Round 20 verdicts (Tristan):** the window, the phone view and keeping the CV paper all approved, so D-29 is final for the CV viewer. One fix, approved in advance: on phones Download read "PDF" beside the PDF chip, and the download arrow already says what it does, so it is now the arrow alone on a square stone action (`.lh-cv-download-icon`, named "Download PDF" for screen readers); `cv.download_short` is gone from `ui.json`, its type and `validate-data.js`. Checked headless at 375 and 1280; `scripts/check.ps1 -Tier quick` passes (120 tests).

## Round 21: the footer onto the Lantern layer (2026-11-24)

**Asked (Tristan):** the footer next.

**Built (D-29):** around the scenes, under `.lh-footer` in `lantern.css`:

- the scene switcher: its name in sentence-case mono (T-1), square stone arrows, square marks, the chosen one lilac, no spring;
- the end line in Young Serif; "email" in plain ink, as the section headers' accent words (C-2), under its hand-drawn line in lilac;
- hold to copy (desks) and slide to email (phones): squared stone controls with stepped corners, a real stone border so a scene's landing can still light it (`FooterStage`'s light is now lilac, was blue); the copy ring lilac on a stone track; the slide's knob the violet-edged stone action, its fill a flat lilac tint;
- the social icons: the hero's stone plates (`lh-plate lh-icon`), the glyph brightening to bone, no lift, spring or press shrink (M-4);
- the legal lines muted, the copyright in bone; the GPL credit unchanged in place (it must stay visible);
- the Konami easter egg: a stone plaque (`lh-pill`), no scale-up.

**The lantern scene takes the prism light** (D-28; Tristan in hero round 4: the whole site takes it). The lantern's glass is the hero's `prism` set (a flicker dims it to violet); the pool shades from cyan at the heart through violet to peach at the rim, as the hero's pool does (`relight` takes the light's hue per level); the wet-floor glints are cyan. The art itself (arcade, figure, bench, mug, rain) is unchanged.

**Not touched:** the other four scenes (Rooftop, Rush Hour, Pictionary, Carousel) are upstream's, one in a different art style; the board asks what to do with them.

**Verified:** headless at 1280 (all five scenes) and 375 (lantern), before and after, no console errors. `sprite-player.test.ts` now checks the pool is lit cyan. `scripts/check.ps1 -Tier quick` passes (120 tests).

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 21 (version 7). Items: `footer-chrome`, `footer-phone`, `footer-light`, `footer-scenes` (asks about the other four).

## Round 21 verdicts and round 22: lantern only, and "email" in the prism (2026-11-24)

**Round 21 verdicts (Tristan):** the footer chrome, the phone view, the lantern's prism light and lantern-only for launch all approved, so D-29 is final for the footer. One note on the chrome: give the end line's point, "email", the font and style of the hero's "See projects" button.

**Built:**

- "email" is set like the main action: the button face (Atkinson Hyperlegible Next at 650) with the prism's colours blended softly through its letters (cyan, lilac, violet, peach, white), drifting slowly; still in Reduced; lilac where text clipping isn't supported. Not a button-shaped plate: a word that looks like a button and doesn't click would mislead. Its hand-drawn underline stays lilac. C-1 gains its second exception (STYLE-SPEC). A first pass used the pointer's hard bands, which cut letters in two; the soft blend replaced it before review.
- Lantern only: the Rooftop, Rush Hour, Pictionary and Carousel scenes are gone, with the shared footer `cast` they used (upstream's footer cast, which the fork rules bar anyway), their art in `src/assets/footer/` (upstream's cast strips and the rooftop and street backdrops; their rows leave REPLACE-BEFORE-PUBLIC), the scene switcher (`VariantSwitcher`, the footer's only user), the stage's sideways swipe, the stored scene choice, and their copy in `ui.json`, its types and `validate-data.js` (the Pictionary doodle check included). The scene contract (`scenes/types.ts`, the lazy registry) stays, with `lantern` its only id, so a redrawn scene can join later.
- The footer is shorter without the switcher: 525 px at 768 px and wider, 612 px at 375; the placeholder in `index.css` holds those.

**Verified:** headless at 1280, 1024 and 375: no switcher, the lantern on stage, "email" in the button face with the clipped prism, no console errors; `tools/review/sideways.cjs` clean at all six widths; `scripts/check.ps1 -Tier quick` passes (120 tests).

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 22 (version 8). Items: `footer-email`, `footer-lantern-only`.

**Round 22 verdicts (Tristan):** both approved ("email" in the button face with the soft prism blend; lantern only). The footer is final. Still off the Lantern layer: Back to top, the scroll progress bar, the jargon tooltips, the "How it's built" notes, and the loading and error fallbacks.

## Round 23: the small pieces onto the Lantern layer (2026-11-24)

**Asked (Tristan):** the small pieces next (everything left off the layer after the footer).

**Built (D-29):**

- **Back to top:** a stone icon plate (`lh-plate lh-icon`), the twin of the motion control in the other corner; it fades in and out, no lift, scale, glass or shadow (M-4).
- **Scroll progress bar:** a 2 px line in the light's lilac, following the scroll exactly (the spring is gone, M-4).
- **Jargon tooltips** (`gloss.css`): the dotted underline in stone, the term lilac while open or hovered; the card a stone plate, no radius or shadow, the term in Young Serif over muted body text. The current placeholder copy contains no glossary terms, so no tooltip shows on the site until real copy arrives.
- **"How it's built" notes** (`annotations.css`): square stone pins edged in lilac, lit lilac when open; the ping ring is gone (M-4) and the pins fade in one after another instead of springing; the note card and the banner stone plates with no radius or shadow, the title in Young Serif, the counter in sentence-case mono, square stone icon and banner buttons. Every colour is a Lantern token.
- **Section loader:** the section's name in sentence-case mono over square stone bars, held still (no pulse).
- **Section and app error panels:** the title in Young Serif, the message muted, Refresh the violet-edged stone action; the app panel on a stone panel (`.lh-fallback`).
- `lantern-layer.test.ts` now also guards the CV viewer, the footer and these pieces against upstream's look.

**What remains of upstream's look in the code:** base rules the Lantern scopes override, and the upstream branches of shared parts that every caller now switches off (`TimelineSpine`, `ModalHeaderShell`, `PresentIndicator`, the non-Lantern paths in `ModalShell`). None renders; deleting them is a cleanup for later.

**Verified:** headless at 1280 and 375: Back to top and the lilac bar, the notes on (pins, an open card, the banner); the loader, both error panels and a jargon card from the components' markup with the site's real copy; no console errors. `tools/review/sideways.cjs` clean. `scripts/check.ps1 -Tier quick` passes (120 tests).

**Review page:** https://claude.ai/artifact/N1Yi86NnhE9VQ4cQobRD3s, round 23 (version 9). Items: `small-corner`, `small-notes`, `small-rare`.

**Round 23 verdicts (Tristan):** all three approved (Back to top and the progress bar, the build notes, the rare states). D-29 is final for the small pieces, so **everything the site renders is on the Lantern layer**. What's left of upstream's look is code that no longer renders (overridden base rules and the switched-off upstream branches of shared parts), for a later cleanup.

## Cleanup: upstream's look out of the code (2026-11-24)

**Asked (Tristan):** clear out the upstream styling that no longer renders.

**Done:**

- **The `lantern` switch is gone.** `ModalShell`, `ModalHeaderShell`, `PageSection`, `SectionHeader`, `TimelineSpine` (with `TimelineNode`), `TimelineEntry`, `EntryHeader` (with `EntryMeta`), `EntryDetails` (`EntryChipList`, `EntryBullets`), `Disclosure` and `CaseStudyBrief` each had a Lantern path and upstream's behind a prop every caller set; the Lantern path is now the only one, and the prop is gone from every caller. The timeline's accent colour (it only fed upstream's card light) went with it.
- **Deleted:** `PresentIndicator` and `GlassCard` (no users left), `timelineEntry.css` (upstream's chips and pointer light), and unused CSS: upstream's buttons (`btn-primary`, `btn-outline`, `btn-pill`), `glass-card`, `tag-purple`, `badge-pill`, `dashed-rule`, `subsection-heading` and `-count`, `font-signature`, `palette-trigger-icon`, the old project-card zoom, the glow pulse, the old News chips and pill, the services art light, and their print and Reduced-motion mentions. Unused theme constants: `SKY`, `BLUE_PALE`, `ORANGE`, `RED`, the medal colours, `BG_CARD`, `GLASS_BORDER`. Kept: `BLUE`, `BLUE_LIGHT`, `GREEN`, `AMBER` and the text tones, which the project covers and scene art still draw with.
- **One live leftover fixed:** the nav's "How it's built" chip still took upstream's blue tint while the notes were on (`.annotations-trigger.is-on` beat the plate); it now takes the chips' chosen state, a lilac edge over a raised face.
- **Left on purpose:** base rules that the Lantern scopes override while their classes are still in use (for example `.hold-copy` under `.lh-footer`, the Disclosure and brief accents). Folding each pair into one rule is a larger refactor with nothing to show for it on screen.

**Verified:** 28 reference shots in Reduced motion (every section, the Experience, project and CV windows, the search, at 1280 and 375) before and after: 26 identical to the pixel; two differ only where a second "before" run also differed (the Focus Areas scene's clock, the CV header's entrance), and one cover icon on phone Projects rasterises half a pixel differently, with no change of shape or colour. The notes chip checked on its own. `scripts/check.ps1 -Tier full` passes (120 tests, build); `tools/review/sideways.cjs` clean.

## Round 24: the growth plan (2026-11-24)

**Asked (Tristan, handoff R3):** before any content changes, a plan for adding, cutting and changing content painlessly and without drift, a measured standard so new project covers match upstream's exactly, a way to keep later rounds on style, and an order for everything deferred.

**Research (nothing changed):** upstream's 30 cover scenes are still byte-identical in our repo (three comment lines aside) and fall into seven families with different stage units, label weights and sizes; 21 use the shared kit (`covers/kit/`), the newest, so the kit becomes the standard and the rest reference only. The kit's grammar is measured and traced to its files. Tristan's real content comes from his CV (`C:\Studio\career\resumes`), the vault's project notes and his GitHub repo list: 9 projects in the CV (all public but the CFB study; minivmm is public now), 1 role, 2 schools. No section can hide today, and several layouts assume upstream's counts.

**Written:** [PLAN-growth.md](PLAN-growth.md): the cover standard (a measured K section, an authoring workflow, a cover lab with frame sampling against the reference set's range, cover tests), the content model and the cut, every section at 0 to 3 items, procedures and two local skills for every kind of change, a "does it fit" checklist with new checks, and the order of the deferred work (build steps B1 to B7 first).

**Verified:** the 49 covers captured at card size, 2×, from the dev server (no page errors), as two sheets: the kit and the older families. The board's verdict store reads back empty.

**Review page:** a new private board, https://claude.ai/artifact/LaPRTrJAC4dR96EKfs3bmj, round 24 (version 1, `db`, collection `reviews`). Items: `plan-cover-kit`, `plan-cover-grammar`, `plan-cover-colours` (asks: upstream's ground and status colours, or another deny colour), `plan-cover-labels` (asks: O-04), `plan-cover-workflow`, `plan-content-cut` (asks: which sections at launch), `plan-content-facts` (asks: which projects, anything else), `plan-small-counts`, `plan-model`, `plan-procedures`, `plan-consistency`, `plan-order` (asks: the order). Nothing is built until it's approved.

**Round 24 verdicts (Tristan): 11 of 12 approved.** Approved as written: the kit as the standard, the measured grammar, the authoring workflow and fidelity check, small counts, the model changes, the procedures, the consistency checklist and the order. His calls: covers keep upstream's ground and status colours exactly (amber deny on Featured included); cover labels stay 8 px Geist Mono (O-04 answered in STYLE-SPEC); News is hidden along with Achievements, Focus areas and Stats; the open-source block shows PRs still in review (Lucid Blocks co-op #16 and REA #14386, opened 2026-11-24). `plan-content-facts` went back with one change: private repos become projects too, written up in full but with no link to the repo until it goes public. Folded into [PLAN-growth.md](PLAN-growth.md): a `source: public | private` field (§3.1), the candidates to inspect (§1.2) and the cut (§3.2). Which private repos go on the site is settled per project in the content work, with the add-project procedure. Next: build steps B1 to B7 on Tristan's go-ahead.

## Gates at least upstream's (2026-11-24)

**Asked (Tristan):** upstream describes a data-driven site whose JSON is checked by a validator (required fields, unique ids, cover parity), sections loaded near the viewport, a persisted motion toggle, weekly bot syncs validated before they commit, and CI that deploys only after formatting, lint, types, data validation and the tests pass. Do we have all of it, and is ours at least as strict? Fix anything that isn't before continuing.

**Audit:** same stack and versions (React 19, Vite 8, Tailwind 4, Motion, Lenis); the validator, lint config, `tsconfig` and all 13 upstream test files kept at the same strength or stronger (checks removed only with their features); lazy sections and the motion toggle kept. Weaker: no CI at all (removed with the upstream workflows in `72a11f7`); the local gate skipped formatting and the dependency audit, and 135 tracked files had drifted from the formatter; the weekly data sync and its test were gone; Renovate was gone.

**Done:** see [GATES.md](GATES.md), the map from each upstream gate to ours.

- `scripts/check.ps1` runs upstream's gates in upstream's order: formatting, lint, types (`fast`), data validation, tests (`quick`), the dependency audit and the build (`full`).
- `.github/workflows/ci.yml` runs the same sequence on pushes and pull requests to `main` (frozen lockfile, Node 26, pinned actions); it builds and never deploys, since Vercel deploys `main`.
- The repo is formatted (91 files rewritten, layout only); the sprite pipeline's machine records and the local-only files are in `.prettierignore` with reasons.
- The weekly data sync is ported from upstream (`scripts/sync-live-data.js`, `scripts/lib/`, its test, `sync-live-data.yml`) and pointed at Tristan's GitHub; LeetCode runs only when a `LEETCODE_USER` variable is set (a new test covers that). It validates the data before the bot opens its PR, and the job holding the write token runs no package code.
- `renovate.json`: upstream's dependency policy (3-day release age, two pinned majors) on Renovate's own preset.
- `src/__tests__/gates-parity.test.ts` fails if CI drops or reorders an upstream gate, if the local gate drifts from CI, if `prebuild` stops validating, or if the sync stops validating before it commits; a seeded fault (formatting removed from `check.ps1`) failed it.

**Not ported, with reasons in GATES.md:** the Credly sync (no badges yet; Achievements hidden), the résumé release check (the résumé pipeline is deferred item 4), the GitHub Pages deploy (Vercel deploys `main`).

**Waiting on Tristan, at launch:** protect `main` with the `ci` check (or turn on Vercel's deployment checks) so nothing deploys before the gates pass; install the Renovate app; set the `GITHUB_USER` repository variable if it isn't `trism-prism`.

## Round 25: the growth infrastructure, built (2026-11-24 to 25)

**Asked (Tristan):** build B1 to B7 of [PLAN-growth.md](PLAN-growth.md).

**Built:**

- **B1, the kit measured:** `tools/covers/measure.mjs` writes every constant of upstream's kit and its 21 kit scenes, with a hash of each of upstream's 76 cover files, to [covers/kit-constants.json](covers/kit-constants.json). STYLE-SPEC §9 is rewritten from it (K-1 to K-16); T-1 records the 8 px cover-label exception (O-04).
- **B2, the cover lab:** `lab/covers.html` with `src/lab/CoverLab.tsx` (dev only, never built) draws a cover by project slug or by scene name. With `&clock=lab`, a lab clock in `src/utils/sceneClock.ts` (never on in the site) holds every loop at an exact time; Web Animations are written into the elements so the compositor draws a still frame. `tools/review/covers.cjs` checks determinism (all 21 kit covers render identically twice at 2.4 s), writes the reference ranges ([covers/reference-ranges.json](covers/reference-ranges.json)) and runs `check`: the Reduced still and every 10 % of the loop, measured against those ranges, with a sheet of the reference covers beside it. Three kit covers deviate from rules the standard keeps (Diagram's 7 px numbers, Extension's runtime tint steps, Gallery's chips above the box); they're recorded, and new covers get no such exception.
- **B3, the cover test:** `cover-standard.test.ts` holds every file in `covers/scenes/` to the static rules, and keeps the reference files unchanged (a moved one is checked against its original). It catches 15 seeded faults. Five kit scenes carry recorded exceptions, including Arena's and Forge's blinking carets, which M-4 rules out of new covers (K-13).
- **B4, the content model:** `projects.json` is one `projects` list with `slug`, `category` and `source` (a private project has no repo link); the spotlight, covers, demos, the search and `?project=` key on the slug. The `@content` alias with `CONTENT_DIR` swaps in count fixtures (`scripts/lib/count-fixtures.js`, `tools/review/fixtures/make.mjs`). Section presence (`scripts/lib/presence.js`, built into `virtual:section-presence`) hides an empty section from the page, nav, search, numbering, llms.txt, index.md and the RSS feed; `"hidden": true` in sections.json hides one that has content. The validator adds slugs, categories, sources, the repo-link rule, covers and demos both ways, evidence for every number in projects and roles, and a presence rule per section. `counts.test.tsx` covers presence and the sections at 1 to 3. At today's data the machine views are byte-identical and the page matches the last commit.
- **B6, the workflow:** [docs/content/README.md](../content/README.md) (every kind of content, its file, what keys on it, where it shows) and procedures for adding a project, adding a cover, changing or retiring a project, roles and everything else, each ending in check, capture and record. Two local skills (`portfolio-content`, `portfolio-cover`, in `.worktreeinclude`) point at them, and `AGENTS.md` points there. A cold read-only session dry-ran "add Kiln with a cover" from the docs alone. It would have produced a valid record and cover, but it named ten gaps; all are fixed (the entry point, the cover file's folder and registry line, reference covers by scene name, the tint taken from the category, dates, number evidence, captures, News hidden, record order, the `organization` field).
- **B7, consistency:** STYLE-SPEC W-5 (every visual change is a round) and §12 ("does it fit the site", nine questions); `colour-lint.test.ts` (no colour outside the Lantern tokens anywhere in the site's code except the listed exceptions with reasons, and no upstream look in any component; it removed one dead upstream focus rule in `contact-form.css`); `tools/review/probes.cjs` (the name check, Reduced and off-screen loops, long tasks; `PROBE_SEED=1` plants a fault for each); `pnpm check:public` (39 findings today, all placeholder or upstream, as expected). All are listed in [GATES.md](GATES.md).
- **B5, small counts:** Projects shows chips only with two or more categories and search from seven projects; one or two cards sit centred at a card's width; the spotlight shows from four featured projects (the plan said two, but two or three left a gap under it, so this is asked on the board); it opens on All when Featured is empty. News shows type chips only with two or more types. A Focus-area card that would sit alone on a row spans it. Every section was captured at 0, 1, 2 and 3 items from count fixtures (a `fixtures` launch config on port 3218 reads `.fixture/`).

**Found, not changed:** content that reveals as it scrolls in stays hidden after a scripted jump (`scrollTo`, `scrollIntoView`) until the next real scroll; real wheel scrolling reveals everything, and the last commit behaves the same. It also made the earlier before/after captures flaky (Playwright's `animations: "disabled"` cancels a reveal mid-way); the clean comparison was against a worktree of `HEAD`, captured at the same time.

**Verified:** `scripts/check.ps1 -Tier quick` passes (24 test files, 151 tests); `-Tier full` passed before B5 with the audit and the build; `probes.cjs` clean; all 21 kit covers deterministic.

**Review page:** https://claude.ai/artifact/LaPRTrJAC4dR96EKfs3bmj, round 25 (version 2). Items: `r25-built`, `r25-projects` (asks: spotlight from 4 or 2; centred or left-aligned short rows), `r25-sections`, `r25-zero`, `r25-sparse`, `r25-next` (asks: start the content work).

**Round 25 verdicts (Tristan): all six approved.** `r25-built`, `r25-sections`, `r25-zero` and `r25-sparse` as built. `r25-projects`, "your pick for both": the spotlight shows from 4 featured projects, and short project rows are centred, both as built (PLAN-growth §3.3 now records the 4 as approved). `r25-next`: start the content work (PLAN-growth §6 item 2), beginning with the round 24 cut.

## Content work: the cut and the projects (2026-11-25)

**Working model (Tristan):** one Opus session designs and implements everything; a Sonnet `helper` session only runs ready-made scripts and fetches facts with sources (`AGENTS.md`).

**The cut, done:** `"hidden": true` on News, Achievements, Focus areas and Stats in `data/sections.json`. The page shows About, Experience, Education, Skills, Projects and Contact. The count fixtures drop `hidden` (`scripts/lib/count-fixtures.js`), so captures and `counts.test.tsx` still show every section at 0 to 3 items; the hidden rule keeps its own test.

**Tristan's answers for the projects:**

- **Which:** the CV's nine (minivmm, 2D Visibility & Lighting Engine, Lucid Blocks Co-op Mod, Kiln, GengaRate, Internship Scout Agent, Q&A Docs RAG, the CFB upset study, Tripwire), Heart Disease Prediction, and three private repos written up in full with no repo link: syncboard, the-last-signal, crumble-rumble. Not projects: the tooling repos (career, vault, prism, please-hire-me, game-development, media-engine), hatsu (a scaffold so far), docs-qa-copilot-old.
- **Categories:** Featured = minivmm, 2D Visibility Engine, Kiln, GengaRate (four, so the spotlight shows); Community = Lucid Blocks co-op mod; Collab = none; Others = the rest.
- **Voice:** neutral, CV-style copy (no "I") on cards and details windows, from the CV's wording; first-person copy (About, intros) comes later through `my-voice`.
- **Covers:** a plain stand-in (a quiet kit ground in the category tint, no labels) until each project gets its own cover (PLAN-growth §6 item 3); `check:public` flags stand-ins.
- **Defaults unless Tristan says otherwise:** numbers only as the CV states them, each with its CV line as evidence; no live links until he names them.

**Built (round 26):**

- `data/projects.json`: the 13 projects with `evidence` for every number (the CV line it comes from); the nine CV projects list the CV's bullets as features; Heart Disease's features come from the vault's verified facts (none of its "claims not to make"), and the three private projects' from their READMEs and docs, with no numbers. Spotlight: minivmm. The open-source block holds the two real PRs under review (`morluto/rea#14386`, `parkers0405/lucid-blocks-coop#16`, from `gh pr view`); no discussions.
- Covers: every project shows the kit's stand-in (`covers/kit/StandIn.tsx`: the Shell alone in the category tint, no drawing, label or loop); `pnpm check:public` counts projects still on it. Upstream's 30 scene files stay in place, unregistered: nothing in the site imports them and the lab draws them by name (asked on the board as a change to K-16's "moves to `covers/reference/`").
- Retired: the 49 placeholder projects; upstream's three case-study demos (components, copy, types, validator checks; the demo slot stays and the validator allows a registry written empty); the placeholder glossary; a placeholder About highlight's `derived_from: "aws_samples"`.
- Tests: two upstream assertions pinned upstream's data and now check the rule against any data (`projectEvidence.test.ts`: the organisation badge first exactly when the project names the organisation; `counts.test.tsx`: at 3 projects the grid opens on Featured when chips show). Recorded in GATES.md.

**Verified:** `scripts/check.ps1 -Tier quick` passes (24 test files, 151 tests); the page shows the six sections with no console errors; all 13 cards render, private ones with no repo link; captures at 1280 and a phone looked at.

**Review page:** https://claude.ai/artifact/LaPRTrJAC4dR96EKfs3bmj, round 26 (version 3). Items: `r26-cut`, `r26-list` (asks: statuses, live links), `r26-copy`, `r26-cards`, `r26-retired` (asks: K-16, scenes stay in place), `r26-next`.

**Round 26 verdicts (Tristan): 4 of 6 approved.** `r26-cut`, `r26-cards` and `r26-next` as built; `r26-retired`, "whatever you think is best": upstream's scenes stay in place, unregistered (K-16 to be reworded). Two came back:

- `r26-list`: the site doesn't say whether a repo is public or private, or whether a project is active or complete; every project is `complete` and none shows it. A card shows a GitHub link when the repo is public and a live-demo link when a live site exists, nothing otherwise, as upstream's do. Categories follow upstream's method.
- `r26-copy`: learn from upstream's project descriptions, details and wording, and write in that style.

## Round 27: the projects in upstream's style (2026-11-25)

**Upstream's method, read from its data:** Featured are the flagship projects, each substantial with a measured outcome or real users, and the only ones with a case study; Community are things made for others to use or build on (actions, packages, libraries, guides); Collab are team projects naming the team; Others are the rest. Its copy: a description that opens with a noun phrase naming the thing, then how it works with the named technology and mechanism (two or three sentences, no "I"); about four short feature fragments; a case study of problem, "Built…", four decisions each with its reason, and a measured outcome.

**Done:**

- `data/projects.json` rewritten in that style. Featured: minivmm, 2D Visibility, Kiln, GengaRate and Q&A Docs RAG, each with a case study from the CV and the vault's verified facts (none of the vault's "claims not to make"). Community: the Lucid Blocks mod. Others: the other seven. Every number is a CV number tied to its line; the four projects off the CV carry none.
- Every `status` is `complete`. Live links on six projects, each checked at HTTP 200 on 2026-11-25: Kiln, GengaRate, Q&A Docs RAG, the Scout Agent's `/demo`, Heart Disease, and Crumble Rumble's Roblox page.
- The status and evidence tags are gone from cards and windows (`EvidenceBadges`, `utils/projectEvidence.ts`, their CSS, copy, types, validator keys and upstream's `projectEvidence.test.ts`; GATES.md records it). This changes D-29's "evidence as stone tags" once approved.
- `docs/content/procedures/add-project.md` and the content guide now say all of this (categories, copy style, status, links), so a later project follows it.

**Verified:** `scripts/check.ps1 -Tier quick` passes (23 test files, 145 tests); the grid at 1280 and Kiln's window captured and looked at.

**Review page:** https://claude.ai/artifact/LaPRTrJAC4dR96EKfs3bmj, round 27 (version 4). Items: `r27-links`, `r27-cats` (asks: five featured or four; add `prism-studio-kit` to Community), `r27-copy` (every project's full copy, expandable), `r27-cards`.

**Round 27 verdicts (Tristan): 3 of 4 approved.** `r27-links` and `r27-cards` as built; `r27-cats`: five featured, and `prism-studio-kit` in Community. `r27-copy` came back: does upstream write its features like CV bullets? A CV highlight needn't be a bullet on the site.

## Round 28: features, not CV bullets (2026-11-25)

**Upstream, measured:** 217 feature lines across 49 projects, about 11 words each; one opens with a past-tense verb; 61 carry a number, always as scale ("71 Terraform resources"), never as a result. Results live in the featured case studies' outcomes. Ours averaged 15 words and read as achievements.

**Done:** every project's `features` rewritten as four or five capabilities (what it does or has); results stay in the case studies' outcomes and some descriptions, and are dropped from features. `prism-studio-kit` added (Community, public and linked, November 2026, from its README; stand-in cover). The add-project procedure already describes features this way. `check.ps1 -Tier quick` passes (23 files, 145 tests); minivmm's window captured and looked at.

**Review page:** round 28 (version 5): `r28-features`, `r28-prism`, `r28-window` (asks: Tristan's separate note on the window's wording and layout, which didn't arrive).

**Round 28 verdicts (Tristan): 2 of 3 approved.** `r28-window`: the separate note was the round 27 question, already answered. `r28-prism`, with the problem in his words: agents in the same folders overlapped or failed to work together, which led to duplication, bloat, context poisoning and drift; the kit steers them with deterministic scripts, linting and hooks instead of ever-larger instruction files. `r28-features` came back: every project gets the problem, built, decisions and outcome layout, with no repeated words ("Built: Built a…"); where the repo doesn't say, reason the most likely answer and mark it for him to confirm.

## Round 29: a case study on every project (2026-11-25)

**Done:** all 14 projects have a case study (upstream gives one only to Featured; Tristan's call). `built` opens with what the thing is, never "Built…", because the window labels it "What I built". Facts come from the CV, the vault's verified facts and each repo's docs; the lines reasoned from a repo are listed per project on the board for confirmation. Numbers come from the CV, except two from a repo's README (prism-studio-kit's 750 tokens, The Last Signal's 30 to 45 minutes), each with its evidence. The validator now fails a project without a case study, or a `built` that opens with "Built" (both caught on seeded faults); add-project.md and GATES.md say so. `check.ps1 -Tier quick` passes (23 files, 145 tests); The Last Signal's window checked in the browser.

**Review page:** round 29 (version 6): `r29-cases`.

**Round 29 verdict (Tristan): approved.** Every line reasoned from a repo was right. He had read the case study as the standard layout for every project; now that it's clear upstream gives one only to Featured, he asked which is better before going further. Recommended upstream's split: a case study marks the flagship work, the small projects don't have four fields of story (their outcomes restated features), and every extra field is another place for an unverified claim. **Tristan: Featured only.**

## Round 30: case studies on Featured only (2026-11-25)

**Done:** the nine non-featured case studies removed; Featured keeps its five. A non-featured project's headline result moved into its description, where upstream also keeps numbers: the CFB study's Brier scores, Tripwire's 41% fewer alerts, the Lucid Blocks handoff under 600 ms (the Scout Agent's 1,074 postings were already there). prism-studio-kit's description now carries the problem in Tristan's words. Evidence entries for numbers no longer in the copy are gone. The validator requires a case study on Featured and refuses one elsewhere (seeded faults caught); add-project.md and GATES.md say so. The CFB study's and Tripwire's features were trimmed so they don't repeat their new descriptions (CFB gains its reliability, upset-rate and Monte Carlo figures, from the vault note). `check.ps1 -Tier quick` passes (23 files, 145 tests); the CFB window checked in the browser.

**Review page:** round 30 (version 7): `r30-split`.

**Round 30 verdict (Tristan): approved.** Projects' content is done, apart from the covers (each on the stand-in until PLAN-growth §6 item 3). The rules of rounds 26 to 30 are D-30 in STYLE-SPEC. Next, from the order approved in round 26: Experience, Education, Skills, then About and the hero.

## Round 31: Experience (2026-11-25)

**Done:** `data/experience.json` holds the one role, from the CV (lines 36 to 41) in its public wording (no platform or client named): Software Engineering & AI Systems Intern, Formwork, Remote, September 2026 to now, internship. Upstream's style for roles: a one-sentence summary, then engagements of past-tense bullets (unlike its project features, its experience bullets read like a CV's), a case study and skills. One engagement, "AI Agent and Platform Releases", holds the CV's four bullets and a case study from them; the numbers (500+, 100+, about 490, 7, about 3) are tied to CV lines 39 and 41. No positions of responsibility, so that subheading hides. No scene: the card and the window show none until the Formwork kit scene (PLAN-growth §6 item 9), rather than upstream's AWS drawings.

**One layout fix:** with a single engagement, the window repeated the engagement's skills as the role's Key Skills. Key Skills now shows only when a role has two or more engagements (`ModalContent.tsx`).

**Verified:** `check.ps1 -Tier quick` passes (23 files, 145 tests); the section and its window captured at 1280 and on a phone and looked at.

**Review page:** round 31 (version 8): `r31-role`, `r31-window`.

**Round 31 verdicts (Tristan):** `r31-role` approved. `r31-window` came back as a question: does upstream give experience a case study too? Yes: all 6 of upstream's engagements have one (its 2 positions of responsibility don't), so the Formwork engagement matches upstream. **Tristan: keep it, move on.**

## Round 32: Education (2026-11-25)

**Done:** `data/education.json` holds JMU and NOVA from the CV (lines 26 to 28) and Tristan's answers: JMU, B.B.A. in Computer Information Systems, August 2024 to December 2027 (expected), Harrisonburg, VA, with the CV's four courses as coursework; NOVA, transfer coursework, August 2023 to May 2024, Sterling, VA (the Loudoun campus), with Dean's List and Scholar Honoree as its achievements. No grade field, so no grade shows (Tristan's rule). The section's subtitle and blurb follow upstream's short form: "JMU (B.B.A.), NOVA", "JMU Computer Information Systems and coursework". Towns use "VA" so the date column doesn't wrap.

**Verified:** `check.ps1 -Tier quick` passes (23 files, 145 tests); captured at 1280 and on a phone and looked at.

**Review page:** round 32 (version 9): `r32-education` (asks: NOVA's two honours behind upstream's "2 achievements" disclosure, or shown open).

**Round 32 verdict (Tristan): approved**, "your pick": NOVA's honours stay behind upstream's disclosure, so both school cards behave the same. Next: Skills, then About and the hero. Handoff: [R5](handoffs/R5-content-work.md).

## Round 33: Skills (2026-11-25)

**Picked up on the new account from handoff R5.** The old board can't be reached from here, so the content work moves to a new private board, https://claude.ai/artifact/Q52ENwk9TKWbDxtp184c9K (version 1, `db`, collection `reviews`, page source still `tools/review/pages/growth-board.html`). Earlier verdicts stay on the old board and in this record.

**Done:**

- `data/skills.json` holds the CV's five Technical Skills groups (lines 30 to 34), in the CV's order and with its labels: Languages, Databases, Frameworks, Libraries, Developer Tools. Nothing added or dropped; "JavaScript/TypeScript" and "C/C++" are split into a chip each (asked on the board). Upstream's eleven categories are gone, including the three small rows (CS Fundamentals, and the placeholder Soft Skills and Areas of Interest), so the small-row layout went with them (`SecondarySkills.tsx`, the `small` props, the `.is-small` rules).
- The category keys moved in the type (`SkillsData`), the section's glyph map (`Skill.tsx`, which now hides a group with no skills, as PLAN-growth §3.3 says) and the validator's primary list. The AWS-service lookup in `skillIcons.ts` went with the AWS category.
- `skillIcons.ts` gained the CV's names upstream's list didn't have: brand marks where they exist (C, GDScript as Godot, ASP.NET Core as .NET, Spring Boot, NumPy, QEMU, GCC as GNU, MCP, Jira), dark brand colours lightened as before (.NET, NumPy, GNU, Jira; the colour lint's exceptions list them), and plain glyphs in the site blue for the nine without one. `data-integrity.test.ts` now fails a skill or hero pick with no glyph (a seeded name was caught).
- `hero_stack`: 14 picks, ranked by how often each appears across the projects and the Formwork role, brand marks only; marked "to confirm" on the board.

**Found, not changed:** the About portrait's ring (`devAvatarData.ts`) still names upstream's eight tools, AWS and Terraform among them. It changes with About and the hero.

**Verified:** `check.ps1 -Tier quick` passes (23 files, 146 tests); Skills captured at 1280, 1920 and on a phone and the hero at 1920, looked at, no console errors.

**Review page:** round 33 (version 1): `r33-skills` (asks: separate chips for JavaScript and TypeScript, C and C++), `r33-hero` (asks: the ranking).

**Round 33 verdicts (Tristan): both approved.** `r33-skills`: separate chips, as built. `r33-hero`: the ranking as built. The rules are D-31 in STYLE-SPEC. Next, from the order approved in round 26: About and the hero (`personal.json`, first-person copy through `my-voice`), with the About portrait's ring of tools taken from the skills.

## Round 34: About and the hero (2026-11-25)

**Tristan's answers:** English is the one spoken language; the fourth About panel is games outside work, with The Last Signal rather than the lighting engine; the status reads as the Summer 2027 search; Instagram goes.

**Done:**

- `data/personal.json`: the hero's plaque, four taglines and intro, and About's status, greeting and four panels (role, school, building, games), drafted in Tristan's formal register (`my-voice`) from the CV, his career fact sheet (`please-hire-me/config/answers.md`) and the projects' copy. No numbers. Formwork in the CV's public wording. Title, role, employer, Leesburg, VA, `America/New_York` (the footer clock), English, and LinkedIn and GitHub only (GitHub checked at HTTP 200; LinkedIn answers 999 to scripts, so its CV address is unchecked). The intro first restated the plaque above it, so it opens at the work.
- `data/sections.json`: About's subtitle, and the facts band's school ("B.B.A., JMU": `QuickFacts.tsx` now also shortens a degree title at " in ").
- About shows every line after the greeting, in the data's order (`About.tsx`), so the copy decides the count; the fourth glyph is a controller, not upstream's trophy. The portrait's ring is the first eight of `hero_stack` (`devAvatarData.ts`), so upstream's AWS and Terraform are gone, and with them the AWS fallback in `skillIcons.ts` and its colour exception.
- `index.html`: the title, description, keywords, author, link-preview and feed titles, and the no-script heading; the 404 page's title and the web manifest's names too. The preview image waits for the brand step.
- The machine views printed the hidden Stats section's placeholder impact and highlights and the hidden Achievements section's certifications; both now hide with their sections (`machine-view.js`), as every other section did.
- `accessibility.test.tsx` pinned the placeholder role; it checks the rule against the data now.

**Left on purpose:** Stats' tiles and highlights (hidden until PLAN-growth item 8); the projects subtitle "Projects and samples" (upstream's wording, for a later copy pass).

**Verified:** `check.ps1 -Tier full` passes (23 files, 146 tests, audit, build) before the last machine-view fix; `-Tier quick` passes after it; llms.txt and index.md read back clean; the hero and About captured at 1280, 1920 and on a phone and looked at, no console errors.

**Review page:** round 34 (version 2): `r34-hero` (asks: the full title on the plaque, which wraps on phones, or a shorter plaque), `r34-about` (asks: any line in his words), `r34-behind`.

**Round 34 verdicts (Tristan): 1 of 3 approved.** `r34-behind` (metadata and machine views) as built. Two came back for one reason:

- `r34-hero`: the title is "Software Engineering Intern". The taglines and especially the intro don't sound like him: they force projects and Formwork work into a section about him. The hero should speak to his aspirations, skills and what he does for fun; ask discovery questions where needed, and work out the taglines together.
- `r34-about`: the same overemphasis on projects. About is about him and his interests; backing every claim with an example is the résumé's job, and anyone who wants more can scroll down.

The rule is now in [docs/content/README.md](../content/README.md) ("First-person copy is about him"). Next: his answers to the discovery questions, then a new draft.

## Round 35: About and the hero, about him (2026-11-25)

**Discovery (Tristan's answers, in the session):** he wants work with real impact on people, products where he can point to the problem his work solved; computing, AI and machine learning fascinate him, and software is the one field he sees a career in; a meticulous perfectionist who plans to the last detail, learns by doing and visually, understands things fully before using or shipping them, and maps out anything unfamiliar; won't put his name on work unless it's his best, and it must look well-crafted and feel designed with care; for fun, his own projects and games, mostly single-player RPGs (Elden Ring above all, Hollow Knight and Silksong, Dark Souls 1 to 3, Bloodborne, GRIS, Destiny 1 and 2); born and raised in Leesburg, VA, lived in England for part of high school. Taglines: skills, where he's headed and what he can do, with no examples or technology names. Kept off the page at his word: one personal detail he asked not to share.

**Done:** the title is "Software Engineering Intern" (the plaque, `personal.json` title and role, the facts band, the page metadata; the Experience entry keeps the CV's title). The intro, taglines and About's four panels (where he's headed, how he works, the craft, for fun) rewritten from those answers in his formal register, with no projects or work results; the panel glyphs follow (compass, pencil and ruler, gem, controller; `HighlightCard.tsx`). About's subtitle and the page's description, keywords and no-script line follow the new copy. `check.ps1 -Tier quick` passes; the hero and About captured at 1280, 1920 and on a phone and looked at, no console errors; the plaque now fits one line on a phone.

**Review page:** round 35 (version 3): `r35-hero` (asks: four taglines from fifteen options in four groups, or his own), `r35-about` (asks: any line in his words; "sometimes to my own detriment" to confirm).
**Verdicts (round 35):**

- `r35-hero`: rejected. He wrote the intro himself: "CIS student at JMU and Software Engineering Intern at Formwork. Working across the stack to build polished software and integrate AI to solve business and engineering problems." Remove the taglines entirely.
- `r35-about`: rejected. Drop "sometimes to my own detriment". The discovery answers were meant to be paraphrased, synthesized or set aside, never used verbatim; the lines read as unnatural and shoehorned. Reword all of About.

### Round 36: his intro, no taglines, About rewritten

- **Hero:** the intro is his wording, exactly. `hero_taglines` is `[]`; `HeroContent` renders the rotating line only when there is at least one (`HAS_TAGLINES`), so it can come back from data alone, and the validator now allows an empty list. `tools/review/hero.cjs` treats the tagline as optional.
- **Metadata:** `index.html` description, Open Graph, Twitter and the no-script line follow the new intro (the round 35 line came from his first discovery answer).
- **About:** all four panels rewritten from the overall picture, not from his answers' phrasing: where he's headed (Leesburg, England, software with AI and machine learning, real problems for real people), how he works (a plan first, learns by building, digs in until he understands something new), the craft (a high standard; working is the first step, finished is the bar), for fun (his own projects, single-player RPGs: Elden Ring first, then Hollow Knight, Bloodborne, Destiny 2). "Sometimes to my own detriment" is gone.
- Content guide: a new rule, "Discovery answers are raw material, not copy".
- Checked: quick check passes (146 tests); hero and About captured at desk, phone and wide and looked at, no console errors.

**Review page:** round 36: `r36-hero` (asks: keep the plaque and the intro both naming the role at Formwork, or trim one), `r36-about` (asks: does each panel sound like him now).

**Verdicts (round 36):**

- `r36-hero`: approved. Keep the plaque as it is.
- `r36-about`: rejected with two edits, both applied as given: no game titles, just the genre (the For fun panel ends at "playing a single-player RPG."); the facts band's education reads "Undergraduate @ JMU" (`sections.json` `about.facts.education_value`, no `{degree}`). Quick check passes; About recaptured and looked at. With his edits in, the hero and About copy is done.

### Round 37: Contact

- `contact.json`: email, LinkedIn and GitHub exactly as on the CV header (line 24): `tristanjmorton@gmail.com`, `linkedin.com/in/tristan-morton`, `github.com/trism-prism`. Instagram (dropped in round 34) and Schedule a Chat (no booking link exists) are gone, so the command palette's booking row stays hidden. Titles: Email, LinkedIn, GitHub.
- `sections.json` contact subtitle: "Send a note or find me online" (was upstream's "Send a note or schedule a chat").
- The email also reaches the footer, the vCard, llms.txt and index.md from this one list.
- Not touched: the form's transport is still the local stand-in (`TODO(R-contact)`), so Send shows success without sending. That is its own row in REPLACE-BEFORE-PUBLIC; the board asks how he wants it handled.
- Checked: validator and quick check pass (146 tests); Contact captured at desk, phone and wide and looked at, no console errors.

**Review page:** round 37: `r37-contact` (asks: the email shown publicly is the CV's Gmail; the form: drop it or give it a real send).

**Verdicts (round 37):** `r37-contact`: approved. The Gmail is right. Wire a real send to the form, and replace the form's example text (John Doe, john@example.com) with generic prompts.

### Round 38: the form's real send

- **Transport:** EmailJS on Tristan's own account (his choice; he asked what upstream uses, and EmailJS is it). `useContactForm.ts` ports upstream's `emailjs.sendForm` call with `blockHeadless` and a 10-second `limitRate`; the 15-second timeout and the pending-send reuse were already upstream's. `@emailjs/browser` 5.0.3 is back as a dependency.
- **Config:** `contact.json` `email_config` gains `public_key`, `service_id` and `template_id`, public browser configuration as upstream treats them. They are empty until Tristan sets up the account; until then a send fails with the failure toast instead of pretending (the local stand-in is gone). The validator requires them as strings; `pnpm check:public` fails while any is empty.
- **CSP:** `connect-src 'self' https://api.emailjs.com`, the site's one third-party origin.
- **Placeholders:** "Enter your name", "Enter your email", "Enter your message".
- **Rules:** AGENTS.md now bars only upstream's EmailJS account; PLAN-growth item 7 and REPLACE-BEFORE-PUBLIC follow.
- **Test:** `contact-send.test.tsx`: with empty IDs Send shows the failure and calls nothing; with IDs it calls `sendForm` with them and lands on the confirmation.
- Checked: full check passes (148 tests, audit, build); the built CSP carries the EmailJS origin; Contact recaptured and looked at.
- **IDs in** (same day): Tristan set up EmailJS (Gmail service, template, public key) and gave the three IDs; they are in `contact.json`. Quick check passes and `pnpm check:public` no longer lists the contact form. Not yet proven: a real message reaching his inbox (a headless capture can't send, by `blockHeadless`).

**Verdict (round 38, in chat):** the form works (Tristan sent a real message). Then: drop the upstream git-push log from the sent state, and make sure no git or command-line styling is left anywhere, using the search bar's look instead; remove the contact card; end the footer at "You've reached the bottom." above the slider, with no "Everything from here is an email"; give the slider's knob, and every other highlighted button, the See projects prism (Read CV stays as it is).

### Round 39: the prism actions, the sent window, no contact card

- **Sent state:** `SendConfirmation.tsx` is a search-window panel (`lh-window`): a mono field row "› Your message" with a "sent" key chip, then the check, "Message sent!" and the thanks; Send another message is a prism plate. The push log, its copy (`contact.sent.log`) and its CSS are gone, and so is the palette's unused `~/portfolio $` prompt, the last shell styling on the site.
- **Contact card:** removed from Contact, the search menu, the machine view (no `contact.vcf`, no llms.txt link) and the dev server's types.
- **Footer:** `ui.json` `footer.end_line` is "You've reached the bottom."; the scene finds the line from the email control now, not from the accent word's underline. The phone slider's knob is a prism plate (PrismField, mail glyph in ink).
- **Prism actions (D-32):** nav Contact Me, project Details, project modal primary links, projects search reset, News and Badges show all, Send Message, Send another message, the CV viewer's downloads. Read CV and the error-state reloads stay stone. The size rules (`lh-btn-sm`, `lh-form-send`, `lh-cv-download-icon`) cover both plates; the sending spinner is in ink.
- **Tests:** `lantern-layer.test.ts` now checks the new rule (one prism in the hero, a prism in the nav, no violet-edged stone action outside the allowed reloads, every prism plate with its field); `cv-viewer.test.tsx` renders inside the motion provider.
- Checked: full check passes (148 tests, audit, build). Captured at 1280 and on a phone with EmailJS stubbed in the browser (nothing sent): nav, Contact, the sent window, the footer, Projects; looked at, no console errors.
- Open: the desktop footer keeps hold-to-copy as a stone control (no knob there); the board asks whether it should be a prism too.

**Review page:** round 39: `r39-sent`, `r39-footer`, `r39-buttons`.

**Verdicts (round 39):** all approved. `r39-sent` as built. `r39-footer`: "yes, desktop too", so hold to copy is a prism plate as well. `r39-buttons`: Contact Me in the nav stays stone.

- Applied the same day: NavBar's Contact Me is back to `lh-plate lh-btn`; `HoldToCopy` is `hold-copy lh-prism` with PrismField, body 650 at 14 px, its ring's track and fill in the night's ink (track at 45%, so the hold cue still reads); its edge stays a clear border, so a scene's landing can still light it. `lantern-layer.test.ts` checks both. Quick check passes; the nav and the desktop footer were captured and looked at, no console errors. D-32 and C-1 updated.

### Round 40: the first three covers (PLAN-growth §6 item 3)

Tristan picked one project per kind: GengaRate (a gate), Q&A Docs RAG (a pipeline), the 2D Visibility & Lighting Engine (a grid). Each follows `docs/content/procedures/add-cover.md`: a brief and storyboard first (`docs/redesign/covers/<slug>.md`), then a scene in `covers/scenes/` built from the kit only, registered under its slug.

- **GengaRate**, `TokenRotationScene` (refs `AgentCoreScene`, `GateScene:git`, `GateScene:middleware`): the client's refresh passes REFRESH (green), the current row is struck and the next issued and returned; an old copy replays the used token, REFRESH denies it (amber), the family is revoked and SESSION ends. 3 labels, 3 packets.
- **Q&A Docs RAG**, `CitedAnswerScene` (refs `LedgerScene`, `PredictorScene`, `ForgeScene`): a chunk rides PDF to CHUNKS to PGVECTOR; the question's three nearest points light; the answer streams; its citation lights a line back to the page. 4 labels, 3 packets.
- **2D Visibility**, `RayWalkScene` (refs `LibraryScene`, `GalleryScene`, `StudyHubScene`): the crossed cells, both rays' hits and the visible region are computed at module load from the cover's own walls (a DDA walk and an angular sweep over the wall ends), so the drawing is the real geometry; the benchmark's two bars reach the same length and a green pip marks the match. 3 labels, 2 packets.
- **Checks:** `cover-standard.test.ts` passes; `covers.cjs check` reports `ok: true` for all three. Fixed on the way: the wall paths' default black fill (a rendered colour fault), a chip slide that the lab's frame hold didn't return, and the LIGHT label centred below the light. Every sheet looked at, and each cover played live in the lab.
- **Known lab limit:** the lab's held frames drop `scaleX` on SVG groups, so the sheets show the answer lines and benchmark bars unfilled; playing live they fill (checked by screenshot mid-loop). Not a cover fault; worth fixing in the lab's seek if it matters later.
- **Board:** clips of two loops (the lab recorded with Playwright, cropped to the slot, converted with ffmpeg) and the sheets. The board now plays `.mp4` shots, muted and looping.

**Review page:** round 40: `r40-gengarate`, `r40-docs`, `r40-visibility`.

**Verdicts (2026-11-26):** all three sent back.

- **GengaRate:** the two nodes on the left weren't clear, and the loop felt choppy and indistinct.
- **Docs RAG:** also choppy. It wasn't clear how the cover related to the story; the vector space may be hard to read as a picture.
- **Visibility:** "pretty good", but he wants to see it improved.

### Round 41: the three covers, reworked

- **Why choppy:** the round 40 covers moved packets as bare dots and flashed state changes on and off in about 0.1 s. Upstream's covers trail every packet with a comet and mark a decision with a pip that swells and settles. The reworks do the same, and every state change fades over one 0.04 ramp.
- **GengaRate:** the left nodes are labelled CLIENT and REUSED COPY, and the token rows now sit inside SESSION, so the labels are CLIENT, REUSED COPY, REFRESH and SESSION. Pass and deny are pulses at REFRESH. The end of the session no longer uses an amber outline, which read as a highlight because the Featured tint is close to amber. Instead the session goes dark, with its live bar greyed out and an amber status pip.
- **Docs RAG:** redrawn as the app looks to a reader, with the vector-space picture gone. The PDF pages sit on the left; the question and answer sit on the right.
   - The question types in and goes to the pages, where the matching passages light: two on one page and a weaker one on another.
   - The best page's passage rides to the answer, which streams in line by line.
   - The citation chip reads P. 3 and a line runs back to that page, which lights.
   - Labels: PDF PAGES, QUESTION, ANSWER and P. 3.
- **Visibility:** the region now appears in angle order, the order the engine's sweep finds it. A ray turns once around the light and the region and its outline appear behind it. The ray is clipped to the region, so at every angle it stops at the nearest wall. This uses a mask pie: a Trace scaled about the light. The LIGHT label moved below the light's cell.
- **Clips:** `tools/review/clip.cjs` steps the lab clock frame by frame with the new `window.__labStep` (it pauses each animation at the time asked for, without the seek's final commit). Each clip therefore shows every frame at 30 fps, with no frames dropped by a live recording, and the scaleX fills show too.
- **Checks:** `cover-standard.test.ts` passes and `covers.cjs check` gives `ok: true` for all three. Every frame tiled and looked at.

**Review page:** round 41: `r41-gengarate`, `r41-docs`, `r41-visibility`.

**Verdicts (2026-11-26):** all three sent back. No round 42 yet.

- **GengaRate:** the story is clearer and the loop flows better, but it still lacks upstream's polish and smooth flow. That's hard to put into words, so Tristan will have a video model compare upstream's covers with ours directly and bring back the qualities still frames can't show.
- **Docs RAG:** it makes sense now, but it's so simplified that it no longer shows the project's technical core loop, which upstream's covers do well.
- **Visibility:** the sweep is a step backwards.
- **Process:** tracing upstream's method exactly isn't enough. The way covers are made should be redesigned around upstream's criteria for what belongs in a cover and how to show it well, taking in the side session's proposal and the video analysis.
- **Prepared:** stepped 12 s clips at 30 fps of all 49 upstream covers and our 3, side-by-side pairs, and a guide for the analysis. They're in the git-excluded `review-out/cover-motion/`.

### Round 42: the cover process, redone

**The evidence.** Tristan ran two Gemini passes on the clips. Gemini received 1 frame a second despite its 24 fps setting, and in pass 2 it swapped our GengaRate for upstream's Forge, so its counts were checked against upstream's source before anything was kept. Measuring every clip at 30 fps settled the timing question: ours move as much as upstream's (71 to 82 % of the loop) and pause no longer. The gap was in what a cover shows. Upstream's own scene notes say what that is: the project's real system under its real names, a numbered story of 3 or 4 steps with one contrasting case, and 8 to 12 animated parts.

**The process** (`docs/content/procedures/add-cover.md`, STYLE-SPEC K-1a and K-17 to K-22):

- Read the project's repository for its real parts and names.
- Copy the nearest kit cover's file and change its content, so its timing, spacing and density come along.
- Look at every cover frame by frame (`tools/review/clip.cjs`) before the checks.
- Review in two passes: the story as stills first, motion after.
- New shared code: `kit/beats.ts` (`flight`, `held`, `pulse`, `filling`, `RAMP`). The lint allows it as a kit import.

**The covers:**

- **GengaRate:** rebuilt from `GateScene:middleware`. One rail into REFRESH, which wraps SESSION; the session is the token chain (in the repository, the session is the token family). Two rotations, then the reused copy's token is found already used, the chain is revoked token by token, and the session dims. Shown as motion.
- **Docs RAG:** from `LedgerScene`. QUESTION, an embedding chip, PGVECTOR with each chunk's page and a cosine score bar, ANSWER with page-cited lines that light their source chunks. A second question scores low and gets NOT FOUND. Shown as a storyboard.
- **Visibility:** the README's own picture of the grid method: each ray tests only the walls in the squares it crosses (orange), the rest are skipped (grey). Three rays, two of them passing a wall they test but miss; then the hits join as the lit area. The benchmark bars are gone (K-17). Shown as a storyboard.
- **Checks:** `cover-standard.test.ts` passes and `covers.cjs check` gives `ok: true` for all three.

**Review page:** round 42: `r42-gengarate` (motion), `r42-docs` and `r42-visibility` (storyboards).

**Verdicts:** none on the board. Tristan took round 42 to Gemini instead (GengaRate's trail read as too simple), which led to the round 43 audit.

### Round 43: the audit, and GengaRate on the corrected system

**The audit** (`docs/redesign/covers/README.md`, "How a flow moves", "How a state changes", "Other things upstream does"). Three passes, the last one exhaustive. Every element that changes over a loop was recorded from the rendered page in all 49 upstream covers, and each core cover's count matches the animated-node count its own file states. Findings:

- **A lab clock bug.** Stroke loops (comets, `lit`, draw-ons) could start on the page clock, so clips showed trails lagging behind their packets, and `__labSeek` frames were partly wrong. Fixed in `src/utils/sceneClock.ts` (lab only); `reference-ranges.json` was regenerated twice, identically. The site was never affected.
- **New rules:** K-23 (the flow changes form) and K-24 (state changes move). Corrected: K-10 (trails are 10 to 30 % of the route), K-11 (packet and label limits count the source), K-19 (labels and marks may appear on their beat; containers never do), K-20 (re-measured from pixels: 27 to 94 % moving, longest still 0.27 to 2 s), and K-22 (now a MUST: 7 to 12 animated nodes).
- **Checks:** `covers.cjs` now counts animated nodes and measures the drawing's extent at the hold. All three round 42 covers failed: 25, 36 and 30 nodes, and GengaRate and Visibility under-filled the card.

**GengaRate,** rebuilt from `mcp/MemoryVariant` on the real mechanism (`SessionService.Refresh`). A session keeps two hashes, current and previous, not a chain. The client's token is hashed at REFRESH and matches current. The hashes rotate, the expiry slides, and the new token rides back to the cookie. The stolen copy's old token matches previous, so the session is revoked. Checks: the static test passes, and `covers.cjs check` gives `ok: true` with 12 nodes, extent y 20, 268 × 148. Motion: 82 % moving, longest still 0.73 s at the hold, median trip 600 ms. Brief: `docs/redesign/covers/gengarate.md`.

**Review page:** round 43: `r43-gengarate` (motion). Docs RAG and Visibility follow once GengaRate proves the system.

**Verdict (2026-11-26):** approved: "That looks good, let's try the other two."

### Round 44: Docs RAG and the visibility engine, on the same system

Both were rebuilt the way GengaRate was, and reading each repository again corrected both of round 42's stories.

- **Docs RAG,** from `LedgerScene` (`docs/redesign/covers/docs-qa-copilot.md`). Retrieval has no score cutoff: `retrieve` always returns the `K = 8` nearest chunks. "Not found in these documents." is Claude's reply when they don't hold the answer, so low scores no longer appear to cause it. The two questions ride to a BGE-SMALL chip and hold while they're embedded. Every chunk's bar fills at once and the nearest light. The answer streams, and its citation lights the page chip, the source chunk's page and the citation row. The second question gets NOT FOUND. Checks: 12 nodes; extent y 20, 268 × 124; 78 % moving; longest still 0.33 s; median trip 400 ms (retimed to Ledger's 0.07 legs after a first pass measured 300 ms).
- **Visibility,** drawn from the app itself (`docs/redesign/covers/2d-visibility-engine.md`): the floor, and the side panel's Method toggle and legend. It shows the README's own pair of pictures, the same ray under All walls (every wall checked) and then under Grid (only the squares it crosses and their walls light, in order), then the fan and the lit area. The app's Work meter stays out (K-17). Checks: 12 nodes; extent y 20, 268 × 126; 63 % moving; longest still 0.80 s; median trip 700 ms.
- Both pass `cover-standard.test.ts` and `covers.cjs check` (`ok: true`).

**Review page:** round 44: `r44-docs`, `r44-visibility` (motion).

**Verdicts (2026-11-26):** both approved. On Docs, Tristan asked what the bottom row of the question card is. It's the app's ask box (`app/page.tsx`: a textarea and the Ask button, under the example questions), kept as quiet detail (K-22); it doesn't act because the loop opens with the questions already asked. The three covers stand as built in rounds 43 and 44.

### Round 45: the CV, built from its LaTeX (PLAN-growth §6 item 4)

The CV viewer shows Tristan's real CV. `pnpm cv:build` (`scripts/build-cv.js`, replacing the placeholder `prepare-resume.js`) reads `C:\Studio\career
esumes\Morton_Tristan_CV_2026_SWE.tex`, the file the site's content came from and the one its "Read CV" names. It compiles it with tectonic and the ResumeSans fonts as the career pipeline's `build_resume.py` does (the PDF comes out within a byte of the career build), renders the pages, and parses the .tex into `cv.json` (`scripts/lib/cv-tex.js`, written for this CV's macros on upstream's inline reader). The outputs are committed; the URL stays `/resume.pdf`.

- **The web view** now reads like his PDF, not upstream's: bold section titles, "Title – subtitle" or "Project | repo" on one line with the date right, stacked on a phone, the contact line in one block. The toolbar shows "Updated" and the .tex's last commit date instead of a tag. Upstream's disclaimer line, which his PDF doesn't carry, is gone.
- **Guards:** the build refuses a source that mentions a GPA or names the Formwork platform. `check:public` flags a CV built from uncommitted changes or older than the .tex's last commit (only where the career repo is on disk). `cv-tex.test.ts` covers the parser and the committed CV.
- **Docs:** the content procedure (`other-content.md`, "The résumé"), the content README, REPLACE-BEFORE-PUBLIC and GATES.

**Review page:** round 45: `r45-cv`. It asks whether the site should keep the 2-page CV or show the one-page SWE résumé.

**Verdict (2026-11-26):** sent back for the document: "I'd prefer my one-page resume honestly. Just make sure everything reflects that its the resume, not the CV." He also asked whether the site updates by itself when the resume changes: not yet. A rebuild is one command after the .tex is committed, and `check:public` flags a stale build.

### Round 46: the one-page resume

- **The source** is now `Morton_Tristan_Resume_2026_SWE.tex`, his one-page SWE resume (the low-level `_LL` variant stays a career-pipeline file). The command is `pnpm resume:build` (`scripts/build-resume.js`, `scripts/lib/resume-tex.js`); `RESUME_TEX` and `RESUME_FONTS` override the paths.
- **The parser** learned the resume's one difference: a project's repo link sits where the CV has a date, and the research study has no right side but has bullets. A line followed by a bullet list is now always an entry.
- **Every visible "CV" says resume:** the hero's "Read resume", the viewer's title "Resume", "Download resume" in the command palette, and the viewer's labels and alt text (`data/ui.json`). Internal names (`CvViewerModal`, `cv.json`, the `cv` copy keys) stay; nothing a visitor sees uses them. The evidence notes in `projects.json` still cite the CV .tex, where those facts come from.
- **Checks:** `resume-tex.test.ts` (12 tests with the viewer's) and the quick check pass; both views checked on desk and phone, no console errors.

- **It rebuilds by itself** (Tristan's choice: "commit it too"). A post-commit hook in the career repo (`scripts/hooks/career-post-commit.sh`, installed as `C:\Studio\career\.git\hooks\post-commit`) runs whenever a commit there changes the resume .tex, with no session needed. It builds here in the background and commits only the resume files as "Resume: rebuilt from career <hash>" on the current feature branch, logging to `.git/resume-hook.log`. On `main`, detached or mid-merge, it rebuilds and leaves the files uncommitted; it never pushes. Tested on scratch copies of both repos: a resume commit (rebuilt and committed, matching version), an unrelated commit (nothing ran), and the site on `main` (rebuilt, not committed).

**Review page:** round 46: `r46-resume`.

**Verdict (2026-11-27):** approved. Handoff R6 (`docs/redesign/handoffs/R6-covers-and-resume.md`) follows.

### Round 47: Stats from his real GitHub (PLAN-growth §6 item 8)

Tristan picked item 8 over the covers. His calls in chat: Stats comes back as the GitHub card alone, since everything in the number band was placeholder; and on LeetCode and the other platforms, "i do but i dont want to display them right now. make sure the site can add them in the future though".

- **The export.** The weekly sync (`scripts/sync-live-data.js`) now asks GitHub for the calendar's dates as well as its counts and writes the year's days to `data/github-contributions.json` (`[date, count]` pairs, published at `/data/` like the other files), from the same answer as the card's headline in `achievements.json`. Both are written on every run that reaches GitHub; the drift gates on contributions, PRs and the streak are gone, because a gated headline would disagree with the heatmap beside it (languages keep theirs). `fetched` is the calendar's last day. `pnpm sync:github` (`--only=github`) refreshes the card alone, with the `gh` CLI's login when `GITHUB_TOKEN` is unset. The workflow carries the new file. The site calls no API.
- **The data, checked.** 1,079 contributions, 144 PRs, an 11-day longest streak and top languages for `trism-prism`, Nov 23, 2025 to Nov 26, 2026. The total equals his public profile's heatmap fetched without a login (1,079; four days differ by one only because the logged-in calendar counts in his time zone). The account has no restricted contributions. `validate-data.js` checks the days (consecutive, real dates, counts) and fails if the card's total, longest streak or date disagree with them; both seeded faults were caught.
- **The heatmap** reads the export (`calendarData.ts` `getContributions`); the placeholder series, the live-load path, its skeleton, pulse and "loading" copy are gone, so the card renders complete at once.
- **Stats is back** (`sections.json`: no longer hidden): "By the _numbers_", "My GitHub over the last year". The band shows only sourced numbers (`src/pages/stats/statsGroups.ts`, split from `StatsBand.tsx`): a tile without a number hides, the credential tiles hide while Achievements is hidden, and a group needs two tiles. Today none qualifies, so the section is the GitHub card; the "Coding Platform Profiles" heading goes with the band, and the cards' grid areas follow the platforms that exist. `personal.json` `impact` is removed (now optional) and `highlights` is empty. The machine view's empty "## Impact" became a "## Stats" block with the GitHub line.
- **Platforms, ready for later.** The LeetCode, GeeksforGeeks and HackerRank placeholders are out of `achievements.json`; the cards, copy and LeetCode sync stay. `stats-section.test.tsx` proves a LeetCode record brings back its card, the competitive group and the heading. The steps are in `other-content.md`, "Stats and platform numbers".
- **Checks:** desk 1280, wide 1920 and phone 400 at 2× captured and looked at, no console errors; the sync test covers the export, a GitHub outage and `--only`; `scripts/check.ps1 -Tier full`.

**Review page:** round 47: `r47-stats` (Stats as the GitHub card) and `r47-streak`. The current streak reads "0 days" (none on Nov 25 or 26): true on the export date, but a weekly export makes it stale between syncs. A keep, B date it ("Streak on Nov 26", recommended), C replace it with active days.

**Round 47 verdicts (Tristan, 2026-11-27): both sent back.** On `r47-stats`: change the heading to simply "Stats", and give the top-languages bar more varied colours, the languages' own brand colours or the prism colours of the mascot and the site. On `r47-streak`: do it the same way upstream does, and, since covers missed so much when upstream's method was recreated, check thoroughly that nothing was missed in setting this up.

### Round 48: Stats, upstream's way

- **The heading** is "Stats" (`sections.json`), the line under it unchanged.
- **The languages in colour.** Each top language takes GitHub's own colour for it (linguist's, as his profile draws it): the sync asks GitHub for `node { name color }` with each repo's languages and writes `color` beside `name` and `percent` (`coding_platform_stats.github.languages`; typed, and validated as `#rrggbb`); a recolour counts as a move for the languages gate. `GitHubCard.tsx` draws `language.color`, falling back to the lilac shades for a language GitHub gives no colour. Today: TypeScript `#3178c6`, C# `#7355dd`, Python `#3572A5`, C++ `#f34b7d`, Jupyter Notebook `#DA5B0B`, CSS `#663399` (from GitHub's API, 2026-11-27). Like the heatmap's greens, a data colour read by convention. The prism alternative (cyan, violet, peach, lilac) is on the board as B.
- **The heatmap is live, as upstream's.** Upstream's streak is current because the heatmap is fetched in the visitor's browser from the public contributions API (`github-contributions-api.jogruber.de/v4/<user>?y=last`, 10 s timeout, module cache, failure drops the heatmap from the card) while the headline is the weekly sync's behind 5% drift gates. Round 47's export replaced that, which is why its streak went stale. Restored to upstream's: `calendarData.ts` fetches live for `trism-prism` (upstream's request, replacing the old placeholder series), `ContributionCalendar.tsx` has its loading path back (the skeleton, still without the pulse per round 10), the sync's GitHub gates and `fetched` date are upstream's again, `data/github-contributions.json` and its validator checks, public-file entry and workflow lines are gone, and the CSP's `connect-src` allows the API, as upstream's does. `--only=github` and the `gh` login fallback stay (they change nothing upstream does). AGENTS.md and PLAN-growth item 8 now say the heatmap reads his own year live.
- **The check against upstream** (`C:\Studio\_inbox\sagar-site-analysis\source`): every file in `src/pages/stats`, the GitHub copy in `personal.json`, `sections.json`, the GitHub half of `sync-live-data.js`, and the CSP, diffed. What differs is only approved: the newest weeks that fit instead of sideways scrolling (round 17, S-6), the four tiles on phones (round 18), no day picker (round 19, S-7), the Lantern styling and greens (round 10), the band and platforms shown only with sourced numbers (round 47), and the colours above. The live API answered for `trism-prism` with 370 days totalling 1,079, the headline's number.
- **Worth knowing:** as upstream's, each visit asks a third-party server for the year, so it sees the visitor's IP; the weekly headline can trail the live total by a few between syncs.
- **Checks:** desk 1280 and phone 400 at 2×, plus the language bar both ways at 2×, looked at, no console errors; the sync test covers colours, the gates, an outage and `--only`; `stats-section.test.tsx` stubs the API; `scripts/check.ps1 -Tier full`.

**Review page:** round 48: `r48-stats` (the heading, and A GitHub's colours as built or B the prism) and `r48-streak` (live as upstream's, and the audit).

**Round 48 verdicts (Tristan, 2026-11-27): both approved.** `r48-stats`: A, GitHub's colours (kept as built; STYLE-SPEC D-29's Stats line now says so). `r48-streak`: the live heatmap and streak as upstream's, and the audit, approved. PLAN-growth §6 item 8 is done.

**After round 48 (Tristan, 2026-11-27):** the two untracked pre-fork files (`docs/PRD.md`, the October PRD, and `docs/fable-portfolio-master-prompt.md`, a brief for an earlier rebuild) went to the Recycle Bin at his word, and AGENTS.md no longer guards them. The CSP fault found in round 48 is fixed: Vite inlined JetBrains Mono's cyrillic-ext subset (under the 4 KB limit) as a `data:` font, which `font-src 'self'` blocked with a console error on every load since round 38. Fonts now always ship as files (`build.assetsInlineLimit` in `vite.config.js`), so the CSP stays strict; the built site's console is clean, and the live heatmap still loads under it.

### Round 49: the mark, the icons and the social image (PLAN-growth §6 item 5)

Tristan: start item 5. What's placeholder: the nav's initials (`navigation.mark`), every favicon and app icon (`public/favicon_io`, `favicon.ico`, drawn from `src/assets/brand/maker.json`: upstream's blue circle with "TM"), the manifest's description, and `public/og-image.jpg` (the same circle).

A design round, nothing built yet. Three marks, each drawn at 16 and 32 px, as 180 and 512 px app icons and in the nav's 44 px plate, by a script that reads the lantern's pixel map from `lanternArt.ts`:

- **A · The lantern** (recommended): the prism-lit lantern on the night. 32 px is the exact map at one pixel each; 16 px and the nav use a smaller hand-placed lantern (9 × 14), in the nav on the lockup's 2 px grid (P-1). The app icons hang it on its chain in the hero's dotted pool (dithered dots, P-3, P-4).
- **B · The initials**: "TM" in Young Serif on a stone plate, a T alone at 16 px.
- **C · The ı with its lantern**: the lockup's dotless ı with the lantern as its dot; only the lantern fits at 16 px, and the nav needs half-size pixels (a P-1 exception).

The social image (1200 × 630) is the real hero at rest, captured with everything interactive hidden: Facet on the T, the lantern on its chain, the name and the role line, the pool following the lamp. `og:image` still waits for the domain (REPLACE-BEFORE-PUBLIC).

**Review page:** round 49: `r49-mark` (A, B or C) and `r49-social`.

**Round 49 verdicts (Tristan, 2026-11-27): both sent back.** `r49-mark`: make a custom profile-picture style avatar of the mascot, and work through the branding thoroughly, with versions, variations and discovery questions to narrow the style down exactly. `r49-social`: remove the mascot and the role tag; instead of an unlit room, something more magical and fantastic, several previews to narrow down; it should catch the eye without being loud or over the top, and never put off a recruiter.

### Round 50: Facet as the avatar, and magical previews (discovery)

- **Six avatar variations** from Facet's master sprite (`tools/facet/out/master.png`) in his own pixels, scaled by whole numbers, each at 256, 64, 32 and 16 px, varying one thing at a time: V1 bust on the lantern's dotted light, V2 bust on a dithered prism wash, V3 a round portrait on a stone ring, V4 the hood alone on lilac, V5 wider with the scarf on a deep violet plate, V6 V1 with two cyan glints in the void (a canon change, asked rather than assumed: C-4 keeps his palette inside the sprite).
- **Nine discovery questions** on the board (`r50-questions`): detail (his pixels or a finer bust drawn with PixelLab from his model sheet), crop, ground, frame, the face, a pose, facing, the 16 px tab icon, and three mood words.
- **Four link previews** (1200 × 630, 3 px pixel grid, Bayer dither, seeded): the name alone with the lantern as its ı's dot on its chain, plus one kind of magic each: Starfall (prism motes and sparkles), Aurora (dithered ribbons of the light), Spell circle (a rune ring in perspective) and Prism shards (crystal facets like his pauldron).
- Nothing on the site changed; the scripts are scratch until a direction is picked.

**Review page:** round 50: `r50-avatars`, `r50-questions`, `r50-social`.

**Round 50 verdicts (Tristan, 2026-11-27): all three sent back, with direction.** `r50-avatars`: he'll attach reference images; the next avatars take their poses only (not their art style, colours or lighting) as new pixel-art renditions of Facet, and wait for those references. `r50-social`: Starfall, expanded; ideas and references to follow with the avatar ones. His answers to `r50-questions`:

1. Detail: the same pixel-art style as the hero and these.
2. Crop: depends on the reference, generally V5 (wider, with the scarf).
3. Ground: a background, darker or at least dreary and mysterious; light colours are fine but not only light. The vibe of the GitHub README, or a cavern with prismatic crystals softly glowing; in Facet's own style, and explicitly a background, never the focal point.
4. Frame: the square stone plate is good, but the piece must crop to a circle and still look complete.
5. The face: the void, as it is.
6. Pose: per the reference; otherwise preparing a spell or buff, holding the sword or the lantern. Facing the viewer, or slightly angled but mostly front facing, unless a reference does otherwise.
7. Facing: covered in 6.
8. Browser tabs: a prismatic "TM" (his initials), for tabs only, for now.
9. Mood: enigmatic, arcane, iridescent.

### Round 51: Facet in his reference poses, the tab icon, Starfall (PixelLab)

Tristan sent six pose references (poses only: not their style, colours or lighting) and one background reference for a single Starfall option; the other previews follow the general Starfall theme. My code-drawn avatars from approved frames were "not pixel art enough", and the trial had 2.7 generations left, so he set up the paid plan (Tier 1: Pixel Apprentice, 2,000 generations).

- **Endpoint:** `generate-image-v2` (Pro): Facet's master as both the subject reference and the style image, his 28-colour palette as `target_palette` (with `style_options.color_palette` off), no background, a 128 px canvas, seed 51. It returns four candidates per call and costs **10 generations a call**; a 400 × 210 background returns one image for the same 10. `pixellab.py run` handles its background job unchanged. No reference image was uploaded: each pose is described in words in `tools/facet/requests/avatar-*-01/request.json`.
- **Poses** (`gen/avatar-{shoulder,stride,glance,vigil,seated,stance}-01`): all on-model (hood, void face, scarf, pauldron, satchel, prism sword, his palette). Picks: shoulder 0, stride 3, glance 0, vigil 1, seated 0, stance 2, plus shoulder 2 (an open hand with prism sparks) as "preparing a spell". The glance came back as back views, none looking at the viewer. The stance keeps one sword (F-4: one sword and the back dagger).
- **Cavern** (`gen/avatar-cavern-01`): four 128 px caverns in his style (rock, stalactites, prism crystals glowing in the lower corners, violet haze in the middle). Each avatar is the pose on cavern 0, hard alpha, a 100 px square crop from above the hood to past the waist, at 5×, with a circle crop and 64 and 32 px sizes.
- **Tab icon:** hand-placed pixel letters "TM" (13 × 9 at 16 px, doubled at 32), the prism one flat colour per column (cyan, violet, lilac, peach; dither broke 1 px strokes into a checker), on a dark stepped plate. Tabs only, per his answer 8.
- **Starfall** (`gen/social-starfall-{ref,lake,shower,crystal}-01`): 400 × 210 backgrounds in his style on the site's night tones and the light, so 3 px per pixel at 1200 × 630, with the name and the lantern on its chain drawn by the earlier code. The reference one: the ruined temple on a floating rock, a violet and peach nebula, distant spires, falling stars.
- **Spend:** 130 generations this round; 1,870 left. The compose, tab and preview scripts are scratch until a direction is picked.

**Review page:** round 51: `r51-avatars` (pose and cavern), `r51-tab`, `r51-social`.

**Round 51 verdicts (Tristan, 2026-11-27): all three sent back, with direction.** `r51-avatars`: the vigil (he also liked 1, sword on the shoulder, and 2, mid-stride); make 5 or 6 variations of the vigil that change the scarf, pose, perspective and so on. `r51-tab`: it needn't be pixel art; iridescent crystals, a few variations in different art styles, prismatic gradients rather than clearly separated colours. `r51-social`: the crystal ridge, but too loud: too much going on, taking from the name; lower the crystals or keep them out of the foreground.

### Round 52: six vigils, a crystal TM, a quieter ridge

- **Vigils** (`gen/avatar-vigil-{wind,kneel,below,turn,watch,wrapped}-01`, seeds 61 to 66): the round 51 request with one thing changed each. Picks: wind 3 (scarf and coat blown sideways), kneel 3 (one knee down, the cloak spread, the sword centred), below 2 (the cloak framing the sword), turn 3 (three-quarters, scarf over the shoulder; its pauldron came out cyan, off model), watch 0 (head raised, the hood still a void), wrapped 2 (the only candidate with the sword still planted). Same cavern and crop as round 51.
- **Tab icon:** five vector styles with one smooth iridescent ramp (cyan, sky, violet, orchid, peach, mint) on a dark rounded tile: faceted gem letters (a deterministic low-poly mesh clipped to the letters), a crystal shard with TM engraved, holographic foil in Young Serif, a glass outline, and a crystal tile with TM cut out. Foil and tile read best at 16 px. This is an icon, not interface text, so C-2's no-gradient-text rule isn't touched; if one is picked, STYLE-SPEC gets a line saying so.
- **Ridge** (`gen/social-starfall-crystal-0{2,3}`): 2 keeps small crystals along a distant ridge at the bottom (its sky has some flat banding); 3 has only a few.
- **Spend:** 80 generations; 1,780 left.

**Review page:** round 52: `r52-vigils`, `r52-tab`, `r52-ridge`.

**Round 52 verdicts (Tristan, 2026-11-27):** `r52-vigils` approved, F (the scarf wound high). `r52-ridge` approved, 2. `r52-tab` sent back: style 3 (holographic foil), with a colour scheme closer to the mascot's.

### Round 53: the avatar and the preview built; the foil in his colours; the nav mark

- **Built, the avatar** (`tools/brand/avatar.py`): vigil F (`gen/avatar-vigil-wrapped-01` frame 2, hard alpha) on cavern 0, cut at whole-number scales so the pixels stay square: `public/brand/avatar.png` (100 art px ×5, the profile picture for other sites), and the app icons `apple-touch-icon.png` (90 ×2), `android-chrome-192x192.png` (96 ×2) and `android-chrome-512x512.png` (the whole 128 px scene ×4). The tab icons stay the old circle until the foil is picked, and `scripts/generate-brand-icons.js` (`pnpm brand:icons`) now writes only the tab icons, so it can't overwrite the app icons.
- **Built, the preview** (`tools/brand/social.cjs`): ridge 2 (`gen/social-starfall-crystal-02`, 400 × 210 at 3 px per pixel) with the name in Young Serif and the hero's lantern as the dot of its ı on its chain, to `public/og-image.jpg` (1200 × 630, JPEG). `index.html` declares 1200 × 630, and both alt texts describe the new image. `og:image` itself still waits for the domain.
- **Manifest:** the placeholder description is the site's real one (the Open Graph description from round 34).
- **The foil in his colours**, three ramps from `tools/facet/out/palette.gpl` on his darkest plum (`#201623`): A, the hood's plums rising into the pauldron's opal; B, the pauldron's opal pastels with its cyan and blue glints; C, the sword's cyan through violet to its amber.
- **The nav mark**, three options on the real 44 px plate (mocked from the round 49 nav capture: the machine had 0.4 GB free and the headless capture couldn't run): A, the hood's opening cut from the avatar, 20 art px on the hero's 2 px grid (P-1: the whole avatar would have to be scaled by a fraction to fit); B, the foil TM without its own tile; C, the initials as now.

**Review page:** round 53: `r53-built`, `r53-tab` (A, B or C), `r53-navmark` (A, B or C).

**Round 53 verdicts (Tristan, 2026-11-27): all approved.** `r53-built`: good. `r53-tab`: C, the sword's colours. `r53-navmark`: B, the foil TM.

**Built (D-33), PLAN-growth §6 item 5 done:**

- `tools/brand/mark.py` outlines "TM" from Young Serif's own glyphs (fontTools, from the WOFF), at the approved size, tracking and baseline, and writes the foil in the sword's colours with its sheen: `public/favicon_io/mark.svg` on the plum tile (the SVG favicon, and the source of the PNG and ICO), and `src/assets/brand/mark.svg` without the tile, for the nav. Outlined, so it renders the same in a favicon, which can't load a web font.
- `scripts/generate-brand-icons.js` (`pnpm brand:icons`) renders the tab icons from it: 16 and 32 px PNGs and the ICO (16, 32, 48). It never writes the app icons, which are the avatar.
- The nav plate shows the mark at 36 px (`NavBar.tsx`, decoration; the button's label names it); `ui.json`'s `nav.mark` initials are gone, with their type and validation. `index.html` and `404.html` point their SVG icon at `mark.svg`.
- The upstream placeholder is gone: `MakerMark.tsx`, its CSS module and test, `maker.json` and `maker.svg`.
- STYLE-SPEC D-33 records the brand, and C-1 names the mark.
- **Verified:** the nav at 1280 at 2× (the mark at 36 px in the plate, loaded, decoration with the button's label); the tab icons at 16 and 32 px on dark and light bars; the built site's full scroll with no console errors; `scripts/check.ps1 -Tier full` OK (159 tests; the two MakerMark tests went with it). The machine ran out of memory several times this round (Chrome and many Claude sessions); builds and the dev server crashed until Tristan freed some.

### Round 54: the org logos (PLAN-growth §6 item 6)

Tristan: start item 6, and show the official logos and the plain stone tile side by side; Formwork's logo from its public site. Today `src/utils/orgLogos.tsx` draws the same "[Logo]" square for every organisation, in the Experience and Education cards' 44 px stone tile and the Experience window's header.

- **The rules, checked:** JMU's brand guide (jmu.edu/identity, Logos & Marks): the logo whole and unaltered, the white version on dark backgrounds, never under a quarter inch high (about 24 px), with its ®; the block JMU may stand alone "in some circumstances"; JMU treats any associated mark or letters as its trademark, says nothing on students' personal use, and refers licensing to the JMU Foundation. NOVA (brand.nvcc.edu, via search; the site wouldn't open in the browser): the two-colour logo primary, one-colour green or black, every word legible. Formwork: no published rules; its own icon from its site.
- **Files, downloaded with his approval, outside the repo for now:** JMU's `jmu-block-rgb-white.png` (3300 × 1200, from its brand page), Formwork's `icon.svg` (one orange path), NOVA's header logo SVG (gold NOVA, green college name, a divider; no scripts or links in either SVG). The site's client logos on Formwork's page are left alone (never name the client).
- **Three options, in the live cards:** A, no logo: `getOrgLogo` returns nothing, so each card draws its own fallback icon on the stone tile (Building2, GraduationCap), as upstream does for an organisation without a logo. B, the official marks fitted into the 44 px tile (JMU's block is then 13 px tall, under its minimum). C, the plate widened to 80 px for the wordmarks, so JMU's block meets its minimum (the school names then start right of the line under them). B and C show NOVA's gold "NOVA" without the college name, which its rules may not allow.

**Review page:** round 54: `r54-logos` (A, B or C, or a mix).

**Round 54 verdict (Tristan, 2026-11-27): approved, A.** Plain tiles for everything, no logos; and make sure the symbols on the tiles render correctly, since they looked cut off or missing in the sample. They did: the board's A image came from my injected copy of the icons (one path of the cap dropped, and lucide's `building-2` is only a re-export in this version, so it drew nothing), regenerated when I re-ran the capture for NOVA's clipped A, and not looked at again. My error; the site's own icons were never affected.

**Built (PLAN-growth §6 item 6 done):** `src/utils/orgLogos.tsx` is gone. `EntryHeader` draws its `icon` prop (renamed from `fallbackIcon`, since it's no longer a fallback) at 20 px in the 44 px stone tile: `Building2` for Experience, `GraduationCap` for Education; the Experience window's header draws `Building2`. The downloaded logo files stay out of the repo. **Verified** in the site as built, no injection: every tile on desk (1280) and phone (400) at 2× and the window's header tile hold the whole icon inside the tile (all of its paths), no console errors.

**Round 54 committed** (`79a02cc`).

### Round 55: Formwork's scene, the concept (PLAN-growth §6 item 9)

Tristan: start item 9. Followed `add-cover.md` (the `portfolio-cover` skill). Brief and storyboard: `docs/redesign/covers/formwork-agent.md`.

- **Mechanism, from the CV's public wording only:** a custom AI agent integrated over MCP (tool definitions, REST API connections), requests through the platform's Next.js gateway with JWT auth, Spring Boot services on PostgreSQL, accuracy checks before going live. No platform or client named.
- **Built from the kit:** `covers/scenes/AgentGatewayScene.tsx`, copied from `gate/MiddlewareVariant` (a request through nested layers, served or denied) with its stage, layers, rail and 5.6 s clock kept: the agent's call passes MCP and the gateway's JWT check to POSTGRES (the core lights, two result rows fill), the answer rides back as its own green packet and the agent's accuracy check passes, then a call with an invalid token is denied at the gateway. Beats from `kit/beats.ts` (`flight`, `pulse`, `filling`). It exports its stage and front layer, so the drawing exists once.
- **Shown in Experience:** `experience/scenes/FormworkScene.tsx` puts that stage in the Experience `Frame`, which letterboxes the 16:10 stage in the card's column (331 × 262 at 1280), the phone strip (358 × 180) and the window's row slot (424 × 708), where the kit `Shell` would stretch it. Scene key `agent-gateway` (registry, `EngagementSceneKey`), on the role and its engagement in `experience.json`. The scenes' signal is `SCENE_TINT`, the light's violet, in the registry, replacing upstream's blue on the card and in the window.
- **Fixed while looking:** the rows' `rgba` fill (K-7) became the kit's `W03`; 1.6 s of dead air after the answer; 18 animated nodes with a second answered call (spread the beats instead, 12); the gateway's pass pip, hidden under the packet on the rail, moved just off it (as the template's cache hit).
- **Checks:** cover standard 5/5; `covers.cjs` `"ok": true`; every beat looked at in the stills; in place at 1280 and 400 at 2×, no console errors.
- **Open on the board:** violet (passes) or lilac (Tristan's round 9 pick for drawn signals, but too pale for the kit's tint check), and whether the window's tall scene column should become a 16:9 banner. Motion review follows concept approval.

**Review page:** round 55: `r55-concept`, `r55-tint`, `r55-place`.

**Round 55 verdicts (Tristan, 2026-11-27):** `r55-tint` approved, violet. `r55-place` approved: do what upstream did (keep the window's tall scene column). `r55-concept` sent back: build the scene from the platform's actual agent integration architecture on its newest branch (it may have changed since he worked on it, and the portfolio shouldn't show something different from the code), with a Sonnet agent sent to explore it first, as every other cover was built from its repository. Before anything else he asked for a handoff: [R7](handoffs/R7-brand-and-formwork-scene.md), which carries the next steps.

### Round 56: Formwork's scene, rebuilt from the code (PLAN-growth §6 item 9)

Picked up from R7. Brief and storyboard rewritten: `docs/redesign/covers/formwork-agent.md`.

- **The repository, read only:** the platform's repository, local clone, on the branch Tristan named (the newest, 2026-11-27). The remote, read through the GitHub API without touching the clone, showed the clone 5 commits behind, none of them in the agent code, so nothing was fetched. A Sonnet agent mapped the agent integration through `git show` and `git grep` on that branch, never the working tree, with file and line for every claim. I read each hop it cited myself before using it: the gateway's forwarding, the run handed to the AI service, the tool catalogue and the direct tool call, the write gate and its receipts.
- **What the code showed, against round 55:**
   - The JWT gateway sits between the person and the platform, not between the agent and its tools. The platform hands each run to a separate AI service, which calls the model.
   - The agent's tools are the platform's own operations, served as an MCP catalogue. The agent calls them directly on the platform, as a signed service call.
   - A read runs at once. A write needs a receipt and, unless routine, waits for the person's approval in chat. Only the person's own instruction counts as approval.
   - Nothing gates answers at run time. The CV's accuracy checks were before go-live, so the runtime accuracy pip is gone.
   - The tracked brief describes the flow's shape only, with no file names, endpoints or code from that private repository.
- **One CV line the code doesn't match:** the QA bullet puts the JWT auth-caching bug "in the Next.js gateway". In the code the JWT gateway is a Spring service, and the Next.js app holds and sends the token. Asked on the board; the copy is unchanged.
- **Rebuilt from `AgentCoreScene`** (callers, a gateway that permits or denies, a tool grid, a run beneath it), the nearest kit cover for the real flow, with its stage, panels, 6 s clock and forms kept.
   - The story: the request passes the gateway (green) and starts the run; a tokenless caller is stopped (amber); the run calls a write tool straight up into the grid, where the call holds, and the person's dot pulses to ask; the approval passes the gateway, the receipt (the template's dashed PROD slot) fills, the call goes on into POSTGRES and the run ends (green).
   - The answer's stream back through the gateway is the template's callback wire, drawn but not animated.
   - Key `agent-gateway` and the exported stage and front are kept, so `FormworkScene` stays a thin wrapper (its focus and texture now the template's).
- **Fixed while looking:** the held write didn't read as waiting on a person (the review pulse added); POSTGRES's label left the composition box; drawn sat just under the kit's floor (the catalogue's title bar, the stream wire, a second stored row and the run's status bar added); GATEWAY outgrew its box and AGENT touched the status bar on the phone strip (GATEWAY centred above its box, the bar moved).
- **Checks:**
   - Cover standard 5/5.
   - `covers.cjs` reports `"ok": true` in amber, the tint the kit's ranges were measured in.
   - In violet, drawn reads 0.067 against the 0.085 floor. The template itself reads the same in violet: the measure's brightness threshold meets a darker tint. Recorded in the brief and on the board.
   - Every frame of one loop looked at, twice.
   - In place (desk card at 1440, phone strip at 390, the window), captured headlessly because the browser pane couldn't render with 0.6 GB of memory free.

**Review page:** round 56: `r56-concept` (stills and in place), `r56-cv` (the CV line).

**Round 56 verdicts (Tristan, 2026-11-27):**

- `r56-concept` approved. Update the CV too: the architecture hasn't changed since he built the integration, so he misremembered when he wrote the bullet.
- `r56-cv` approved. The caching bug had nothing to do with the MCP or agent architecture. It was in how the Next.js app held, stored and sent the token. Reword it to match.
- In the session he chose "in the Next.js frontend" (the same length, so the one-page resume's lines don't move), and the full resume flow with commits.

### Round 57: the CV line reworded, and the scene's motion

- **The CV and resumes** (career repo, `docs/resume-rules.md`'s replace flow):
   - "in the Next.js gateway" became "in the Next.js frontend" in the CV, the SWE resume and the SWE_LL variant.
   - Each was rebuilt as PDF and DOCX, with the old sets in `archive/resumes/` (`_old_2026-11-27`).
   - Pages and text lines are unchanged (CV 2, resumes 1). Word reads the same page counts and wording from the DOCX files.
   - please-hire-me's `data/resume.*` (untracked there) were synced.
   - Its `verify-conversion` crashes reading `pdftotext` output on this machine, and fails the same way on the old resume, so the crash isn't from this change; it's left for Tristan.
   - The career check passes on its full tier. Committed there as `c4ceb67` on its current branch.
   - Its hook rebuilt the site's resume here as `2106cf5` (`public/resume.pdf`, `resume-pages/`: only the bullet and the version stamp changed). Both viewer views show the new line.
- **The site's copy:** the Formwork QA bullet in `data/experience.json` reads "in the Next.js frontend". It shows in the window's Full details, captured and looked at.
- **The motion:** two loops stepped at 30 fps (`clip.cjs`), with the round 56 checks' sheet beside the kit references.

**Review page:** round 57: `r57-motion`, `r57-wording`.

**Round 57 verdicts (Tristan, 2026-11-27):** `r57-wording` approved. `r57-motion` sent back: without the story beside it, he couldn't tell what the agent's filling bar did, what the cards on the left were, why the second dot through the gate mattered, or why the bottom dot was stopped, and the held write didn't read as waiting for him. "Overall it's good, but could be better."

### Round 58: Formwork's scene, made to explain itself

The scene had to be read with its story beside it. Each confusing mark either went or was replaced by one that says what it is in place. Brief and storyboard rewritten: `docs/redesign/covers/formwork-agent.md`.

- **One caller.** The tokenless caller and its amber stop are gone. The contrasting case is now read against write, which is what the code turns on: the agent's read goes up to a tool and straight back; its write stops at its tool.
- **The wait is shown where the person is.** An APPROVE card appears under the person's chat (the platform puts one in chat). The approval leaves from it in green, and the card goes, so the second dot through the gateway is visibly the person's yes.
- **No marks that need explaining:** the run bar, the receipt slot and the done pip are gone.
- **The loop closes on the person:** the answer comes back through the gateway and writes the chat's reply line.
- **Labels:** GATEWAY, MCP, AGENT, APPROVE. The static rule allows 4, so POSTGRES's label gave way to APPROVE; the cylinder reads as a database. Asked on the board.
- **Fixed while looking:**
   - 5 packets broke K-11's 4: the read and the write became one packet, as one agent's two calls in a row.
   - A `scale` loop on the APPROVE label overwrote the transform that centres it, so the word sat off the card; it now has its own opacity loop.
   - The card stayed lit after the approval left: it now goes as the approval leaves it.
   - The extent fell to 257 without POSTGRES's label: the database moved right, to 267.
- **Checks:**
   - Cover standard 5/5.
   - `covers.cjs` reports `"ok": true` in amber. In violet, drawn reads 0.070, above the template's own 0.067.
   - 11 animated nodes, at most 2 packets on screen.
   - Every frame of the final loop looked at.
   - In place on the desk card, the phone strip and the window, captured headlessly.

**Review page:** round 58: `r58-concept` (stills, in place, and the motion together, since the concept changed), `r58-label` (APPROVE in place of POSTGRES).

**Round 58 verdicts (Tristan, 2026-11-27):** `r58-concept` approved, concept and motion. `r58-label` sent back: bring POSTGRES back, and replace APPROVE with a green checkmark or another symbol that means the same.

### Round 59: POSTGRES back, a green check on the approval card

- The approval card now carries a green check, drawn inside the card's own group. The word, its loop and its label are gone, so the scene has 10 animated nodes.
- POSTGRES is back as the fourth label, centred under the cylinder. The cylinder returned to x 273, so the label stays inside the composition box; at x 283 it would leave it.
- **Checks:**
   - Cover standard 5/5; types clean.
   - `covers.cjs` reports `"ok": true` in amber (drawn 0.090, 4 labels, 10 nodes, extent 267). In violet drawn reads 0.072, above the template's own 0.067.
   - Every frame of the loop looked at, the card up close, and in place again (POSTGRES clear of everything on the phone strip).

**Review page:** round 59: `r59-scene` (the final clip and stills).

**Round 59 verdict (Tristan, 2026-11-27): approved.** PLAN-growth §6 item 9 is done. With it, upstream's seven Experience scenes went, as REPLACE-BEFORE-PUBLIC planned: the files, their registry entries and their `EngagementSceneKey` members. `agent-gateway` is now the only key. `SceneFrame`, `sceneParts` and `EngagementScene` stay, since the Formwork scene uses them.

### Round 60: Focus Areas, the words first (PLAN-growth §6 item 10)

Item 10 depends on his real focus areas (item 2), and PLAN-growth keeps the section hidden "until he writes them". So the words come before any scene.

- **His answers (2026-11-27):**
   - Three areas: AI Agents & Developer Tooling and Full-Stack Projects (upstream's two titles, at his request), and data and statistics.
   - Written the way upstream writes its cards: subject and word choice of that kind, no project names, no metrics. "This isn't a resume bullet point."
   - I draft, he approves. Systems work isn't an area.
- **Drafted:**
   - Six lines a card, each traced to a project record or the CV. The sources show on the board only.
   - The data card's title: Data Analysis & Statistics.
   - The section's subtitle and blurb, first person through `my-voice` (formal register): "What I build" and "The work I do, at Formwork and on my own projects."
   - Upstream's cards were read for style only; none of their lines is reused.
- **Next, after his edits:**
   - The words go into `data/services.json` (three records) and `sections.json`.
   - Each card then gets a kit scene. `agent-tooling` and `full-stack` keep their keys with new scenes; the data card gets a new key. Upstream's other five keys and animations go.

**Review page:** round 60: `r60-agents`, `r60-stack`, `r60-data`, `r60-heading`.

**Round 60 verdicts (Tristan, 2026-11-27): all four sent back.**

- No source notes and no numbered lists: the cards show plain bullets, as upstream's do.
- He wrote the AI Agents and Full-Stack bullets himself.
- The data card's bullets are to be redone in the style of his.
- The subtitle is "What I work on".
- He asked where upstream's "Why" and blurb are. The "Why" was my board note. The blurb is the line under a section's name in the desktop nav's More menu: About, Experience, Projects and Skills are direct links, and every other section sits under More.

### Round 61: the focus areas in the data

- **`data/services.json`:** the three areas.
   - AI Agents & Developer Tooling and Full-Stack Projects carry his bullets exactly as written.
   - Data Analysis & Statistics carries new bullets in his style. Each traces to the CFB study, Tripwire or Heart Disease. They name no project and use no numbers.
   - The versions in his lines are real: React 19.3 (Kiln, GengaRate, Heart Disease), Next.js 16.4 (Q&A Docs RAG).
- **`sections.json`:** the subtitle reads "What I work on", and the blurb is my `my-voice` draft. The section stays hidden.
- **A new key, `data-analysis`,** in `ServiceKey`, the icons (`ChartLine`) and the animation map. It shows upstream's MLOps loop as a stand-in until its scene is drawn.
- **Flagged on the board, his call:** three of his lines match upstream's copy word for word ("AI-DLC: CLAUDE.md, skills, hooks, subagents", "React 19 and Next.js 16 frontends", "What I work on"). The fork rules say not to reuse upstream's copy. His words in the session outrank that, so they're in as written. `check:public` only looks for upstream's names.
- **Checks:** quick tier OK. The section was captured at 1280 and on a phone with `section.cjs`; it was un-hidden only for the capture, and the flag was restored.

**Review page:** round 61: `r61-words`, `r61-blurb`.

**Round 61 verdicts (Tristan, 2026-11-27): both sent back.**

- `r61-blurb`: his line, "My areas of focus, for work and my own projects."
- `r61-words`: the words stand, but the layout and the card features should be upstream's. Full-Stack Projects leads across the first row, where upstream's lead card sits, with the other two side by side below. The cards should also turn with the cursor.
- Mid-round he added: the light behind each scene should be the site's own prismatic colours, not upstream's.

### Round 62: upstream's lead card and card features, the site's prism light

- **The lead:** `WIDE_ART` now names `full-stack`, and `services.json` lists Full-Stack first. Upstream's grid then puts it across the first row with its list in two columns, and the other two below. Phones stack all three, Full-Stack first. Its stand-in picture wasn't drawn wide; its own scene will be.
- **Upstream's card features:**
   - `usePointerTilt` ports its card tilt: 4° at most, on a spring, for a mouse only.
   - The card lifts 6 px on hover or focus.
   - The light behind the scene brightens on hover or focus.
   - None of the motion runs on touch or in Reduced. Tested with the site's own Reduced setting: the transform is `none`. It reads the stored preference, not the OS, so an emulated OS setting proves nothing.
   - This reverses round 9's "not a control: no tilt, lift or light" (M-4, C-2) at his request.
- **The light is the site's own:**
   - It isn't upstream's soft radial. It's the hero lamplight's prism light (`.lh-pool`): cyan at the scene's centre, violet further out, peach at the rim, in 4 px dots that thin with distance. Not a glow (C-2).
   - The first pass faded before violet and peach showed, so the bands were widened and the falloff softened.
   - Faint at rest (0.2), 0.55 on hover.
- **The blurb** is his line.
- **Found while testing, not from this change:**
   - After a fast wheel scroll from the top, all three cards stayed at their pre-reveal state (opacity 0) for at least 4 s.
   - A jump to the section reveals them, and so does the capture tool's walk.
   - The committed card does the same, so it's older than this change. The fast test starts scrolling during the intro, which the capture tool waits out, so it may be intro-related.
   - Raised with Tristan as its own issue.
- **Checks:**
   - Quick tier OK.
   - Hover read on all three cards: tilt about 3°, lift -6, light 0.2 to 0.55.
   - The section was captured at 1280 and on a phone; it was un-hidden only for the captures, the flag restored each time.

**Review page:** round 62: `r62-layout`.

**Round 62 verdict (Tristan, 2026-11-27): approved** (the layout, the card features and the prism light). The stuck reveal under a fast scroll went to its own session, at his start.

### Round 63: the focus-area scenes, in words first

The scenes use the focus-area kit (`services/animations/canvasKit.ts`, `Hairlines.tsx`):

- an 80 px canvas, or 160 px for the lead card, scaled 2.3× on desktop and 2× on phones;
- labels at the covers' 8 px;
- dots that ride canvas points (`trip`), status pops (`pop`), opacity windows (`flashes`);
- one loop of about 5.5 s, with every moving part hidden at the seam.

Round 57 showed that a picture built before its story is agreed gets sent back, so the three stories go on the board in words first, each drawn from the card's own lines:

- **Full-Stack (wide):** a request with its token passes the API to Postgres and back; the refresh token rotates; a change reaches a second tab over a live socket.
- **AI Agents & Developer Tooling:** a spec feeds an agent with its CLAUDE.md and skill; two subagents run, one calling an MCP tool; the work merges, clears a hook and lands.
- **Data Analysis & Statistics:** a feed passes ETL into a table; a series draws inside its baseline band with a dashed forecast; one point jumps the band and is flagged.

The colours are the lilac scene signal with green for a pass. After approval, each is built in the kit and comes back as stills and motion.

**Review page:** round 63: `r63-stack`, `r63-agents`, `r63-data`.

**Round 63 verdicts (Tristan, 2026-11-27): all three stories approved.**

### Round 64: the three focus-area scenes, built

Each scene is built in the focus-area kit to its approved story. The colours are the lilac signal, green for a pass and amber for the anomaly.

- **`FullStackAnim`** (the lead's wide 160 px canvas):
   - a browser (with its offline store) and a second tab on the left, the API in the middle, Postgres on the right;
   - the request passes the API's token check (green), Postgres's row lights, and the rows fill the page;
   - the hollow refresh token goes out, the old TOKEN is struck through, and a new one pops back edged green;
   - a change in the page goes down the socket and writes into the second tab.
- **`AgentWorkflowAnim`:**
   - SPEC feeds the agent, whose two tabs (CLAUDE.md, then the skill) light;
   - the work forks to two subagents whose output lines light while they work, and one calls MCP, whose row lights before the result returns;
   - the work merges, the HOOK flashes green, and the head pops on the rail;
   - ten animated nodes.
- **`DataAnalysisAnim`:**
   - records travel from the feed through ETL (which lights) into the table, whose rows fill;
   - the series draws inside the shaded BASELINE band (`pathLength`, as the covers' traces), and the dashed forecast fades in (a dash pattern can't be drawn with `pathLength`);
   - the next point jumps the band in amber and is flagged.
- **Fixed while looking:**
   - The request's dot jumped through the API in zero time, so each crossing got a short span.
   - The Agents scene had a gap with nothing moving while the subagents worked, so their output lines light.
   - The Data reveal first used `clipPath`, which the kit's `Keys` doesn't allow, and wiped across the whole canvas.
   - A round cap drew a dot at each line's start before it drew, so lines stay hidden until they start.
   - The table's and Postgres's header rules overflowed their panels by 2 units.
   - The Data scene's three record trips overlapped, so the keyframe times ran backwards and broke the dot's opacity: it sat visible from frame 0. Each trip now ends before the next starts.
- **Tooling:** the cover lab draws a focus-area scene alone (`lab/covers.html?service=<key>`, in its card's art column at the desktop scale), and `clip.cjs` takes `service:<key>`. Every frame of every loop was stepped and looked at.
- **Retired:**
   - upstream's seven focus-area animations (`Fde`, `Governance`, `Pipeline`, `Network`, `MlopsLoop`, `AgentTool`, `Stack`);
   - their five keys and icons, and the `ServiceKey` members;
   - three keys remain.
- **Checks:**
   - formatting, ESLint, types, data and all 159 tests pass;
   - in place on desk and phone, with the section un-hidden only for the capture.
   - A git-ignored worktree from another app session (`.claude/worktrees/affectionate-darwin-8bb05a`, an older branch line) sits inside the repo. `check.ps1`'s ESLint and Vitest scan it and fail on its packages, so they were run with it excluded. It isn't this work's, and it was left alone.

**Review page:** round 64: `r64-stack`, `r64-agents`, `r64-data`, `r64-place`.

**Round 64 verdicts (Tristan, 2026-11-28): all three scenes rejected; the placement approved.**

- **Too fast:** every scene, at three beats in 5.5 s, was hard to follow.
- **Unclear:** "hard to tell what's going on" in Agents. Data needs more parts labelled so the story is clear by looking.
- **Misaligned:** TOKEN sat off its box in Full-Stack, and there were alignment faults in the other two.
- **The direction changes:** the scenes should show each focus area's core loop, not the work he has done himself.
- **Placement:** approved, but the scenes need the work above first. The section stays hidden.

### Round 65: each focus area's core loop, in words and sketches first

Concepts only, nothing built. Round 64's three scenes stay in the tree until the new ones replace them.

- **Rules for all three:**
   - Loops run 8 to 9 s, and only one thing moves at a time.
   - Each beat lasts at least 0.8 s, and each loop ends on a 1 s hold before it fades.
   - Every box carries its name, and a strip of step names lights the running step.
   - A lab probe will fail any label more than half a pixel off the centre of its box.
- **Full-Stack Projects, the request loop (8 s):**
   - The UI's button presses, and the REQUEST goes to the API, which ticks green.
   - The DATABASE's row lights, and the RESPONSE comes back along the lower wire.
   - A new row appears in the UI.
- **AI Agents & Developer Tooling, the agent loop (9 s):**
   - A task types into AGENT.
   - THINK, ACT (a call to TOOLS, whose row lights) and OBSERVE (the result back) run twice, the second time with another tool.
   - The answer lands in DONE with a green tick.
- **Data Analysis & Statistics, the analysis loop (9 s):**
   - COLLECT: points drop onto a scatter.
   - CLEAN: two outliers turn amber and fade.
   - FIT: a line draws through the points.
   - PREDICT: a dashed extension with a shaded range, and a new point lands inside it in green.

**Review page:** round 65: `r65-rules`, `r65-stack`, `r65-agents`, `r65-data`.

**Round 65 verdicts (Tristan, 2026-11-28): all four approved as drafted.**

### Round 66: the three core loops, built

Built to round 65's concepts and rules. Round 64's scenes are replaced: `AgentWorkflowAnim` becomes `AgentLoopAnim`, and `FullStackAnim` and `DataAnalysisAnim` are rewritten.

- **`FullStackAnim`** (the lead's wide canvas, 8 s):
   - UI, API and DATABASE (a cylinder), with REQUEST above the API and RESPONSE below it.
   - Each brightens while its leg runs.
   - A cursor clicks the button, and the request waits in the API for its green tick, then reaches the database's row.
   - The response comes back along the dashed wire and writes a new row into the UI.
- **`AgentLoopAnim`** (9 s):
   - A THINK, ACT, OBSERVE strip over AGENT, TOOLS and DONE.
   - Two passes, each with a different tool, then the answer drops into DONE with a green tick.
- **`DataAnalysisAnim`** (9 s):
   - A COLLECT, CLEAN, FIT, PREDICT strip over a scatter.
   - Eleven points drop in, and two outliers are ringed in amber and removed.
   - The fit draws (`pathLength`), and the dashed forecast and its widening range fade in.
   - A new point lands in the range in green.
- **New parts:**
   - `CanvasLabel`, a label centred on a zone;
   - `StepStrip`, the step names with a lit copy and a bar under the running step.
- **Labels are SVG text.** At the 3.5 to 4 canvas px a label takes inside the scaled canvas, Chrome painted an HTML label's glyphs well above its laid-out line box: 2.7 px high at the desktop scale and 0.75 px on phones, even when flex-centred. That's the likely cause of round 64's "misaligned". SVG text is placed by geometry: the baseline sits half a capital height below the zone's centre.
- **The probe, `tools/review/align.cjs <key> ...`:**
   - It measures painted pixels, not layout.
   - Each label is isolated, painted white and captured at 4x, and its ink centre is compared with its zone's centre at the desktop and phone scales.
   - It fails past 0.5 px, or if the ink leaves the zone. A Q is measured as an O, since its tail hangs below the capitals.
   - All three scenes pass: the largest offset is 0.33 px.
- **Fixed while looking:** some data points drew as ovals. A moving 2.5 px HTML dot is drawn at its unscaled size and stretched by the canvas's scale, so the points are SVG circles.
- **Checks:**
   - Every frame of two loops of each scene was stepped and looked at.
   - The scenes were seen in place on desk and phone, with the section un-hidden only for the capture.
   - On phones the Data strip's four names fill the width, with about 5 px between words; this is flagged on the board.
- **Also this round:** the reveal fix (`614fa4d`, "Fixes outside the rounds" below) was fast-forwarded into `feat/redesign`. It was not pushed.

**Review page:** round 66: `r66-stack`, `r66-agents`, `r66-data`, `r66-place`.

**Round 66 verdicts (Tristan, 2026-11-28): all four approved, with no notes.** The three scenes are done, which closes PLAN-growth §6 item 10. Whether to show the section was asked on `r66-place`, but the approval didn't answer it, so it was asked in chat. His answer was "Show it" (2026-11-28): Focus Areas is shown (`data/sections.json` `services` no longer has `"hidden": true`) and sits at 06, with nothing in its console on desk or phone.

**Housekeeping (2026-11-28):** with Tristan's go-ahead, the reveal-fix session's leftover worktree (`.claude/worktrees/affectionate-darwin-8bb05a`) was removed. It was clean, on `main`'s `cbfc0a9`, with nothing of its own. `check.ps1 -Tier quick` now passes unmodified. The worktree's branch `trist/affectionate-darwin-8bb05a` was kept.

### Round 67: the remaining project covers, stories first (PLAN-growth §6, the 11 stand-ins)

Eleven projects still show the kit's stand-in. The covers procedure (`docs/content/procedures/add-cover.md`) starts every cover by reading its project's code. This round plans all eleven and puts the first four stories in words, before any stills.

- **The order:**
   - this round: minivmm and Kiln (Featured), Lucid Blocks Co-op and prism-studio-kit (Community);
   - next: Internship Scout Agent, Predicting College Football Upsets, Tripwire, Heart Disease Prediction;
   - last: syncboard, The Last Signal, Crumble Rumble. syncboard's code wasn't found on this machine.
- **The standard:** the covers stay on the kit's 6 s loop with at most 4 labels, as the first three did. The board asks whether he wants them slower, like the focus-area scenes.
- **minivmm** (read from the public repo):
   - Each byte of "hello" written to 0x3F8 exits `KVM_RUN`, and `exits_run` hands it to the serial device. The exit write to 0xF4 ends the run with code 0.
   - Contrast: a port no device owns dumps the registers and returns 1 (`src/exits.c`).
- **Kiln:**
   - `schedule()` fills each day's budget, a deadline is at risk, and `withDeferral` moves optional work to the backlog so the core task fits. Core work is never deferred (`src/domain/scheduler/schedule.ts`).
- **Lucid Blocks Co-op:**
   - The five-message lease handoff: `request_runtime_lease`, `lease_prepare` and its ack, `lease_switch` with the chunk diffs, then `lease_switched` and `lease_activated`. There's no action lock.
   - Contrast: a stale epoch is rejected (`mod/overrides/coop_mod/coop_manager.gd`, `chunk_authority.gd`).
- **prism-studio-kit:**
   - One `hooks/run.mjs` serves both Claude Code and Codex. An ordinary edit passes; an edit to a governance file gets `ask`.
- **Facts checked against the code:**
   - **prism-studio-kit:** the public repo (one commit) has no external-repo mode, which lives only in the local kit at `C:\Studio\prism`. Its deliverable checker handles .docx and .xlsx only, so .pptx and .pdf are claimed without code.
   - **Kiln:** a syllabus comes in only through an AI prompt that makes plan JSON.
   - **Lucid Blocks:** the 600 ms figure is résumé-backed; the repo has only its 500 ms and 150 ms gates.
   - The board asks whether to change the code or the copy. Nothing was changed.
- **Fact-finding:** read-only scouts read Kiln, Lucid Blocks and prism-studio-kit. Every claim above was checked against the files they cited, or by hand.

**Review page:** round 67: `r67-plan`, `r67-minivmm`, `r67-kiln`, `r67-lucid`, `r67-prism`, `r67-facts`.

**Round 67 verdicts (Tristan, 2026-11-28): all six approved, with no notes.**

- The plan and its order stand, and the covers keep the kit's 6 s standard.
- The four stories are approved.
- `r67-facts` asked whether to change the code or the copy, and the approval didn't answer that, so it was asked in chat (2026-11-28):
   - **prism-studio-kit, cut the two claims:** done. The description no longer claims an external-repo mode, the feature line for it is gone, and the checker reads ".docx and .xlsx". Checked in its dialog on the dev server, with no console errors. "Deterministic scripts, linters and hooks" still says linters; the kit has no standalone linter, so its line cap is a hook warning. Left as it was, since he wasn't asked about it.
   - **Kiln, "Imports a syllabus":** left as it is.

### Round 68: the first four covers, built

Each was built from a copy of the nearest kit cover (add-cover.md step 4). Each has its brief and storyboard in `docs/redesign/covers/<slug>.md` and is registered in `coverRegistry.ts`.

- **minivmm, `ExitLoopScene`** (from `mcp/BedrockVariant`):
   - The guest panel, the KVM_RUN hub, and the SERIAL, DEBUG EXIT and unowned lanes.
   - Five laps step the 4 KiB buffer in fifths; the flush lands the output line with exit 0.
   - The stray write stops at the dashed lane, and the dump lands with exit 1.
- **Kiln, `DeferralScene`** (from `LibraryScene`):
   - Day rows with weekday budgets, the task list, the deadline and the backlog tray. The loop opens on the finished week.
   - The miss is an amber slot. The optional task slides to the tray, and the core task rises out of the list and slides into Wednesday.
- **Lucid Blocks Co-op, `LeaseHandoffScene`** (from `WorkflowScene`):
   - One message rides the six legs, with SWITCH riding its leg, and the lease chip moves from the host's row into the guest's dashed slot.
   - The guest's mining marker never pauses. A stale message stops partway, in amber.
- **prism-studio-kit, `SharedHookScene`** (from `WorkflowScene`):
   - Both agents are wired to `run.mjs`'s one port. Codex's call passes green; Claude Code's call to CLAUDE.md answers ASK, and waits with a rippling ring.
   - The ask is drawn in the tint, not peach: K-2 allows only green and amber as status colours, and amber is a deny, which the hook never gives.
- **Fixed while looking:**
   - minivmm's exit pips touched their output bars.
   - Kiln's core block slid under the task list's opaque panel, so it's drawn over it now. Its diagonal path crossed the DEADLINE label, so it now rises inside the list and then slides left.
   - Kiln's BACKLOG label sat in the optional task's way down.
   - Lucid's riding SWITCH crossed the LEASE label.
- **Checks:**
   - All four pass `cover-standard` and `covers.cjs check`.
   - Three needed their tint share brought inside the kit's range: Kiln (0.396, so recommended tasks are neutral), prism-studio-kit (0.011, so its call bars and governance chips are stronger) and Lucid Blocks (0.016, so the lease chips are stronger). Kiln's extent was 260 wide, so its task list was widened.
   - Every frame of a loop was stepped and tiled, and each sheet was looked at.

**Review page:** round 68: `r68-minivmm`, `r68-kiln`, `r68-lucid`, `r68-prism`.

**Round 68 verdicts (Tristan, 2026-11-28):**

- minivmm and Kiln approved, so their covers are done.
- Lucid Blocks needs changes: "bottom left is unclear what it is".
- prism-studio-kit needs changes: "the set up works for all cli harnesses, not just claude code and codex, so don't name them specifically".

### Round 69: Lucid Blocks' guest and prism-studio-kit's agents

- **Lucid Blocks:**
   - The guest's world is now inside the GUEST panel, under the header that holds the lease slot.
   - It's a row of grass blocks with a small player (a `W70` figure) who walks along and mines the block under them. The marker lights each block, a block every 0.18 of the loop, through the whole handoff.
   - The messages now leave from the header. The animated nodes are 10.
- **prism-studio-kit:**
   - The agent cards are unnamed: a name stand-in each, under one `AGENTS` label. The cover has 3 labels, and its constants are renamed `ASKER` and `EDITOR`.
   - The project's copy still names Claude Code and Codex. The public repo's `install.ps1` registers the hook for exactly those two, so the board asks whether to make the copy general as well.
- **Checks:** both pass `cover-standard` and `covers.cjs check`. Every frame was stepped and tiled; the player was looked at full size.

**Review page:** round 69: `r69-lucid`, `r69-prism`.

**Round 69 verdicts (Tristan, 2026-11-28): both approved.** prism-studio-kit: "cover looks good, copy doesn't need change". The first four covers are done (minivmm, Kiln, Lucid Blocks Co-op, prism-studio-kit), leaving seven on the stand-in.

### Round 70: the second batch of covers, in words first

Four stories from each project's code, before anything is drawn. Read-only scouts read the repos; every name and figure below was checked in the files by hand.

- **Internship Scout Agent** (`app/agent.py`, `app/digest.py`):
   - A batch goes to the model as metadata only.
   - `get_posting_details` makes `fetch_text` fetch a full posting, behind its guards (https, a public address).
   - `record_match` scores land in `matches`, and the digest takes scores at or above `MIN_SCORE = 70`.
   - Contrast: a fetch refused by the guard goes back to the model as an error.
- **Predicting College Football Upsets** (`cfb/etl.py`, `cfb/models.py`):
   - The audit's sign gate (`SIGN_OK_RANGE = (0.6, 0.9)`) stops the build if the favourites' win share falls outside it.
   - `fit_spread_logit` turns the spread into a win probability, and the forecast's Brier beats the naive base rate's.
   - Contrast: the same-season, leaky arm shows a false 38% and is rejected.
- **Tripwire** (`tripwire/spikes.py`, `tripwire/config.py`):
   - Daily counts of distinct articles are scored against the 28-day median and MAD.
   - An alert needs a score of 3 or more (`SPIKE_Z`) and at least 10 articles (`SPIKE_MIN_COUNT`).
   - Contrast: a file with a checksum mismatch is logged in `ingest_files`, and the next pass continues.
- **Heart Disease Prediction** (`src/robustness.py`, `reports/external_validation.md`):
   - `choose_threshold` picks the highest threshold with out-of-fold recall of at least 0.90 (`RECALL_TARGET`), which is 0.311. It's frozen there.
   - On the three other sites, pooled recall is 0.703 (617 patients), and the missed cases light amber.
- **The site's numbers:** all are on the CV, and the code produces the CFB and Tripwire figures.
   - CFB: Brier 0.177 against 0.244 holds on all 3,900 games (0.1767 against 0.2433) and on the 1,554 test games (0.17677 against 0.24353). The skill score is 27.4%.
   - Tripwire: the 41% is 502 alerts falling to 298, a count, as the copy says.
   - Internship Scout: the 1,074 postings are in the live database, not the repo.
   - Heart Disease: "identical" means CI compares the model copies byte for byte. The copy never claims a hash.

**Review page:** round 70: `r70-scout`, `r70-cfb`, `r70-tripwire`, `r70-heart`.

**Round 70 verdicts (Tristan, 2026-11-28):**

- Scout and Tripwire approved; Tripwire "may need changes based on your assessment", left to me.
- CFB rejected: "The focal point of this project should not something that happened during the creation of it, but rather what it actually is/does. same goes for all other projects."
- Heart Disease rejected, for the same reason.
- Then, in chat: look again at all four, "only read the repo and not the resume". The CV says what he did that's worth telling; catching a leak, or the results and findings, aren't what the project does.
- Both rules are now in `covers/README.md` ("What a cover shows"). A Scout scene begun from round 70's story was deleted before it was checked or committed.

### Round 71: the four stories, from the repos alone

Each starts from its README's own description of what the project does, with every part checked in the code. There are no results and no findings, and each contrast is something the product does.

- **Internship Scout Agent:**
   - New postings are read beside the resume, with one description fetched (`get_posting_details`).
   - Each gets a score from 0 to 100 with reasons (`record_match`), and the ones at 70 or more are ranked into the digest email.
   - Contrast: a low score stays out.
- **Tripwire:**
   - A 15-minute GDELT batch arrives. Conflict and unrest events with a location are kept, marked by category (`gdelt/categories.py`), and placed on the map.
   - A country spiking past its usual level is flagged into the alerts.
   - Contrast: cooperation events are never kept at ingest.
- **College Football Upsets:**
   - Games come from the CollegeFootballData API, keeping FBS-vs-FBS only (`etl.py`).
   - Each spread becomes the favourite's win chance, and the Monte Carlo (`simulate.py`, 10,000 trials) builds a spread of upset counts, with the real count among them.
   - Contrast: an FCS game is dropped when the data is cleaned.
- **Heart Disease Prediction:**
   - A patient's measurements are entered and checked on the server (`validate_inputs`).
   - The model's risk lands against the recall-first threshold and is flagged as elevated (`scoring.py`).
   - Contrast: an out-of-range value is rejected before the model sees it.

**Review page:** round 71: `r71-scout`, `r71-tripwire`, `r71-cfb`, `r71-heart`.

**Round 71 verdicts (Tristan, 2026-11-28): all four approved, with no notes.**

### Round 72: the second four covers, built

Each was built from a copy of the nearest kit cover, with its brief in `docs/redesign/covers/<slug>.md`, and registered.

- **Internship Scout Agent, `RankedDigestScene`** (from Bedrock):
   - The postings pass the model, with the resume wired into it, and split into three lanes.
   - A description drops in. Scores fill against the 70 cut-off; the two matches light their way into the digest, land ranked, and it's sent. The low one goes dark.
- **Tripwire, `SpikeMapScene`** (Bedrock's feed, hub and result panel; its lanes become a map of eight country tiles):
   - Events land by country, in category shades of the tint. One country piles up, washes, and is tagged SPIKE, and its alert lands.
   - A cooperation event stops at the filter in grey. The alert pip is the tint, since an alert is neither a pass nor a deny.
- **College Football Upsets, `UpsetStudyScene`** (from Predictor):
   - The games land from the API, and the FCS game slides out.
   - A spread rides onto the logistic curve and off as a chance. The chances feed the Monte Carlo, whose sideways histogram builds, and the real count's bin is ringed.
   - The histogram lies on its side because the kit's keyframes have no `scaleY`.
- **Heart Disease Prediction, `RiskCheckScene`** (from Agent Core's gate):
   - The form is typed in, and the API passes it (green). The model scores it, the risk fills past the 0.311 threshold, and the elevated flag pops.
   - A value out of range is stopped at the API (amber).
   - On the site the tint is the Others brick (`#c87d5c`); a capture in brick showed the amber reject still reads apart.
- **Fixed while looking:**
   - Scout's brightest part was under the range, so the posting titles went to `W40`.
   - Tripwire had 13 animated nodes, so the filter's pulse went; its tint share was under the range, so the dots became larger and stronger.
   - CFB's whole read route was drawn as a wire, so only its first leg is now.
- **Checks:** all four pass `cover-standard` and `covers.cjs check`. Every frame of a loop was stepped and tiled.

**Review page:** round 72: `r72-scout`, `r72-tripwire`, `r72-cfb`, `r72-heart`.

**Round 72 verdicts (Tristan, 2026-11-28): all four approved, with no notes.** Eight of the eleven covers are done; syncboard, The Last Signal and Crumble Rumble remain.

### Round 73: the last three covers, in words first

Each story comes from its repository alone, as round 71 set out. syncboard is Tristan's private repo on GitHub (`trism-prism/syncboard`), read through `gh api` and never cloned or changed. Read-only scouts read the two game repos, and the key names were checked by hand.

- **syncboard** (README; `server/src/index.ts`, `web/src/store/board.ts`):
   - A shape drawn in tab A rides to the sync server's room document (Yjs) and appears in tab B.
   - B's cursor shows live in A, over awareness, never stored. The room is snapshotted to disk.
   - Contrast: undo is scoped to the local user (`Y.UndoManager`), so A's undo takes only A's own shape.
- **The Last Signal** (README; `src/logic/signal.ts`, `src/logic/geo.ts`):
   - A distress call comes in, and the direction-finder loop turns until the null meter (`dfLevel`) is full. Within `DF_TOLERANCE = 3` degrees, the reading counts (`readBearing`).
   - The bearing is drawn from Corrow, and Scar Rock's bearing on the Morwenna crosses it (`intersect`), which gives the fix. It's written to the log.
   - Contrast: a reading taken short of the null doesn't count.
- **Crumble Rumble** (README, "Roblox falling-tile survival game"; `src/server/Round.luau`, `Arena.luau`, `Config.luau`):
   - The round goes live on hex floors, and the 10 Hz scan cracks the tile under each player, which drops after its delay.
   - A player who falls below `killY` is marked out, and the last one standing wins.

**Review page:** round 73: `r73-sync`, `r73-signal`, `r73-crumble`.

**Round 73 verdicts (Tristan, 2026-11-28): all three approved, with no notes.**

### Round 74: the last three covers, built

Every project now has its own cover, and the registry no longer imports `StandIn`; its comment says how to register it again for a new project.

- **syncboard, `SharedBoardScene`** (from `mcp/MemoryVariant`):
   - A's rectangle rides through the sync server to B. B's cursor shows in A, named.
   - The snapshot slides in on the disk. A's undo removes only A's rectangle, in both tabs.
- **The Last Signal, `BearingFixScene`** (on Predictor's layout; no kit cover close enough to copy):
   - The lamp flashes. A reading short of the null is refused (amber); at the null the meter is full and the reading counts (green).
   - Corrow's and Scar Rock's bearings draw on and cross at the boat, and the fix is logged.
- **Crumble Rumble, `FallingFloorScene`** (on the kit, a grid of states; no kit cover close enough to copy):
   - Tiles crack under player one, which steps off, and they drop.
   - Player two stands still and falls through, OUT, and WINNER shows.
- **Fixed while looking:**
   - The Last Signal's lamp stayed lit across the seam. Its top was at 24 and its tint share at 0.010, so the panels rose and the coast took the tint.
   - Crumble Rumble's tiles cracked after the player had left them; they now crack underfoot. Its top was at 30, its width 260.7, its brightest 0.328 and its animated nodes 13, so the grid rose and moved left, the row bars brightened, and the winner's ring went.
   - A line in the Crumble Rumble brief named a kit cover that hadn't been read, and was removed.
- **Checks:** all three pass `cover-standard` and `covers.cjs check`. Every frame of a loop was stepped and tiled.

**Review page:** round 74: `r74-sync`, `r74-signal`, `r74-crumble`.

**Round 74 verdicts (Tristan, 2026-11-28): all three approved, with no notes.** All eleven project covers are done, and every project has its own.

### Round 75: the footer figure sitting with the mug, in words first (PLAN-growth §6 item 11)

The footer's figure has stood in front of the arch with its sword out since the lantern scene's round 3, as a placeholder for this pose. Nothing is generated yet; PixelLab is on Tier 1 with 1,780 generations left.

- **The story:** it sits on the bench under the lantern, sword sheathed as on the T, the mug in both hands in its lap and steaming. Every eight to ten seconds it lifts the mug to the hood and sips, the opening staying a void (F-2). The bench is low, so the boots rest on the floor and one heel lifts now and then. Reduced is one still.
- **The place:** the bench's left half, in the lantern's pool; the mug leaves the bench for its hands. A placement mock pastes the approved T seat onto the bench at its real size, from a capture of the built site at 1280 at 2×.
- **Asked:** a cheers on hover (the mug raised to the viewer once), the footer's counterpart to the hero's hover wave.
- **How it would be made:** the seated pose and the sip from the approved master and palette (F-7, D-22), normalised, with the tails and the sheath restored by script; the mug in its hands is the set's own mug pixels, placed by script. About 30 generations. The footer's screen-reader label changes to say it sits with a mug.

**Review page:** round 75: `r75-story`, `r75-place`, `r75-hover`.

**Round 75 verdicts (Tristan, 2026-11-28):**

- `r75-hover` approved: the cheers on hover is kept for the build.
- `r75-story` sent back: "good story, but generally the pose should be similar to the github readme. at least the orientation of the legs and body". The README is his profile repo, `trism-prism/trism-prism`; its seated figure (`art/layers/spellblade-seated.png`) sits square to the viewer, knees forward, boots flat, the mug in both hands at the belt, the sword leaning upright on the viewer's left.
- `r75-place` sent back: "Add lanterns on each side of the arches so that there is a lantern across from the existing one and also a lantern on the other side of the pillar the existing one is attached to. that pattern should be consistent for all visible arches." The bench itself wasn't questioned.

### Round 76: a lantern on each side of every arch, and the pose candidates

- **Lanterns, built** (`scenes/lantern/paint.ts`): `Layout.lanterns` lists every lantern on the stage, the figure's first (still `layout.lantern`). Each visible pier carries two, one on each face (`LAMP_OUT` from its centre); a right-face lantern is the left one mirrored about its pier (`drawLamp`). `levelOfAll` takes the brightest pool at a pixel, checking only lanterns within reach. The lit pools and the wet-floor glints are now scaled by `ambientAt` too, so the far pools sink into the night with the arcade and the frame still centres on the figure; the glass is drawn unscaled. Only the figure's lantern flickers. The rain takes its colour from the brightest pool it falls through.
- **Pose candidates** (`gen/mugseat-words-01`, seed 75, and `gen/mugseat-ref-01`, seed 76; `generate-image-v2` on the master and palette, as round 51): the first described in words only; the second also given the README figure, downscaled to 96 px, as a reference for the pose only. The words-only set squats wide with the sword on the wrong side; the referenced set matches the README's legs and body. My pick is B1 (`mugseat-ref-01` frame 0). B2 copies the README's scarf direction but its hood comes to a point, off the master. The sword leans beside it, as the README has it, not sheathed as round 75's story said.
- **Captures:** the built site at 1280, 1920 and 400 at 2×, with no console errors; the candidates mocked on the bench at real size (the standing figure hidden, the mug lifted off). The dev server ran headless Chrome out of memory, so the captures came from `pnpm build` and the static server.
- **Spend:** 20 generations; 1,760 left.

**Review page:** round 76: `r76-lanterns`, `r76-pose`.

**Round 76 verdicts (Tristan, 2026-11-28):**

- `r76-lanterns`: "Yes, perfect", with a new ask: the bench should look like the bench from Hollow Knight's City of Tears, "a sort of easter egg for those who have played hollow knight"; copying it or using it as a heavy reference is fine. He then sent three references (a sticker of the bench, an in-game still, and a photo of a miniature iron bench).
- `r76-pose`: B2, facing toward the rain on screen left (asked in chat: the head only, as in the README; the body stays square); smaller than the bench, which looked too small for it; the sword leaning against the bench properly.

### Round 77: the City of Tears bench, and B2 on it

- **The bench** (`gen/bench-01`, `generate-image-v2`, seed 77): four pixel-art benches drawn from his photo of the iron bench, in a seven-grey iron palette: the back one band of heart scrolls with spiral lobes crossing in an X between hearts, rounded corners, a plank seat, cabriole legs with curled feet. Option 2 is built in. `tools/facet/bench_build.py <run> <frame>` snaps it to the palette, trims it, finds the seat (the first lower row spanning nine tenths of the width) and writes `scenes/lantern/benchArt.ts`, which `paintSet` paints synchronously, centred on the lantern's pier (116 × 62, seat 28 above its feet). Its pixels aren't lightable, so it keeps its own iron colours in the pool and reads as dark iron against the lit wall. A first bench drawn by hand in code (a lattice band over hearts) was replaced before review: its 1 px lines either glowed cyan in the pool or vanished.
- **The head** (`gen/mugseat-turn-01`, `edit-images-v2` on B2, seed 77): the hood turned toward screen left and the sword removed, body unchanged. Frame 0 is used; the edit drew the figure 14 px left of B2.
- **The sword:** lifted out of B2 as its own piece (the pixels the edit removed, then the largest connected piece), 17 × 52.
- **The mock:** the turned B2 on the bench's left half with its boots on the floor just in front of the bench's feet, and the sword's point on the floor left of the bench with its hilt on the end post; the mug lifted off the seat by mirroring the other side of the pier over it.
- **Captures:** the built site at 1280 at 2×, no console errors.
- **Spend:** 20 generations; 1,740 left.

**Review page:** round 77: `r77-bench`, `r77-pose`.

**Round 77 verdicts (Tristan, 2026-11-28):**

- `r77-bench` approved: "they all look good", the option left to me. Option 2 stays as built; its lighter edges read best against the dark wall at real size.
- `r77-pose` sent back: "The sword needs to be leaning near facet on the free side of the bench. Potentially overlapping the scarf's position so that the hilt is pointed towards facet slightly. it should read as leaning against both the bench and facet's left leg."

### Round 78: the sword against the knee

- **The mock:** the lifted sword mirrored, so its point is on the floor beside Facet's left (screen-right) boot and the hilt leans in toward Facet. A: the point 82 px into the figure's frame, the blade resting on the left knee and shin, crossing the seat's front, the crossguard in the scarf. B: the point 3 px further out; it leans more but leaves the leg. A is my pick. The sword sits in front of the figure.
- **Spend:** none; 1,740 left.

**Review page:** round 78: `r78-sword`.

**Round 78 verdict (Tristan, 2026-11-28): approved, A.**

### Round 79: the footer's seated figure, built (PLAN-growth §6 item 11)

- **Clips** (`animate-with-text-v3`, seed 79, each with the approved pose as its first and last frame, `requests/mugseat-base.png`, palette-locked): `mugrest-01` (8 frames, the scarf sways), `mugsip-01` (12, the mug up to the hood and back), `mugcheers-01` (10, the mug raised to the viewer). 8 generations; 1,732 left.
- **Build** (`tools/facet/mugseat_build.py`): each frame is palette-locked, aligned to the pose by its legs, cleared of PixelLab's drawn steam (a patch of the steam white mostly bordered by empty space goes; a thin white streak over the hood takes the hood's colour; in the sip and the cheers, steam white more than a row above the mug's largest patch goes), cut to its largest piece, given back the pose's legs (and, at rest, its hood, whose tip flopped), and given the sword in front, except where the raised cheers arm crosses the hilt. One sheet, `out/mugseat.png` (28 frames of 70 × 100: rest 0 to 7, sip 8 to 18, cheers 19 to 27), with `mugseat.json`: each clip's start and per-frame holds, the boots' bottom row, the seat row, the mug's rim, and the frame's place from the pier and the floor line (round 78's mock). `export_site.py` exports it as `loops.mugseat` (`src/assets/mascot/mugseat.png`); every other loop is unchanged.
- **The scene** (`scenes/lantern/`): `seated.ts` is pure (`clipFrame`, `clipLength`, `sipGap`: eight to ten seconds, the same every visit). `index.ts` draws the sheet on the figure's own canvas from the scene's loop, which runs only while visible and not Reduced; every visit starts at rest. The cheers plays once per pointer arrival on the figure's own pixels (a pixel of slack; the canvas never takes the pointer) or a tap, only at rest. The steam rises from the mug in its hands (`layout.mug`), only at rest; the mug is no longer painted on the bench. Reduced is one still. `layoutFor` places the figure from `mugseat.json`.
- **Copy:** the footer scene's screen-reader label (`ui.json` `footer.scenes.lantern.label`) now says it sits on an iron bench under a lantern with a mug and its sword.
- **Tests:** the lantern set's layout case now checks the seated figure (boots on the floor in front of the bench's feet, on the bench's left half, its seat row on the plank, the lantern above its hood, the steam at its mug, the lanterns at one height); new cases for the clips and the sip gap. 163 tests.
- **Captures:** the built site at 1280, 1920 and 400 at 2×, and a real-time recording at 1280 with the pointer moved onto the figure at 12.5 s: rest, a sip at about 4.7 s, the cheers at 12.3 s; no console errors.
- **Checks:** formatting, lint, types, data validation and all tests pass, run one step at a time.

**Review page:** round 79: `r79-footer`, `r79-label`.

**Round 79 verdicts (Tristan, 2026-11-28):**

- `r79-label` approved.
- `r79-footer` sent back: "let's get rid of the breathing animation. also the cheer should have the right arm raise the mug in cheers, not both hands remaining on it, that looks unnatural. also, change the way facet is facing to be at the mug itself when he takes a sip. and he should look at the viewer when he cheers".
- In chat, while round 80 was being built: could the mug look like crystal or iron, since white ceramic looks out of place; keep it if that's too hard.

### Round 80: a still rest, the sip and the toast redone, a crystal mug

- **Rest:** the approved pose, one still frame; the swaying loop (and its body movement) is gone. The steam and rain still move.
- **Readings:** "the right arm" is Facet's own right, the arm with the crystal pauldron (screen left), as "his right" was settled in round 77; it also keeps the toast clear of the sword.
- **Tries first:** `mugsip-02`/`03` and `mugcheers-02`/`03` (`animate-with-text-v3`, 12 frames, seeds 80 and 81). The sips faced the mug but grew the hood into a tall cone, and `mugsip-02` drew a face in the hood (F-2); `mugcheers-02` used the wrong arm; `mugcheers-03` raised the right arm alone but its hood still faced left.
- **Peaks fixed first** (`edit-images-v2`, seed 80): `mugsip-key-01` (from `mugsip-03` frame 5: the hood its usual rounded shape, bowed over the mug) and `mugcheers-key-01` (from `mugcheers-03` frame 6: the head facing the viewer), frame 0 of each, palette-locked and aligned to the pose by the legs (`requests/mugsip-key.png`, 7 px lower; `requests/mugcheers-key.png`).
- **Halves between fixed frames** (`animate-with-text-v3`, 6 frames, seed 82): `mugsip-up-01` (pose to peak), `mugsip-down-01` (peak to pose), `mugcheers-up-01`, `mugcheers-down-01`.
- **Build** (`mugseat_build.py`): sip = up frames 1 to 3, the peak held 520 ms, down frames 1 to 5 (up frames 4 and 5 broke the hood and are dropped; up 1 to 3 and down 2 to 4 take the peak's crown, rows 0 to 35); toast = up 1 to 5, the peak held 700 ms, down 1 to 5. The mug is found as the largest patch of its body colour, wherever it is, for the steam cleanup and the new `--mug ceramic|crystal|iron`, which recolours its own pixels across its width in palette colours. Built and exported in crystal (`material` in `mugseat.json`): 21 frames of 78 × 106.
- **Captures:** the built site at 1280 and 400 at 2×, and a real-time recording at 1280 (still rest, a sip at about 4.8 s, the toast at 12.3 s once the pointer arrives); no console errors. The mug in iron and ceramic is shown from the build's sheets: iron sinks into the grey coat at rest.
- **Checks:** formatting, lint, types, data validation and all 163 tests pass, one step at a time; the first build ran out of system resources and the retry passed.
- **Spend:** 40 generations; 1,692 left.

**Review page:** round 80: `r80-footer`, `r80-mug`.

**Round 80 verdicts (Tristan, 2026-11-28):**

- `r80-mug` approved: "crystal looks good, go with that". Crystal is now `mugseat_build.py`'s default.
- `r80-footer` sent back: the sip "looks very weird and awkward", so it goes entirely; the toast "looks pretty good"; the rain falls too slowly, and should fall about as fast as the GitHub README's, about as fast as real rain.

### Round 81: no sip, and the rain at speed

- **The sip, removed:** from `mugseat_build.py` (its runs, `gen/mugsip-*` and the two `requests/mugsip-*`, stay as history), from `seated.ts` (`sipGap` is gone) and from the scene's clock; the tests drop its case. The sheet is 12 frames of 78 × 106: rest 0, the toast 1 to 11.
- **The rain** (`scenes/lantern/index.ts`): 38 to 60 px/s became 320 to 460. Real rain falls at about 9 m/s, about 600 px/s at the figure's scale (117 px for about 1.75 m); the README's (`trism-prism/trism-prism` `art/weather.js`, drops crossing 0.47 to 1.16 heights a second) is about 120 to 300 px/s at the same scale. Each drop is an 8 px streak with its upper half at 60 % (`STREAK`), and the density went from 1/260 to 1/340 of the opening's pixels so the longer streaks don't thicken it.
- **Captures:** a real-time recording at 1280 with the pointer moved onto the figure at 4.5 s (rest, then the toast); two frames 40 ms apart show the drops moving about 15 px; no console errors.
- **Checks:** formatting, lint, types, data validation and all 162 tests pass. No generations; 1,692 left.

**Review page:** round 81: `r81-footer`.

**Round 81 verdict (Tristan, 2026-11-28): approved, with no notes.** The footer's figure sits on the City of Tears bench with the crystal mug, still at rest and toasting the viewer on hover or tap, under a lantern on each side of every arch, in rain at near real speed. This closes PLAN-growth §6 item 11.

### Round 82: the travelling mascot, in words first (PLAN-growth §6 item 12, O-10)

Tristan chose item 12 next. As R2 proposed, the first step is a plan of places, poses and cost before any generation.

- **Places:** the hero's T (unchanged); Projects, new: standing guard at the right end of the heading's rule, the sword planted and both hands on the pommel, the scarf wound high (the vigil he picked for the avatar), saluting on hover; Contact, new: perched on the right end of the heading's rule above the form, a sealed letter on its knee, holding it out on hover; the footer's bench, which it hands over to. Few places, at headings beside the content (I-1); still at rest, as round 80 set for the footer.
- **Travel:** when a place's section settles into view (at least 40 % on screen once scrolling stops), it vanishes feet first in the hero's motes and reappears hood first; a quick scroll past doesn't trigger it; it stays at the last place reached; back at the top it returns to the T. Reduced: no travelling. Phones: the same places at 1 art pixel per CSS pixel.
- **Cost:** about 30 to 40 generations a place (the pose, 10; the gesture's peak by an edit, 10; two halves, about 8; fixes): 60 to 80 of the 1,692 left.
- **Mocks:** the approved standing and T-seat sprites pasted at each place on captures of the built site at 1280 and 400 at 2× (the headings' rules: Projects x 443 to 1213, Contact x 421 to 1085, both at y 218 on desktop).

**Review page:** round 82: `r82-places`, `r82-travel`, `r82-cost`.

**Round 82 verdicts (Tristan, 2026-11-28): all three approved, with no notes.**

### Round 83: the two new poses

- **Projects:** the vigil (`gen/avatar-vigil-wrapped-01` frame 2, approved for the avatar in round 52), unchanged: 115 px tall, at the standing scale. No generations.
- **Contact** (`generate-image-v2` on the master and palette, the T seat as a pose reference): `letterseat-01` (seed 83) drew a stone wall under every candidate; `letterseat-02` (seed 84) leaves the ledge out. My pick is 1: three-quarters to the viewer, legs hanging over the heading's rule, the sword sheathed, a sealed letter (cream, violet wax) on the knee. 2 crosses its legs; 3 faces square on; 4 has the sword bare. 20 generations; 1,682 left.
- **Mocks:** on round 82's captures, at 1 art pixel per CSS pixel: the vigil on the right end of the Projects rule, 1 and 2 seated on the right end of the Contact rule (the widest lower row as the seat), and 1 on a phone.

**Review page:** round 83: `r83-projects`, `r83-contact`.

**Round 83 verdicts (Tristan, 2026-11-28):** `r83-projects` approved (the vigil). `r83-contact` approved with "do number 2": the cross-legged pose, letter raised (`letterseat-02` frame 1).

### Round 84: the two hover gestures

Made the way round 80's toast was: the peak fixed first by an edit, then the rise and the fall animated between fixed frames.

- **Rest poses, palette-locked:** `requests/vigil-base.png` (the vigil) and `requests/letter-base.png` (`letterseat-02` frame 1).
- **Peaks** (`edit-images-v2`, seed 84, frame 0 of each, aligned to the pose by the legs): `salute-key-01` (the sword upright before the hood, the hilt at the chest; `requests/salute-key.png`, 1 px up) and `letter-key-01` (the letter held out at arm's length, the hood to the viewer; `requests/letter-key.png`).
- **Halves** (`animate-with-text-v3`, 6 frames, seed 84): `salute-up-01`, `salute-down-01`, `letter-up-01`, `letter-down-01`.
- **Build** (`tools/facet/place_build.py`, reusing `mugseat_build`'s cleanup): each place is a still rest and one gesture (up 1 to 5, the peak held, down 1 to 5), written to `out/place-<name>.png` and `.json` with its anchor on the heading's rule (the boots' bottom middle standing, the seat's middle seated). The salute's leg lock leaves out the band between the legs (x 61 to 67), where the planted blade runs and which the salute lifts; a first build kept a ghost blade there. The salute's first frame down drew two blades and is left out: 11 frames, 1.7 s. The offer: 12 frames, 1.9 s.
- **Spend:** 38 generations; 1,644 left.

**Review page:** round 84: `r84-salute`, `r84-letter`.

**Round 84 verdicts (Tristan, 2026-11-28):** `r84-salute` approved. `r84-letter`: the offer "is perfect", with a new ask: an idle where the foot of the crossed leg on top (the right) taps the air, subtle and rhythmic.

### Round 85: the foot tap at Contact

- **Generated** (`animate-with-text-v3`, 6 frames, seed 85, the rest pose as first and last frame): `lettertap-01`, the crossed leg's lower leg swinging from the knee. 2 generations; 1,642 left.
- **Built** (`place_build.py`, `IDLE`): only the crossed shin and boot (x 88 and right, rows 86 down) come from its frames 1 and 2, aligned to the rest pose by the other leg; the rest is the approved pose. Frames 3 and 4 lift too far for a subtle tap and are left out. The rest clip is now 3 frames played as a sequence (`rest.sequence`): rest 400 ms, a tap (110, 160, 110), rest 260 ms, a tap, rest 900 ms, about 2.4 s a beat.

**Review page:** round 85: `r85-tap`.

**Round 85 verdict (Tristan, 2026-11-28): sent back.** "the ankle shouldn't move it's meant to be a toe-tapping motion, not a movement of the whole leg or foot. also, that motion reads as jerky".

### Round 86: a toe tap, drawn

- **Drawn, not generated** (`place_build.py`, `toe`): the front of the crossed boot (x 100 to 109, rows 100 to 108, from the rest pose) is sheared up about the still ankle, each column by its share of the toe's lift, so the toe rises 1 then 2 px and the heel, ankle and shin stay. `lettertap-01` is no longer used.
- **Eased:** each tap steps 0, 1, 2, 1, 0 at 80 to 110 ms; two taps, then a pause (600 ms before, 1,100 after), about 2.4 s a beat. No generations; 1,642 left.

**Review page:** round 86: `r86-toe`.

**Round 86 verdict (Tristan, 2026-11-29): sent back.** Not only the toe: the motion of "tapping your feet" (foot wagging, foot bobbing), dorsiflexion and plantarflexion as a fidget; subtle, rhythmic, medium speed.

### Round 87: the foot bobbing at the ankle

- **Drawn** (`place_build.py`, `toe`): the crossed boot (x 97 to 109, rows 100 to 108) rocks about the still ankle, each column by its share of the toe's offset: up 1 and 2 px, back, down 1 and 2 px. The shin and the rest of the pose hold.
- **Rhythm:** a steady bob, no pause: 0, +1, +2, +1, 0, -1, -2, -1 at 110 ms (130 at each end), about 0.9 s a cycle. No generations; 1,642 left.

**Review page:** round 87: `r87-foot`.

**Round 87 verdict (Tristan, 2026-11-29): sent back.** "heel should move down as toes rise and move up as toes fall. should read as whole foot involved in process of tapping feet."

### Round 88: the whole foot tapping

- **Drawn** (`place_build.py`, `toe`): the crossed boot (x 91 to 109, rows 101 to 108) tips about a point over the arch (x 98): each column moves by its share of the toe's offset, so the heel moves the other way (toe up 2, heel down 1; toe down 2, heel up 1). Where the heel drops, the shin's last row stretches a pixel to meet it. The rhythm is round 87's. No generations; 1,642 left.

**Review page:** round 88: `r88-foot`.

**Round 88 verdict (Tristan, 2026-11-29): approved, "perfect!".** Both places' art is done: the vigil and its salute at Projects; the letter, its offer and the foot tap at Contact.

### Round 89: the travelling, built

- **Board:** a new private board, https://claude.ai/artifact/6Ek4KvVbZayyPBpRy9GR3M (`db`, collection `reviews`, page source still `tools/review/pages/growth-board.html`). The account changed on purpose, so the round 34 to 88 board (`Q52ENwk9TKWbDxtp184c9K`) can't be read from here; its verdicts are recorded above.
- **When it moves** (`components/mascot/travel.ts`, pure; `utils/mascotState.ts` watches the page): 250 ms after the scrolling stops, to the section covering at least 40 % of the screen (round 82's words), else it stays at the last place. The footer is immediate: its figure is part of the scene, so ours leaves as soon as that figure is on screen. Late layout changes ask for a decision but never put one off.
- **Never two:** one store names the place drawn; a move from a place on screen shows nothing for the vanish (460 ms), then the new place. On a window taller than about 1,000 px the Contact heading and the bench can both be on screen, so the bench's figure is held back until ours has vanished (`data-mascot-leaving`). Round 82's card spoke of one canvas; it is one shared state and a canvas per place, with the same result.
- **The places** (`ui/Mascot.tsx`, `mascot/perchPlayer.ts`, `mascot/places.ts`): Projects and Contact only, replacing upstream's empty hopping perch on every heading. 1 art px per CSS px, placed from the rule's right end as in round 83's mocks (37 px and 59 px to the anchor). Hover or tap plays the gesture once. The loop runs only on screen, in a visible tab, and only for the spell, a gesture or Contact's foot tap.
- **The spell** moved from `HeroMascot.tsx` to `mascot/spell.ts`, used by both; the intro and its routine are unchanged.
- **Phones:** each place's heading keeps free only the mascot's own width (Projects 72 px; Contact 78 px beside the eyebrow, 104 px beside the title), so Contact's eyebrow stays on one line from about 390 px, as mocked. No sprite pixel touches heading text at 360 to 768 px.
- **Reduced:** no travelling; it stays on the T, and the bench keeps its figure.
- **Export:** `export_site.py` takes `place-projects place-contact`, written to `src/assets/mascot/` with their clips in `sheets.json`.
- **Checks:** formatting, lint, types, data validation, all 178 tests (16 new in `mascot-travel.test.tsx`), the dependency audit and the build pass; `tools/review/probes.cjs` is clean; no console errors. Captured on the built site at 1280 × 800, 400 × 860, 1920 × 1400 and Reduced, with nav clicks and `#projects` / `#contact` links at 1280 and 1920 × 950.
- No generations; 1,642 left.

**Review page:** round 89: `r89-travel`, `r89-phone`, `r89-tall` (asks: on a very tall window Contact Me lands with the bench in view, so the Contact heading is empty; keep, or leave the bench empty instead).

**Round 89 verdicts (Tristan, 2026-11-28): all three approved.**

- `r89-travel`: "movement looks good, I think the hero version seems a little too big compared to the others through, maybe make it slightly smaller. hitting approve for the movement though".
- `r89-phone`: "Size and movement looks good on phone. no need to resize anything there."
- `r89-tall`: approved with no note, so the tall-window behaviour stays.

### Round 90: the hero's mascot a step smaller

- **The size** (`mascotHome.ts`, `mascotArt`): 2 CSS px per art px became an aim of 1.5. On a scaled screen it snaps to whole device pixels (150 %, Tristan's: 2 device px, 1.33 CSS px, a third smaller than before; 200 %: 1.5; 125 %: 1.6; 175 %: 1.71). At 100 % there is no whole step between 1x and 2x, so 1.5 is drawn as it is, its pixels one and two device px wide. Phones stay at 1x.
- **Rules:** the hero's mascot leaves the lockup lantern's 2x grid (P-2, D-24); the intro and the lantern stay on it.
- **A half pixel:** at 1.5 the frame's width can end on a half pixel, so its ground spot beside the name is now rounded down, never into the text's clearance.
- **Captures:** before and after at 100 %, 150 % and 200 %; the intro and routine at the new size; desktop and phone walks with no console errors; probes clean.
- **Checks:** formatting, lint, types, data validation, all 179 tests, the dependency audit and the build pass. No generations; 1,642 left.

**Review page:** round 90: `r90-hero`.

**Round 90 verdict (Tristan, 2026-11-28): approved, with no notes.** The mascot travels the page, which closes PLAN-growth §6 item 12 (O-10). Next is item 16, before public.

### Round 91: Formwork's QA scene (R10)

Tristan: a second Formwork scene showing the QA work, swappable with the agent scene, for roles where attention to detail is the better story.

- **Concept:** three directions as stills (the run; every role sees only what it should; desktop and phone). He chose the run, and asked for one change: the "expected" chip was squeezed in the gap between the list and the build. It is now its own card under the build, holding the expected value under the row being checked.
- **Built:** `covers/scenes/QaRunScene.tsx`, copied from `LedgerScene`, shown by `experience/scenes/FormworkQaScene.tsx`, scene key `qa-run`. A case runs and matches; the next doesn't and is filed with its screenshot; the run goes on. Generic: no platform or client, no counts, no real defect. Brief: [covers/formwork-qa.md](covers/formwork-qa.md).
- **The swap:** the role's `scene` in `data/experience.json`. A role's only engagement now shows the role's scene unless it names its own, so the engagement's copy of the key is gone. `agent-gateway` stays selected.
- **Measured:** the static cover test; `covers.cjs` `ok: true` (12 animated nodes, extent 268 × 110 from y 22); packet trips 500 ms median, 154 units/s; moving 87 % of the loop, longest still 0.47 s.
- **Seen:** every frame of a loop; the card and the details window at desktop and phone with `qa-run`; the window with `agent-gateway` after the swap back.
- **Formwork:** confirmed later on 2026-11-29 (Tristan): fine as long as nothing proprietary, client-confidential or unique to its brand appears; its QA process and the agent work as examples are fine.

**Round 91 verdict (Tristan, 2026-11-29): the motion is approved.**

## After launch

Things Tristan has deferred until the site is live. Each needs a design round when it comes up.

1. **A way to read one day of the heatmap without a pointer** (round 19). The 365-day picker was removed as unusable; keyboard and screen-reader visitors currently get the year's summary only.
2. **More footer scenes** (round 21). The lantern is the only one; upstream's four (Rooftop, Rush Hour, Pictionary, Carousel) were removed rather than redrawn. Any new scene follows the footer contract (`scenes/types.ts`) and the pixel-art rules (P-1 to P-6, N-1 to N-6), and brings back a switcher.

## Fixes outside the rounds

### Reveals that never ran (2026-11-27)

While round 62's card tilt was being tested, the Focus Areas cards sometimes stayed invisible on screen (opacity 0, 24 px low) for 4 s and more. It looked like a fast-scroll bug. It wasn't.

- **The cause:** every scroll reveal used Motion's `whileInView="visible"` with `once`. That plays "visible" one time, on the children mounted at that moment. A child that mounts later inherits only `initial="hidden"`, and the spent trigger never fires again, so it stays hidden while it sits in view. Here the late child was a Fast Refresh remount: swapping `ServiceCard.tsx` between versions with different hooks replaced every card under an already-revealed section. A scripted swap with the section on screen leaves all seven cards at 0 indefinitely. The fast-scroll test only seemed to reproduce it. After its `scrollIntoView`, Lenis kept gliding to its own wheel target, so the "landed" section often sat off screen with its cards rightly still waiting.
- **The scroll speed and the intro:** neither causes it. About 50 fast-wheel trials (700 px every 60 ms) on clean `8bc6b79`, starting during the intro and after it, landing on six sections, plus a few runs with the CPU throttled 6x, found no reveal stuck on screen.
- **Not only a dev problem:** the same holds for any late child in production: a re-keyed row, a layout swapped at a breakpoint, a lazy piece arriving after its section revealed. `TimelineEntry` already worked around it with a trigger per layout.
- **The fix:** `src/hooks/useReveal.ts`. It uses the same trigger (Motion's own `inView`, same margins and amounts, once), but the reveal is held as the `animate` label, which a late child inherits. Spread as `{...useReveal()}` in place of the `initial`, `whileInView` and `viewport` props on all 13 reveal containers: `PageSection`, `SectionHeader`, `TimelineEntry` (now one reveal for both layouts), `SkillCategory`, `QuickFacts`, `BadgesSection` (heading and grid), `CertBadgeShowcase`, `CompetitionsSection`, `ContribSection`, `StatsBand`, `StatFigure`, `RatingCurve` and `SplitBar`. The element is held in state, so a newly mounted element is watched straight away. Reduced is unchanged: the figures that start at "visible" in Reduced (the site's toggle) still do, and a live switch to Reduced shows a figure that hasn't revealed yet.
- **Checked:**
   - The swap with Focus Areas on screen (all seven card nodes replaced) now leaves every card at opacity 1.
   - A fast wheel to Focus Areas with a confirmed landing has every on-screen card at opacity 1 and no offset within 0.7 s, starting in the intro or after it, in Full and in Reduced. The section was un-hidden in a scratch worktree only.
   - `src/__tests__/reveal.test.tsx` mounts a card after its section revealed and expects opacity 1. It fails on the old `whileInView` props.

### Public gate: the fixes that needed no decision (2026-11-29)

PLAN-growth §6 item 16, on Tristan's "Yes, fix them". `pnpm check:public` goes from 23 findings to 18; what's left is in [REPLACE-BEFORE-PUBLIC.md](REPLACE-BEFORE-PUBLIC.md).

- **Credly:** `src/utils/credlyThumb.ts` and its test are deleted. Badge art is local, so `CertBadge` and `RailBadge` load it directly, without the thumbnail URL or its fallback.
- **Comment:** `copyShell.ts` no longer names upstream's resume repository.
- **Band copy** (`personal.json`, unshown while there are no impact numbers): "At [Employer]" is now "Customer work", "Years at [Employer]" is "Years in role", and the three optional `[Note]` notes are removed. Interface wording, his to change.
- **Gate:** `check-public.js` no longer reads `contact.json`'s `validation_pattern`, a regex, as a placeholder.
- **Checked:** the full check (178 tests, one fewer with the Credly test gone, and the build). Nothing on screen changes: Achievements is hidden and the band has no numbers, so there are no captures.

### Public gate: empty lists, no build notes, no disclaimer (2026-11-29)

PLAN-growth §6 item 16. `pnpm check:public` goes from 18 findings to 3.

- **News and Achievements** are empty (`news.json`; the three credential lists in `achievements.json`; the GitHub numbers stay). The count fixtures carry three sample entries of each, so the sections are still checked with items.
- **"How it's built":** `annotations.json` is `{}`, and the nav buttons and the search row show only when there are notes. The pins and their layer stay for later.
- **Footer disclaimer:** removed, from the footer, `llms.txt` and `index.md`. With it gone the copyright and the credit share a row on wide screens, so the credit's top gap is dropped there and the two sit on one baseline.
- **Reference covers:** they stay in the repo. Tristan: they may be pushed; a visitor to the site must not see them. Nothing the site builds imports them (searched the build for their project names: none), and `check:public` now allows upstream's project names in those files only. They were untracked for part of the day on a narrower reading of "off the public site"; that was undone before any commit.
- **Test:** the credential link check accepts any `https` link, not only the placeholder ones.
- **Checked:** the full check (178 tests, the build). Seen: no "How it's built" button in the nav at desktop and 375 px, no search match for "how it", About and Stats unchanged, and the footer at 1280 and 400 px, with no console errors.

### Portrait, News subtitle and the launch answers (2026-11-29)

PLAN-growth §6 item 16, on Tristan's answers. `pnpm check:public` goes from 3 findings to 2 (`noindex` and the screenshots).

- **Portrait:** his GitHub picture as a stand-in until he has a photo (`src/assets/portrait/portrait.webp`, 460 px WebP of the 460 px avatar). It fills the porthole, a tenth larger than its window, and still leans a few pixels toward the pointer and floats. The silhouette's squash and spark ticks went with it: they suited a cut-out, not a framed picture.
- **News subtitle:** removed. A section needs a subtitle only while it shows, so the validator will ask again when News has items.
- **Weekly sync:** kept; it matches upstream's.
- **Domain:** `tristanmorton.com`, free to register on the day; prices and hosting in [REPLACE-BEFORE-PUBLIC.md](REPLACE-BEFORE-PUBLIC.md). Not bought, so no URL in the code yet.
- **`docs/` and `tools/`:** private only with a second repository; the design is in [HISTORY-PLAN.md](HISTORY-PLAN.md), waiting for his go-ahead.
- **Seen:** About at 1280 and 400 px, and the porthole with the pointer at two far corners: no gap at its edges, no console errors.

### Private docs and tools: a public copy (2026-11-29)

PLAN-growth §6 item 16, on Tristan's "Yes, go ahead". This repository is never rewritten; `tools/publish/export.py` builds the public one ([HISTORY-PLAN.md](HISTORY-PLAN.md)).

- **Moved:** the cover kit's measured values, `kit-constants.json`, from `docs/redesign/covers/` to `scripts/lib/`, because two tests and the gate need it in the public copy. `verify.py` moved to `tools/publish/`.
- **Corrected:** `NOTICE.md` and `README.md`, which still described placeholder content.
- **Public messages:** first lines only. The bodies retell this record.
- **Checked on a test clone:** the same commits from two exports, a later export as a fast-forward, `verify.py` clean, and the copy passing the full check without `docs/` or `tools/`.

### One public repository, docs and tools ignored (2026-11-29)

Tristan, after asking how upstream is set up (one public repository, no `docs/` or `tools/`, its working files ignored by git): "Let's match upstream's configuration and let's just ignore them." The private repository and public copy designed earlier that day are dropped.

- **Reversed 2026-12-04:** Tristan allowed tracking both folders again. They are in git now (see "Launch" below); `.env`, `docs/redesign/references/` and the captures of the original site stay ignored.
- **Ignored (then):** `/docs/` and `/tools/` in `.gitignore`, removed from git's index with every file left on disk; `.worktreeinclude` lists them for new worktrees, without the `.env`. From here this record has no git history.
- **Unchanged:** the site, its build and its checks (they need neither folder).
- **Next:** the one-time history cleanup, rehearsed on a test clone, not run.

### The history cleanup (2026-11-29)

Tristan: "Yes, clean it." `feat/redesign` now starts from the public history with no `docs/`, `tools/` or upstream import (`914c745`); the old history is `local/full-history` (`cdd33c6`), and a pre-push hook refuses it. The full check passes, `verify.py` finds no upstream art or personal values, and `check:public` lists only `noindex`. No file on disk changed. Hashes quoted earlier in this record belong to `local/full-history`.

### Pushed, and the preview fixed (2026-11-29)

`feat/redesign` went to GitHub on Tristan's "Yes, push it". The Vercel preview build failed; he chose "Just try the fix" over reading its log (it needed his sign-in). `vercel.json` now names the Vite framework, the `build/` folder and the pinned pnpm (`00cbb88`), and the build succeeded. Which of the two was the cause was not established. Seen on the preview: the home page renders, every shown section is there, `noindex`, no broken images; the one console error is Vercel's own preview toolbar, blocked by the site's content policy.

### The domain, the pull request and the review stage (2026-11-29)

Tristan bought `tristanmorton.com` and asked for the launch preparation, without launching.

- **Site:** canonical, `og:url`, `og:image` and `twitter:image` on `https://www.tristanmorton.com/` (the bare domain redirects there); `machine-view.js` uses it; `noindex` is gone. `check:public` passes with no findings for the first time.
- **Resume:** the domain is in the one-page resume's header, which is now two contact lines (one line no longer fits). The career repo's Word builder and this repo's parser learned the line break (career `7913fa7`; the site's copy `e1452a5`).
- **Cleanups:** `years_at_aws` is `years_in_role`; the `aws_samples` and `tfc_ambassador` derived counts are gone. The old worktree is unregistered (its branch is kept).
- **GitHub:** website link set; `main` requires `ci`; pull request 3 into `main`, not to be merged yet.
- **Seen:** the preview of `ba7d11a`: the tags, the social image (200), `llms.txt` on the domain, every section, no broken images.
- **Next:** [PRELAUNCH-REVIEW.md](PRELAUNCH-REVIEW.md).

### Site polish on `feat/gemini-spec` (2026-12-01)

Tristan reviewed the Gemini build (tagged `v3-gemini-spec`, local) and asked for a round of changes; plan and answers in [tasks/site-polish.md](tasks/site-polish.md). All on `feat/gemini-spec`, not pushed.

- **Projects** (`56521be`): no tabs; all 14 in one headed group per category, the spotlight first in Featured; search filters across the groups.
- **Search and settings** (`21a7ce6`): three tabs (Sections, Projects, Skills) that fit with no scrolling; a skill narrows Projects to the projects using it; the glass alone in the header; a gear beside Contact Me holds Motion and llms.txt (booking, build notes and RSS when the site has them; it has none of those today).
- **Content** (`63f24b9`, Tristan's words in the session): on staff at Formwork from December 2026, running QA alongside occasional software engineering projects and designs. A new role (QA scene, no position label until he names one); the internship ends December 2026; hero plaque "Software Engineering & QA @ Formwork" ("SWE & QA" under 400 px); intro, About subtitle and meta follow; About's availability plaque is gone. The résumé PDF still says intern (it is built from his career repo).
- **Facet** (`da9ae26`): About sketches and shows a glowing doodle; Projects kneels tinkering and holds the gadget up, lit; 68 PixelLab generations.
- **World** (`6507eeb`): rebuilt in code (far skyline, halls, rain everywhere, flanks with lanterns whose light washes over the cards); sections mount a screen ahead (CLS fix). Paired perf against the old world: scroll TBT 404 vs 523 ms, frames over 50 ms 65 vs 66, load TBT 0 vs 63, CLS 0.0001 vs 0.996.
- **Next:** the portfolio site's own project entry and cover, once Tristan says the site is otherwise ready.

### Site polish, round 2 (2026-12-01)

[tasks/site-polish-2.md](tasks/site-polish-2.md), on `feat/gemini-spec` (restore tag `v4-site-polish`), not pushed: native scrolling and a compositor-driven world (`b8e8e0a`); Instagram, Settings → Licenses (the footer credit moved there at Tristan's request), fewer hero and Projects lines (`8239e46`); the forge at Projects (`52c47b3`); headings on lit stone bridges (`aaf142e`); half the lanterns, statues, banners in a breeze (`499d722`, `7ff4445`); the intro back with a chain of lanterns lighting (`ec0c38d`).

### Site polish, round 3 (2026-12-01)

[tasks/site-polish-3.md](tasks/site-polish-3.md), on `feat/gemini-spec` (restore tag `v5-site-polish`), not pushed: main-thread stalls found in a long-animation-frame trace at Tristan's 150 % scaling and fixed (`e7a4439`, `969b7d4`); forge faster and card tilt gone (`f645982`); intro Facet clinging to the tower by magic (`eb87cd4`); constellation weaving at Focus Areas (`676a5a5`); stone balconies for the headings (`b33f69b`); Projects' Community and Others folded (`a3445ed`).

### Site polish, round 4 (2026-12-02)

On `feat/gemini-spec`, commits `545d972` to `8f1d2bb`, each after `check -Tier quick`. Facet: Focus areas faces left and sits 24 px in; the forge strikes every 0.9 s with a hit-stop. Smoothness: the world paints in a Web Worker; nothing off screen builds or paints under the intro (`whenIntroSettled`); the footer's rain is the page's rain; the nav loses its blur (Tristan to judge); the progress rail and the timeline fill run on CSS scroll timelines. Measured on the production build at 1707 x 960 at 150 %: intro 36 to 58.5 fps, steady scroll about 34 to 47–52 fps (the machine was near its memory limit; numbers are noisy). Copy: sentence case throughout; the hero intro no longer repeats Formwork (Tristan asked for the reword). Intro: Facet's crystal platform replaces the stone ledge (dissolves 2.5 s after the T); the chain of light is gone. Headings: a blind arcade with two lanterns under every balcony. Light: lit rain round every lantern (flanks, balconies, footer, the name's lantern), the eaves' lanterns wash the content's top, Facet on the T takes the lantern's light. Measured but not cut: banner sway (+1.7 fps, within noise), content-visibility (+1), lit rain (no cost). Left for the end: the portrait.

### Architecture, round 5 (2026-12-02)
Tristan's architecture direction, approved over three mood-board rounds (`architecture/moodboard.html`, spec in `architecture/SPEC.md`). Every section is now a structure on the page layer (`src/components/world/arch/`): viaducts for About and Experience, tower bays for Education to Achievements and Contact, iron for Focus areas, Stats and News. Headings sit in inscription tablets (iron nameplates), cards in moulded stone or riveted iron frames, the wall quiet behind the content and lit lancet bays in the margins. The world behind: a far city of many roofs, two framing towers with large crowns (a belfry, a château roof) and their storeys and feet; banners, the flanks, the vault, the statue niches and the old balconies are gone. Lamp standards (L1) on the viaduct pedestals. Hero: a page-layer pier with the thin B1 crystal platform. Footer: the bench in a walled-up alcove. Facet's places come after.

### Final review and polish (2026-12-03)

A multi-agent code review and QA pass on `b22ad64` (report: [review/FINAL-CODE-REVIEW-2026-12-03.md](review/FINAL-CODE-REVIEW-2026-12-03.md); task: [tasks/final-polish.md](tasks/final-polish.md)). That commit already held Antigravity's three design passes: the Watch modes (Midnight Downpour and Twilight), the Web Audio ambience, the Site Index, more mascot poses, the auto-spotlight and the cloister discovery.

- **High:** print output made complete and readable (H1); the mascot no longer sticks after a slow load (H2), with a regression test.
- **Medium:** M1 to M16 fixed and verified. Undefined colour tokens, the Site Index keyboard, the AudioContext suspending after Off, the forge crackle, Twilight dimming, contact validation, the backdrop click, the CV download name, the colophon card, the contact art repaint, the world repaint, `FOCUS_PROJECTS` drift. M8 (EmailJS hardening) has no code: see "Launch".
- **Low and dead code:** `paintWorld.ts` cut to what is used, dead scenes, modules, exports and CSS removed, four font packages dropped; one Escape hook and one modal title header. Over the 38 commits from `b22ad64` to the launch commit, `src/` lost 3,674 lines and gained 4,209 (the fixes, the clock tower and the 404 included).
- **Decisions:** D1 the licence credit lives in Settings → Licenses, not the footer; D5 the footer scene plumbing deleted; D6 the `projects.spotlight` pin wins; D7 the wind gust removed (a seated clip may return later); D8 security headers and an immutable asset cache in `vercel.json`.
- **Tests:** the spotlight rule, Watch persistence, the heatmap's fetch states, and the vacuous checks replaced (`f44151e`).
- **Cleanup:** the stale experiment worktrees were removed; branches with unique commits were tagged first (`archive/feat-pixel-redesign`, `archive/feat-unified-direction`, `archive/chore-github-rename`).

### The About portrait, the clock tower and a built 404 (2026-12-04)

Tristan wanted the portrait gone, not replaced by a photo. A review page showed three candidates (a plain leaded lancet, a balcony, a big clock) at three device sizes, with his verdicts read back in rounds.

- **About:** no portrait. The greeting and the quick facts sit in heading tablets, in the full-width bio.
- **Clock tower:** a Big Ben style tower in the background layer with the two framing towers, so it scrolls at their slower rate. Its dial tells the real time (`clock.ts`, `clockTower.ts`, `liveClock.ts`), with no time readout. It stands over the walkway as About comes up, shows through the arches between later sections as one shaft with a lit window per storey, and ends in a stone base on the framing towers' ground line, under the footer. It fades in once About has mounted; in Reduced it holds still.
- **404:** the map idea was dropped. The page is built by Vite now (`404.html`, `src/notFound/`) in the pixel-art style: the current message on a plate with the mascot sitting on it. It cannot be scrolled at normal sizes.
- **Skyline:** more detail in the crowns (`crowns.ts`).
- Commit `05f81bf`; the full check passed (205 tests).

### Launch (2026-12-04)

- **Landed:** on Tristan's word `feat/final-review` was fast-forwarded onto `feat/redesign` (`5b41065..05f81bf`) and pull request 3 merged as one squash commit on `main` (`bbbbafb`, 21:45 UTC); Vercel deployed `tristanmorton.com`. `main` and `05f81bf` have identical files. The 337 commits are only on `origin/feat/redesign` and the local tag `archive/feat-redesign`: start new work from `main`.
- **Review:** PRELAUNCH stage B (two independent reviewers) was skipped on Tristan's call, in favour of the code review he ran himself.
- **EmailJS hardening (D3, M8):** dropped; the origin and CAPTCHA controls are a paid EmailJS feature.
- **GitHub:** "Allow GitHub Actions to create and approve pull requests" is on, so the weekly sync can open its pull request.
- **Docs and tools in git:** tracked again (commit "chore: track docs/ and tools/"). Prettier and ESLint skip them; `check:public` skips `docs/` and `tools/publish/`. **They name the original site's author throughout, so the repository, which is public, shows that the moment this is pushed.**
- **Phase 6, after launch** (`main` plus the docs commit): `check -Tier full` OK (205 tests, audit, build); `check:public` ready; `probes.cjs` OK on a production preview; `sideways.cjs` page 0, cut 0 at 320, 375, 400, 768, 1024, 1280; `align.cjs` all within 0.5 px; `gates.cjs` clean; `hover.cjs` fixed (it read the mascot's box before the deep link's own scroll to `#about` had landed) and now shows the wave in Full and none in Reduced; `runtime.cjs` no errors, only the contributions API as an outside host, palette keyboard fixed, 0 invisible print blocks, AudioContext suspended after Off; the print PDF (11 pages) read page by page; captures at 1280, 1920, 375 and 400 in Full and Reduced and in Downpour and Twilight, plus the Site Index, the CV viewer and the colophon card, looked at. Not run: knip (its download needs Tristan's word); the project window was not captured.
- **Loose:** a deep link to `#about` scrolls to About about two seconds after load, even if the visitor has already scrolled up.

### The portfolio site as a project (2026-12-05)

- **The card:** `portfolio-site` in `data/projects.json` (Others, December 2026, public repo, Live link to `tristanmorton.com`; it becomes the newest project with a live link, so the hero's LATEST line now names it). The copy says it's a fork of an open-source GPL-3.0 portfolio without naming upstream (fork rules); the one number, `3.0`, has `LICENSE` as its evidence. News stays hidden, so no news item.
- **The cover:** `scenes/SettledHostScene.tsx`, copied from `PortfolioScene`; brief and storyboard in [covers/portfolio-site.md](covers/portfolio-site.md). The paint worker paints three layers in turn (the far city, the towers' crowns, the hall storeys), each holding at the PNG encode and landing behind the page; the page scrolls to Projects with the far city at 0.08 and the towers at 0.3; Facet stays on the hero's T while the page passes Experience and Education, and teleports to Projects' anvil once it settles there. Reduced holds 0.8. The first version painted one layer and stopped at Experience too; Tristan asked the same day to see several layers added, which took the Experience stop's two nodes (K-22: 12 at most).
- **Approved** by Tristan on 2026-12-05, after a detail and motion pass (finer towers, skyline and Facet; smoother landings, slides and scroll).

### Opened in an embedded browser (2026-12-07)

- **Why:** opened from a LinkedIn post on an iPhone, the site came up in LinkedIn's in-app browser (a WebKit view in a sheet), and while scrolling the world blinked out and back, stuttered and sat out of place. In Safari it did not. Tristan asked for every way of opening the site to hold still: phone, tablet, desktop and wide desktop, in a browser or embedded.
- **Measured first:** `tools/review/embedded.cjs` (new) loads a production build in Chromium and WebKit at phone, Pixel, iPad, 1280, 1920 and 2560 and drives what an embedded browser does: the height flipping as its bars hide and show on each change of scroll direction (`flip`, and `cold` before the sections below have mounted), a sheet opening at 420 px and settling taller (`sheet`), no scroll-driven animations (`fallback`, WebKit before iOS 26) and a width change mid-page (`width`). It counts art swaps under the world and the arches, canvas clears, re-placements of the halls, layout shift, and how far the halls layer strays from 0.3 x the scroll.
- **What it found on `main`:** with every section mounted, a height flip changed nothing in Chromium (PRs 10 and 11 held). In WebKit the first flip repainted the whole world and placed it again: the world had painted while the intro held the page without a scrollbar, and a classic scrollbar coming in changes the width without a resize event. Every width change swapped 42 to 72 paintings straight onto `background-image`, each one able to draw nothing for a frame while it decoded. A phone held 63 composited layers a third of the way down the page.
- **Fixed:**
  - `src/utils/swapArt.ts` (new): a painting is decoded first and swapped in with its box in the same frame, the old one up meanwhile; the same URL changes nothing, and the newer of two swaps wins. Used for every layer of the world, the clock tower's three pieces, the arches' caps and bays, and the wall band (`archArt.ts`).
  - `World.tsx`: the body's ResizeObserver also checks the width, so a scrollbar coming or going repaints at once; without scroll-driven animations the scroll handler writes the two layers' transforms, where a `--sy` property restyled the whole world each frame (the CSS that read it is gone).
  - `SectionArch.tsx`: the lamps, glows and lit-rain pools are rebuilt only when one of them moved; before, every repaint restarted all of them.
  - `stableViewport.ts`: also reads the height again when the screen grows a quarter or more (a sheet that was still opening), and keeps `--stable-h` on the root (`trackStableHeight`, called from `index.tsx`). The 60vh placeholders of sections still to mount (`DeferredSection`, `SectionLoader`) and the timeline rail's scroll range use it, so the bars no longer move every section below.
  - `lantern.css`: off screen, the lit rain gives up its `will-change` layer (63 to 47 layers at the same place on a phone). `index.css`: the root is the night (`--lh-abyss`), so a moment without the world shows the night rather than the browser's own canvas; print keeps white.
- **After:** `flip`, `cold` and `sheet` show no art swaps, canvas clears, re-placements or layout shift in either engine at phone size, and no swaps at tablet and desktop sizes. The far layer still repaints once when the page outgrows it, now decoded first. Width changes still repaint, as they must, without a blank frame. On a desktop a height-only resize still places the halls again, because it is the window being resized. Tests: `src/__tests__/embedded-viewport.test.ts` (stable height, swapArt).
- **Checked and left:** the CV's download link opens the PDF in the view where an embedded browser ignores `download`. There is no contact card any more. Clipboard and storage already fail softly. `X-Frame-Options: DENY` stays.
- **On the device, round 2:** the preview still blinked on Tristan's iPhone 15 (iOS 26.6.1), in Safari, Chrome, Instagram and LinkedIn alike, so it was never LinkedIn's. Frame by frame (his recordings, `C:/Studio/_inbox/linkedin-flicker/`), parts of the towers and the city vanished and came back with the scroll position, the clock's live face showed up alone over Experience and the forge, and tower pieces flashed for a frame in the forge's arch. iOS 26 is the first WebKit with scroll-driven animations, which the world used wherever they exist, and WebKit loses track of the layers under them. `src/utils/worldScroll.ts` (new) gives every WebKit view World.tsx's script instead, as before iOS 26 (`html[data-world-scroll]`, read before the first paint); Chromium keeps the compositor. `?world=css` or `?world=script` overrides it, to compare on a device. In the script path the rain holds at 0.75 rather than thickening down the page.
- **Not reproduced headlessly:** the blinking itself. Headless engines don't have an iPhone's memory limits or LinkedIn's sheet. Tristan checks the pull request's preview in LinkedIn on the iPhone (and Instagram, Safari, Chrome), and anything left is fixed on the same pull request.

### retro-room, the new spotlight (2026-12-08)

- **The card:** `retro-room` in `data/projects.json` (Featured, December 2026, public repo `trism-prism/retro-room` at `802ca4a`), first in the file, and `spotlight` now pins it in place of minivmm, which stays Featured. Six Featured cards: the spotlight, three thirds, two halves. The copy follows the add-project style and never mentions how the project started (Tristan: no take-home or interview framing on the site). Its numbers (80 server tests, counted; the 8-client simulation; about 30 ops/s at p99 near 200 ms, roughly 10x a team's peak) are tied to the repo's README and `docs/LOADTEST.md` lines. It isn't on the CV yet, and there's no vault note.
- **The cover:** `scenes/RetroRoomScene.tsx`, copied from `LedgerScene`; brief and storyboard in [covers/retro-room.md](covers/retro-room.md). Ops hold at `RUN_OP` and slide into `BOARD_OPS` in seq order; a note sent after the phase moved is refused amber and its pending card rolls back; the log delivers the phase change to tab B and every placeholder slides off. Reduced holds 0.86. `covers.cjs` is in range on every measure the cover sets; its four remaining faults (9 px labels, two ground colours, so no labels counted) show identically on the approved syncboard cover, so they come from the later site restyle, not this cover. Trips: median 400 ms, 72 units/s. Concept approved by Tristan on 2026-12-08; motion on the pull request.
- **A demo that sleeps:** an optional `live_wake` on a project (a URL, only beside `live`, checked by the validator). Its Live link reads `projects.links.live_waking`, "Live demo (may take a few seconds to wake)", and opening its details window requests the URL once per page load (`src/pages/projects/liveWake.ts`, `fetch` with `no-cors`; no polling, no keep-alive). retro-room's `live` stays empty until its demo is deployed on Koyeb and Neon; a data-only follow-up sets `live` and `live_wake`.
- **Skills:** WebSockets added to developer tools, with an icon.
- **Live demo (same day):** Koyeb's free tier turned out to be closed to new accounts (Mistral AI bought it), so the demo runs on Render's free web service (a `render.yaml` Blueprint in retro-room) with Neon. `live` is `https://retro-room.onrender.com` and `live_wake` its `/api/health`: the link reads "Live demo (may take a few seconds to wake)", and opening the details window sends one wake request (checked in the browser: none on page load, one on opening). Try the demo checked in a real browser: Sprint 14 retro, both teammates online, three "Someone is writing…" notes within 15 s.

## Handoffs

1. [R1: the base fork](handoffs/R1-base-fork.md): done (`ab01b0d..93febaa`), reviewed by the designer on 2026-11-21.
   - Upstream is imported verbatim in `e45cd12`.
   - Leak check: 0 hits. The only name in the rendered page is the footer credit.
   - A dev load requests only localhost, with no console errors.
   - The 24 fidelity captures in `review/r1/` match upstream apart from text and the removed art.
   - Everything still upstream or placeholder is listed in [REPLACE-BEFORE-PUBLIC.md](REPLACE-BEFORE-PUBLIC.md).
   - Accepted deviations:
      - upstream `skills.json` technology names are kept, because they choose the icons;
      - the footer `owner` actor runs invisibly;
      - the credit lives in `FooterCredit.tsx`;
      - `robots` is `noindex`.
   - 2026-11-22: once Tristan deleted the old Next.js leftovers, `scripts/check.ps1 -Tier full` passes. The Vitest `testTimeout` is raised to 15 s, because upstream's navigation tests wait up to 5 s inside a 5 s test limit and timed out under load.
2. [R2: the hero restyle, mid-review](handoffs/R2-hero-restyle.md): the intro is approved; hero round 1 (Stone and brass, D-27) is built at `ea716fb` and waits for verdicts. It covers next steps, the Lantern layer's anti-drift rules, PixelLab costs, Tristan's open ideas (O-09, O-10) and the tooling gotchas.
3. [R3: from foundations to growth](handoffs/R3-growth-infrastructure.md): the first pass done (`5ec1c32`); research and plan the growth infrastructure. Done in round 24 ([PLAN-growth.md](PLAN-growth.md), approved).
4. [R4: build the growth infrastructure](handoffs/R4-build-infrastructure.md): build steps B1 to B7 of the approved plan.
5. [R5: the content work, continued](handoffs/R5-content-work.md): Projects, Experience and Education done (rounds 26 to 32); Skills (round 33), About and the hero (rounds 34 to 36) done; Contact (rounds 37 and 38) done. Written for a move to a new account.
6. [R6: after the covers and the resume](handoffs/R6-covers-and-resume.md): rounds 40 to 46; the three project covers, the audited cover system and the resume pipeline.
7. [R7: after the brand, the logos and the first Formwork scene](handoffs/R7-brand-and-formwork-scene.md): rounds 47 to 55 (Stats, the brand, the logos); next, item 9's scene rebuilt from the platform's real agent architecture.
8. [R8: Focus Areas and the eleven project covers](handoffs/R8-focus-areas-and-covers.md): rounds 55 to 74; the Formwork scene (item 9), the three focus-area scenes (item 10) and a cover for every project, all approved.
9. [R9: the footer figure and the travelling mascot](handoffs/R9-footer-and-travelling-mascot.md): rounds 75 to 88; item 11 done, item 12's art approved. The travelling was built in round 89 and the hero resized in round 90, both approved: item 12 is done.
10.   [R10: a QA version of the Formwork scene](handoffs/R10-formwork-qa-scene.md): asked 2026-11-29; done in round 91, motion approved.

## Waiting on you

- **Publishing:** done 2026-12-04 (pull request 3 merged, `tristanmorton.com` live). The chore branch `chore/post-launch-docs` (docs and tools tracked, this record, the new README) is local until Tristan says to push it. The other items are in [REPLACE-BEFORE-PUBLIC.md](REPLACE-BEFORE-PUBLIC.md#waiting-on-tristan).
