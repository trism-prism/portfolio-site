# Final code review and QA pass — `b22ad64` (2026-12-03)

Scope: the whole site as it would merge into `main` (263 commits, ~85k lines ahead), weighted to the Antigravity passes (`4bcc412..b22ad64`). Read-only: nothing was fixed.

**How it was run.** Nine parallel read-only reviewers, one per area: A shell/hooks/Site Index, B Web Audio, C1 world canvas, C2 hero/intro/mascot/footer, D shared UI/utils, E1 projects/services/data, E2 other sections, F all CSS, G build/scripts/deps/CI/tests. A tenth (H) verified the knip/jscpd output. Each had a briefing listing the handoff's intentional decisions so they would not be flagged. The orchestrator ran the gates and tools, the review harnesses, and its own Playwright checks, and reproduced the highest-impact claims.

**To act on it:** the work plan, locked decisions, commands and acceptance criteria are in [`../tasks/final-polish.md`](../tasks/final-polish.md). The QA scripts used here are in `tools/review/final-review/`.

**Evidence tags:** **[R]** reproduced in a browser by the orchestrator · **[C]** confirmed in code (grep or trace) · **[L]** likely · **[S]** speculative.

## Baseline

| Check | Result |
|---|---|
| `scripts/check.ps1 -Tier full` | PASS: format, lint, types, data, 26/26 files, 167/167 tests, audit, build |
| `pnpm check:public` | **FAIL**: "CV built from 7913fa7, the .tex is at 7913fa7+local". The résumé `.tex` in `C:\Studio\career` has 29 uncommitted lines. |
| `probes.cjs` (prod preview) | PASS: name 0, reducedRunning 0, offscreenLoops 0, longTasks 0 |
| `sideways.cjs` (dev) | PASS at 320 to 1280 on the dev server. The main checkout's copy waited on the dev-only `__introClock`. Antigravity's worktree had a `BASE`-aware version (`waitForPage.cjs`), which explains its 3257 pass; that version is now copied into `tools/review/`. |
| `align.cjs full-stack agent-tooling data-analysis` | PASS (all labels within 0.5 px) |
| `gates.cjs` | PASS (input never ends the intro; deep link and Reduced skip it) |
| `hover.cjs` | **Harness broken**: `.hero-mascot` clip rect is empty after `#about` then scrollTo(0). Stale harness, not investigated. |
| knip | 4 unused deps, 88 unused exports or types (verified below), 5 "unused" `.d.ts` (3 false positives) |
| jscpd | 33 clones, 0.68%: low |
| `pnpm outdated` | 12 patch/minor bumps, nothing major |
| Runtime: console errors / failed requests on a full scroll | none; one external host (`github-contributions-api.jogruber.de`), as designed |
| Runtime: reload → `/`, deep link `#contact`, unknown `?project=` | all correct |

## Before merge (decide or do)

1. **The footer GPL credit is gone, but the docs say it's there** [C]. Commit `8239e46` moved the credit into Settings → Licenses. `README.md:29`, `NOTICE.md:41` and the AGENTS.md fork rule ("the credit in README.md, NOTICE.md and the site footer") still promise a footer credit. Either restore a one-line footer credit or update the three docs. Decision: Tristan's.
2. **`pnpm check:public` fails** on the stale CV. Commit the career `.tex`, then run `pnpm resume:build`. PRELAUNCH "Done means" requires this gate.
3. **The branch to merge isn't PR 3's branch.** This work is `feat/final-review` (checked out in the main checkout since 2026-12-03) at `b22ad64`; PR 3 is `feat/redesign` at `5b41065`, an ancestor. After the polish, fast-forward or open a new PR (task D10).
4. **Confirm the Vercel preview of the final head builds green** [S]. `engines.node >=26`, pnpm 12.21.0 via npx, and `prebuild` calls a bare `pnpm`. Earlier PR 3 previews suggest this works; check it on the last commit.

## High

| # | Finding | Where | Tag |
|---|---|---|---|
| H1 | **Print is broken.** The hero name prints as "T1 1 … n". 36 text blocks stay at opacity 0 because unrevealed sections were never scrolled, so a 16-page PDF has ~3 pages of content. "Skip to content" prints on every page. Fixed `.lh-progress` and annotation layers aren't hidden; closed `<details>` are omitted; with "Background graphics" on the text is #111 on #0d121c. The print rule `a[href^=http]::after` also hijacks `.lh-plate::after`. Stale print selectors: `.filters`, `[data-hide-print]`, `.lh-fold`. | `src/index.css:764-847`, `useReveal.ts:36-46` | R |
| H2 | **The hero mascot is stuck on a slow first load.** If the mascot registers after `IntroSplash`'s 1.5 s `READY_WITHIN`, `releaseMascot()` finds no handle. The effect's `held` stays true forever: the mascot stays dimmed on the crystal platform at ground level, never sits on the "T", never travels. Reproduced by delaying the PNGs 2.5 s (screenshot compared with a normal load). Fix: re-read `isMascotHeld()` after `registerMascot`, or have `registerMascot` call `rest()` when the hold was already released. | `HeroMascot.tsx:193-194, 555-662`, `IntroSplash.tsx:75-94`, `heroMascotBridge.ts:38-41` | R |

## Medium

| # | Finding | Where | Tag |
|---|---|---|---|
| M1 | **Four undefined colour tokens:** `--lh-ink-dim`, `--lh-lilac-line`, `--lh-ink-faint`, `--lh-amber`. Text falls back to inherited colour; hover and expanded borders fall back to `currentColor` (palette chevron, service chip, cloister sigil, spotlight outcome). `lantern-layer.test` counts tokens but doesn't compare names, so it can't catch this. | `command-palette.css:132,150,197,208,299,305`, `footer.css:207,253`, `services.css:56,66,78`, `projects.css:257,269,276` | R (2 measured), C (4) |
| M2 | **Enter on a focused Site Index chevron navigates instead of toggling.** The cmdk root handles Enter for any descendant; the palette closed and jumped to the highlighted row. | `CommandPalette.tsx:447-464` | R |
| M3 | **No keyboard way to expand a branch.** Up/Down skips the chevrons, yet the lead copy says "expand one". Related [R]: searching "experience" shows only the section, never its roles, because a section matched by name gets no children. Related [C]: the chevron is inert while searching but reports `aria-expanded=true`; its `aria-label` always says "Expand"; collapsing a branch holding the highlight jumps it to row 01. | `CommandPalette.tsx:296-349, 427-464` | R / C |
| M4 | **Ambience Off never stops audio processing.** The AudioContext stays `running` (measured 2 s after Off): the noise source and filters keep rendering at -80 dB for the rest of the session, and hidden-tab suspend is skipped once Off. Fix: `ctx.suspend()` after the ramp-down. | `cityAmbience.ts:159-171, 204-206` | R |
| M5 | **No forge crackle when Ambience is turned On while #projects is already in view.** `setForgeProximity` drops values while there is no engine, and nothing re-reads visibility. | `cityAmbience.ts:184-187`, `SectionArch.tsx:541` | C |
| M6 | **Twilight dimming loses to running animations.** `.world-rain {opacity:.45}` loses to `world-rain-depth` and `.bridge-glow {opacity:.58}` to `world-flicker`: animation values beat normal declarations. Twilight is brighter than designed in Chrome and Edge. | `world-effects.css:18-33`, `lantern.css:577-597`, `index.css:411` | C |
| M7 | **The contact form sends whitespace-only name and message.** Only native `required`/`minLength` validate, and spaces count. | `ContactForm.tsx:72-137`, `useContactForm.ts:101-166` | C |
| M8 | **Contact abuse protection is client-side only.** The honeypot, `blockHeadless` and the localStorage throttle are all bypassed by a direct POST; a script can drain the EmailJS quota. In the EmailJS dashboard: restrict origins, enable CAPTCHA, set a quota alert. | `useContactForm.ts:23-27` | C |
| M9 | **The weekly sync re-adds any merged PR you delete** (and its news item). There is no ignore list. Related: discovery takes any public PR to a repo with ≥5 stars, so typo PRs count. A PR title made only of brackets cleans to "" and fails that week's whole sync. | `sync-live-data.js:221-289` | C |
| M10 | **A select-drag that ends on the backdrop closes the modal.** The click lands on the shell. | `ModalShell.tsx:186, 225` | C |
| M11 | **CV "Download" navigates the SPA away to the PDF viewer.** There is no `download` attribute; on iOS there is no clean way back. | `CvDocument.tsx:259-266`, `CvViewerModal.tsx:23` | C |
| M12 | **The colophon card has no focus management, no Escape, no `aria-controls`/`id`.** Dismiss drops focus to body. The Konami listener also reads keys typed in form fields and repeats. Its strings are hard-coded, not in `ui.json`. Sigil target is 22 px (below 24), and its hover isn't `(hover:hover)`-guarded. | `Footer.tsx:70-85, 142-187`, `footer.css:187-220` | C |
| M13 | **The wind-gust idle can never play.** The `place !== "ledge"` branch is unreachable after the routine, yet `idle-wind.png` is fetched, decoded and night-copied on every load. Add a seated clip, or remove it. | `HeroMascot.tsx:366-381, 588-596` | L |
| M14 | **Contact's wall-down art is painted with `down = 0`** when the footer chunk hasn't loaded yet (deep link to `#contact` on a cold cache), and is never repainted. | `SectionArch.tsx:363-377` | L |
| M15 | **World repaint on resize has no debounce and no cancel.** A window drag queues a full five-layer paint per width; superseded paints run to completion. Toggling Motion also repaints the whole world (`reducedMotion` is an effect dependency). | `World.tsx:241-312` | C |
| M16 | **`FOCUS_PROJECTS` slug drift is silent.** Unknown slugs drop; if all go, a bare "Projects:" label is left. No validator or test checks it. The `aria-label` sits on a role-less div. | `servicesConstants.ts:36-44`, `ServiceCard.tsx:98-117` | C |

## Low (bugs and edge cases)

- **Contact form.** The error ring is probably upstream red, not peach: lazy `contact-form.css` wins a specificity tie (`contact-form.css:60-62`) [L]. A throttled resend shows the generic "Failed to send" [L]. A honeypot hit fails silently; the field name `website` is autofill-prone [S]. The spinner is static in Reduced, contradicting its comment [C].
- **Site Index.** Ctrl+Shift+K and held-key repeat open or strobe the palette [R]. `aria-describedby="palette-detail"` dangles on mobile and in the empty state [C]. The search input has no visible focus ring [C]. Side effect inside a state updater [C].
- **Focus after Licenses.** Opened from Settings, closing it drops focus to body (the trap restores to a detached node) [L].
- **Reload reset.** `clearHashOnReload` runs during render, and `scrollRestoration = "manual"` is only set later, so it can race [S].
- **Footer scene.** The lantern footer can keep a stale size after an A→B→A resize (`lantern/index.ts:324-337`) [L]. `playUiChime("discover")` inside a state updater double-chimes in dev [C].
- **Intro.** A throw inside `draw()` leaves the page scroll-locked; there is no watchdog [S].
- **Audio.** The "switch" chime plays into a master gain still near 0, so it's inaudible [L]. Env ramps stack without `cancelScheduledValues` [L]. A chime exception would report a copy as failed (`useCopyFeedback.ts:27-31`) [L]. iOS `interrupted` state isn't resumed [S]. Ambience isn't persisted across reloads (arguably right) [C].
- **Mount and render loops.** `queueIdleMount` can run two chains after a cancel and re-queue [L]. `AnnotationsLayer` re-renders on every DOM mutation while pins are on [S].
- **World layer.** The far layer is sized once, before lazy sections grow, so fog can run out at the bottom [L]. The vault falls at About's top when Experience is absent (`World.tsx:198`) [C]. Each section height change rebuilds bays and lights DOM, restarting the forge animations [C].
- **Stats.** The "Today" ring marks the last returned day, not today [L]. The heatmap fetch fires on idle for every visitor, including those who never reach Stats [C]. No unmount abort [C].
- **Data rendering.** `AnimatedCounter` shows "0" to screen readers and print until in view [L]. `isCertActive` treats a malformed expiry as expired [C] (dormant).
- **Accessibility.** Toast live region is created along with its content [C]. Licenses tabs lack roving tabindex and arrow keys [C]. Modals don't `inert` the background [C].
- **Touch.** `.service-card:hover .service-art` isn't `(hover:hover)`-guarded, so it sticks on touch [C].
- **Offscreen pause.** `[data-offscreen]` pausing may leave scroll-timeline animations (rail fill, cover reveal) offset after a jump [S].
- **Security headers.** None in `vercel.json`. A meta CSP can't set `frame-ancestors`, so the page is frameable; no nosniff or Referrer-Policy [C]. `check:public` isn't in CI [C].
- **Builds.** `build.target: "esnext"` may break older iOS Safari [S]. `.npmrc` settings are ignored by pnpm 12, so strict peers are off [L]. Renovate won't bump the pnpm pinned in `vercel.json` [C].
- **Upstream identity.** Upstream's home town remains in a comment (`src/utils/format.ts:4`, "Warangal, Telangana"); the `check-public` IDENTITY regex misses `warangal|telangana|gupta` [C].
- **Off-brand leftovers.** `public/404.html` uses the old blue palette and Inter [C]. `::selection` is upstream blue `#1d4ed8` [C]. `theme-color` doesn't match `--lh-abyss` [C].
- **Unshown copy.** Hard-coded English bypasses `ui.json`: ProjectCard "Outcome", ServiceCard "Projects:", palette chevron labels, colophon [C].

## Dead or stale code and dependencies (all verified by grep; reviewer H classified the full knip list)

| Item | Lines | Notes |
|---|---|---|
| `src/components/world/paintWorld.ts` | ~1,170 of 1,294 | The old world painter, replaced by `arch/world.ts`. Live: types, `make`, `put`, `mod`, the banner block, `HALL_TILE`. Its `stoneAt`, `oculus`, `lancet`, `ashlar` are dead duplicates of the `arch/kit.ts` ones. |
| `src/pages/experience/scenes/sceneParts.ts` | 125 | whole file |
| `SceneFrame.tsx:79-155` (`Draw`, `Dashed`, `Slot`, `Layer`, `Gate`) | 77 | `Frame` duplicates `covers/kit/primitives.tsx` `Shell`, so the whole file can go |
| `projects.css:323-462` (`.terminal-*`, `.compare-*`) | ~140 | upstream demo CSS; its `#0e1417` colour exception goes too |
| `calendar.css` greens, `cal-pulse`, `#182024` | ~25 | all overridden by `lantern.css:2572-2623`; the colour exception goes too |
| `src/components/ui/ProximityText.tsx`, `src/utils/math.ts`, `src/hooks/useStoredChoice.ts`, `services/animations/Hairlines.tsx` | whole files | no importers |
| Footer scene plugin plumbing (`email.*`, `endLine`, `land`, `showLine`, `.footer-uline`) | ~300 | Only one scene exists and uses none of it. Kept "for another scene": decide. |
| Smaller dead exports | — | `MICRO_LABEL`, `composeLit`, `DARK_OPEN`, `LANTERN_H`, `INSET_CSS`, `INSET_TABLET_CSS`, `IRON_HANG` re-export, `flight`, `pulse`, `RAIN.near`, `bars()` and its `BAR_*` consts, `EngagementScene` `fade`/`BOTTOM_FADE`, `SkillChip` `dense`, `rotateInUp` alias |
| Plus 33 export-only symbols | — | drop `export` (list in reviewer H's report) |
| `projects.spotlight` pin | — | Unreachable: it is only read with 0 Featured, and the UI calls it only at ≥4. The type doc is wrong. Delete it, or make the pin win. |
| `personal.stats.tiles.stars` | — | Tile removed in `f453145`, but the validator still requires the copy |
| `ui.nav.home`, `nav.notes`, `nav.notes_label`; `Project.organization`, `status`, `version` | — | no UI readers |
| CSS selectors with no producer | — | `.section-header-tail` and `-ledge`, `.lh-cut-*`, `.lh-measure`; projects.css 3-col grid and clamp overridden later; footer and contact-form rules overridden by `lantern.css`; duplicate `[data-offscreen]` pause blocks |
| `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/inter`, `@fontsource/instrument-serif`, `@fontsource/yellowtail` | — | Not imported (yellowtail's import was dropped in `5acf62f` but the dep stayed). Drop the Inter `declare module` too. |
| `scripts/lib/about-facts.d.ts`, `news-hash.d.ts` | — | Read by nothing type-checked. The other three `.d.ts` are used by tests. |
| `public/brand/avatar.png`, `public/badge-placeholder.svg` | — | shipped, unreferenced |
| Stale comments | — | `chunkReload.ts` "GitHub Pages"; "8 px" label comments (now 9); Bricolage, Instrument Serif and HeroLatest mentions; "walkway puddles"; `World.tsx` header; `lanternIntro` "tested" claim; `vars.GITHUB_USER` (GitHub forbids the prefix); the Tailwind comment rule in `index.css:52` (the file itself breaks it ~8 times and compiles) |

Duplication worth folding: the Escape-to-close block is pasted 5× (`useEscapeClose` or `ModalShell`); `localStorage` preference read/write 3×; modal title block 2×; chamfer `clip-path` polygon 5×; the card `:is(...)` list 5×; `panel`/`chrome`/`row` in the services animations; three copies of one PRNG; `LAYER_ACCENT` in 5 files; double `usePauseOffscreen` on project cards.

## Tests

- **Nothing tests these:** the Site Index tree and keys, `clearHashOnReload`, watch modes, `cityAmbience`, `getSpotlightSlug`, `FOCUS_PROJECTS`, Konami/colophon, contact timeout/late-success/honeypot/validation, stats fetch errors, the sync star threshold, the cover registry reverse direction (its comment claims both ways are checked).
- **Tests that check nothing:** `glossary-data.test.ts` (empty data), `data-integrity` discussions and badges.
- **Content-coupled:** `stats-section.test.tsx:80-87` needs a merged PR in the data.
- **Weak timing:** `reveal.test.tsx:126` asserts after a 50 ms real sleep.
- **Weak validation:** `contact-send` uses a 5-character message that native validation would block.

## Dormant (would work with content)

- Work with content: News, Achievements (badges, competitions), glossary, discussions, demos, custom music slot.
- Exception, Achievements: `CertBadgeShowcase` has no empty guard, so a stray "Certifications 0" heading shows if only badges arrive.
- Exception, custom music: a CDN track would be CSP-blocked (no `media-src`), and the music ignores the Ambience switch.

## Claims checked and not upheld

- **"Theme/motion flash on first paint" (reviewer A, MEDIUM): not reproduced.** In the production build `data-watch="twilight"` is already set at the first animation frame (167 ms). Downgraded to NIT; an inline script in `index.html` would still close it fully.
- **Twilight AA contrast:** no failure computed (worst case ~4.8:1).
- **Canvas memory:** 14 canvases, 1.1 Mpx total; world layers are 1× background images.
- **Upstream-identity scan:** clean except the `format.ts` comment. The reference covers are not in the bundle.

## Not covered

- Real Safari/iOS (all runs were Chromium).
- Footer resting height vs `.footer-placeholder` after the sigil was added.
- Screen-reader passes.
- Live EmailJS send.
- The 14 cover scene bodies beyond imports and the probes.
