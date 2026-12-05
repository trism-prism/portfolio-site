# Task: final polish before `feat/redesign` merges into `main`

> **Closed 2026-12-04.** Landed as `bbbbafb` on `main` (squash of PR 3) and live on `tristanmorton.com`. Phase 6 was run afterwards: see the ticks below and "Launch" in [../README.md](../README.md). D3/M8 dropped (a paid EmailJS feature); stage B skipped on Tristan's call. Kept as the record; the rest of this file is as it stood on 2026-12-03/04.

Written 2026-12-03 from the multi-agent code review and QA pass on `b22ad64`. It is for a fresh session (Opus, high effort) working in the main checkout. **This file defines the task; its acceptance criteria are the finish line.** The evidence behind every item is in [`../review/FINAL-CODE-REVIEW-2026-12-03.md`](../review/FINAL-CODE-REVIEW-2026-12-03.md). Line numbers are as of `b22ad64`: re-locate each one by symbol before editing.

## Step 0: confirm Tristan's cleanup BEFORE anything else

Tristan asked for this to come first: do no other work (no decisions, no edits, no servers) until it is settled.

1. Run `git -C C:\Studio\code\web\portfolio-site worktree list`.
2. **Required:** the review worktree `C:\Users\trist\orca\workspaces\portfolio-site\Final-Code-Review` (detached at `b22ad64`) must be gone. Its report and scripts were already copied into this checkout, so nothing in it is needed.
3. **Optional, ask him:** the `antigravity-design` worktree and the `feat/antigravity-design` branch are redundant (same commit as `feat/final-review`). Check first that `git -C C:\Users\trist\orca\workspaces\portfolio-site\antigravity-design status --short` is empty.
4. If anything is still there, show him the exact commands below and wait for him to run them. Then re-run `git worktree list` to confirm.
   - Deletions are his to run: don't run them yourself.
   - If he prefers, he can remove the workspaces from Orca's own list instead.
   - Also check whether he wants Orca to forget the workspace.

```powershell
git -C C:\Studio\code\web\portfolio-site worktree remove C:\Users\trist\orca\workspaces\portfolio-site\Final-Code-Review
git -C C:\Studio\code\web\portfolio-site worktree remove C:\Users\trist\orca\workspaces\portfolio-site\antigravity-design
git -C C:\Studio\code\web\portfolio-site branch -d feat/antigravity-design
git -C C:\Studio\code\web\portfolio-site worktree prune
```

The worktree folders contain only git-ignored files (`node_modules`, `build`, `docs`, `tools`). If git refuses because of them, add `--force` to that `worktree remove`. The other experiment worktrees (`gemini-spec`, `pixel-redesign`, `unified-direction`) and old branches are listed under "Cleanup inventory" at the end. Mention them once, and remove them only if he asks.

5. Tick here when done: [x] Final-Code-Review removed · [x] antigravity-design decided (removed, branch deleted) · [x] `git worktree list` re-checked (2026-12-03).

**Wider cleanup (Tristan, 2026-12-03):** remove every stale experiment worktree and have Orca forget them, keeping anything important first. Done by the session before his commands:
- The worktrees' git-ignored local files that the main checkout lacked were copied in: `docs/redesign/ANIMATION-REVIEW.md`, `docs/redesign/architecture/`, `tasks/{gemini-spec,gemini-spec-report,site-polish,site-polish-2,site-polish-3,pixel-redesign-report,pixel-redesign-spec,unified-direction-report}.md`, `tools/review/{intro_frames.cjs,sprite_audit.py}`, `tools/pixel/`. `README.md` got gemini-spec's missing history (site polish rounds 1–4, architecture round 5) and `STYLE-SPEC.md` its K-12 (the Reduced cover `still` rule, which the code follows). gemini-spec's diverged `tools/facet/gs_build.py` and `out/hosts.json` are kept as a reference in `docs/redesign/archive/gemini-spec-facet/` (the main copies have later poses, so they stay).
- Branches with commits found nowhere else were tagged: `archive/feat-pixel-redesign` (`301c38a`), `archive/feat-unified-direction` (`1293544`), `archive/chore-github-rename` (`868d9e4`). `feat/gemini-spec` is fully inside this branch. `feat/rebuild`, `feat/portfolio-rebuild` and `feat/portfolio-direction-trial` already equal their `archive/*` tags; the two `trist/*` branches equal `main`.
- Tristan runs the removals (Orca `worktree rm` for gemini-spec, pixel-redesign, unified-direction; `git branch -D` for the stale branches; the empty `antigravity-design` folder). Kept: `main`, `feat/redesign`, `feat/final-review`, `feat/showcase-rebuild` (frozen), `local/full-history`, `fix/reveal-fast-scroll`.

## Where you are

- Checkout: `C:\Studio\code\web\portfolio-site` (the main checkout, `git config prism.mode` = `first-party`).
- Branch: **`feat/final-review`** at `b22ad64`.
  - It is the same commit as `feat/antigravity-design` (Antigravity's design passes A–C, Watch modes, Web Audio ambience, mascot poses, auto-spotlight, Site Index, cloister discovery).
  - It is 71 commits ahead of `feat/redesign` (`5b41065`, which is also `origin/feat/redesign` and the head of PR 3). `feat/redesign` is an ancestor, so a fast-forward is possible later.
- Commit here: small, themed commits, each passing `scripts/check.ps1 -Tier full`, with no AI attribution.
- **Never** push, fast-forward `feat/redesign`, merge, open or update a PR, deploy, or change Vercel or GitHub settings without Tristan's word in the current turn.
- Read first:
  - `AGENTS.md` (fork rules, status gates, commands, facts)
  - this file
  - the review report
  - `docs/redesign/PRELAUNCH-REVIEW.md` ("Done means", "At the merge")
  - `docs/redesign/GATES.md`
  - `docs/redesign/REPLACE-BEFORE-PUBLIC.md` ("Waiting on Tristan")
  - `docs/content/README.md`, before any change to `data/*.json` copy
  - `docs/redesign/STYLE-SPEC.md`, only when a fix touches visuals
- Antigravity's handoff, for background: `C:\Users\trist\.gemini\antigravity\brain\79982836-6fb1-4146-ab5a-ef5ec859155e\code_review_handoff_report.md`.
- Working model (AGENTS.md): you design and implement everything yourself and look at every capture yourself. A Sonnet helper may only run ready-made scripts. No code, copy or visuals go to subagents.

## Locked decisions: do not undo

These are Tristan's approved product decisions from the Antigravity passes. Don't flag them, revert them or "improve" them away. You may fix real bugs inside them.

- **Watch modes:** "Midnight Downpour" (default) and "Twilight".
  - Set by `WatchPreferenceProvider.tsx`, stored in `localStorage["portfolio-watch-mode"]`, applied as `html[data-watch]`.
  - The desktop label is "Midnight Downpour"; the mobile drawer says "Midnight" (`watch_modes_mobile`) so the pills fit 320–375 px.
  - Twilight shows **no lit rain** around any light (`html[data-watch="twilight"] .lit-rain {display:none !important}`) and dims `.world-rain > div` (0.48).
- **Ambience:**
  - `cityAmbience.ts` keeps only rainfall noise, the `#projects` forge ember crackle (`setForgeProximity`) and the UI chimes (`copy`, `send`, `discover`, `switch`).
  - **Procedural music was rejected:** never add synthesis.
  - Reduced motion sets rain gain to 0 and stops crackles.
  - Twilight rain is softer (0.065 / 720 Hz) than Downpour (0.16 / 1080 Hz).
- **Dormant music slot, kept on purpose:** `CUSTOM_MUSIC_SRC = null`, `HAS_CUSTOM_MUSIC`, `setMusicPlayback`, `useAmbience().music`, `{HAS_CUSTOM_MUSIC && …}` in `SettingsMenu.tsx`, and `settings.music` / `settings.music_modes` in `data/ui.json`. Not dead code.
- **World layers:**
  - Section walkway puddles (`.arch-puddle`) were removed on purpose; the footer canvas rain and puddles stay.
  - `.world-wings` only appears at ≥1440 px, with `overflow:hidden; pointer-events:none`.
  - `<div className="world-atmosphere" />` sits after `.world-far` and before `.world-halls`.
  - Section plaques get stone corner brackets and **no** icons or emblems.
- **Navigation:**
  - The mobile drawer has **no section links**: it is Settings only, and phones navigate by the Site Index.
  - `.lh-progress` sits at z-index 51: nav 50 < 51 < palette overlay 90 / palette 91.
- **Site Index (`CommandPalette.tsx`):**
  - Rejected, don't add: a CLI `>` caret, a keycap legend, Projects/Skills tabs, a skills chip browser.
  - Design: one expandable Sections tree, plus `#palette-detail` on desktop.
  - Row numbers (`01`…`08`) are `aria-hidden`, so accessible names stay "About" etc. (`navigation-state.test.tsx`).
  - `/` and Ctrl/Cmd+K work silently, with no visible hotkey hint.
- **Reload returns to `/`:** `clearHashOnReload()` clears the hash and query only when the navigation entry type is `reload`. Deep links and back/forward keep working.
- **Focus Areas:**
  - No bottom-right channel labels, no modal beat-scrubbers, no hover-circuit overlays (all rejected).
  - Mono labels match the covers: `var(--lh-mono)`, weight 600, `0.06em` tracking, `ART_LABEL_PX = 9`.
  - The `Projects:` cross-link chips (`FOCUS_PROJECTS`) are wanted.
- **Projects:**
  - `getSpotlightSlug()` picks the newest Featured project, keeping JSON order on ties.
  - The spotlight card shows `case_study.outcome` and up to 8 tags.
- **Education:** NOVA's honours start open via `defaultOpen={item.skills.length === 0}`, applied in a `useEffect` in `Disclosure.tsx`, not a controlled prop, because `accessibility.test.tsx` depends on the default.
- **Stats:** the OSS repo-stars tile was removed; the phone GitHub card omits the longest-streak stat.
- **Footer:**
  - `.footer-cloister-sigil` sits inline in `.footer-legal`, and the Konami code also opens the "Behind the Walls" colophon card.
  - The footer must keep the resting height `.footer-placeholder` is sized to.

## Repo gotchas

1. **`lantern-layer.test.ts`:**
   - The `:root` `--lh-*` count must equal `Object.keys(LANTERN).length`. Add a token to `LANTERN` **and** `lantern.css` together.
   - After `.lh-plate,` in `lantern.css`, only LANTERN colours (or `#000000`) are allowed, and only zero `border-radius`.
   - Put mode and biome CSS in `world-effects.css` or `index.css`.
2. **`colour-lint.test.ts`:**
   - Bans hex literals outside LANTERN, except the per-file entries in `src/__tests__/helpers/colour-exceptions.json`.
   - Every exception must stay in use, so **remove an exception in the same commit as the code that used it** (e.g. `projects.css` `#0e1417`, `calendar.css` greens).
3. **Tailwind v4 CSS comments:** avoid backticks and `{` `}` in comments in `index.css` and the sheets it imports. Apostrophes evidently compile today. If one breaks, the error is `Unterminated string`.
4. **ESLint:**
   - `--max-warnings 0`.
   - `src/components/**` may not import `@pages/*`.
   - Use React 19 `use(Context)`; name `[foo, setFoo]` pairs; don't leak window listeners.
5. **Copy and validation:**
   - Every key in `data/ui.json`, `sections.json`, etc. is validated against `UI_COPY` and the schemas in `scripts/validate-data.js` and the types in `src/types/index.ts`.
   - Adding or removing a copy key means changing all three.
   - Hard-coded English found in this review should move into `ui.json` / `sections.json` the same way.
6. **`docs/` and `tools/` are tracked since 2026-12-04** (they were git-ignored). `tools/facet/.env` (the PixelLab token) and `docs/redesign/references/` stay ignored: never add them.
7. **Playwright:**
   - It is not in this repo. Scripts load `C:/Studio/code/web/kiln/node_modules/playwright`.
   - Run harnesses from a scratch folder **outside** the repo, because they write PNGs into the current folder.

## Commands and verification

- **Install:** `pnpm install --frozen-lockfile`. Already done for this branch on 2026-12-03.
- **Gates:** `pwsh -NoProfile -File scripts/check.ps1 -Tier quick` while working; `-Tier full` before each commit and at the end. Also `pnpm check:public`, which must pass at the end.
- **Dev server:** `pnpm dev --port 3217 --strictPort` (launch config `dev`). Stop it when done: the machine is short on memory.
- **Production preview:** `pnpm build`, then `pnpm vite preview --port 3257 --strictPort`. Pick one server at a time.
- **Harnesses** (`tools/review/`; every one reads `BASE` through `waitForPage.cjs`, copied from the Antigravity worktree on 2026-12-03):
  - `node <repo>/tools/review/probes.cjs` must print `probes: OK`.
  - `node <repo>/tools/review/sideways.cjs <url>`: `page: 0` and `cutCount: 0` at every width.
  - `node <repo>/tools/review/align.cjs full-stack agent-tooling data-analysis` must print all `ok`. It needs the dev server, because it uses `/lab/covers.html`.
  - `node <repo>/tools/review/gates.cjs` (dev server).
  - `node <repo>/tools/review/hover.cjs`: was failing (empty clip on `.hero-mascot`). Fix the harness or record why.
- **Review QA scripts** (`tools/review/final-review/`). Run each as `node <script> <base-url>` from a scratch folder.
  - `runtime.cjs` checks:
    1. console errors, failed requests, external hosts, canvas sizes, and the four undefined CSS variables;
    2. reload and deep links;
    3. Site Index keyboard (Enter on a chevron, Ctrl+Shift+K, searching "experience");
    4. Twilight attribute timing;
    5. print emulation, writing `print.pdf`;
    6. Ambience On→Off AudioContext state.
  - `pdfimg.mjs print.pdf` renders PDF pages to PNG, using this repo's `pdf-to-img`. Look at every page.
  - `slow.cjs` delays the mascot PNGs 2.5 s (the H2 bug); `normal.cjs` is the baseline. Compare `slow-hero.png` with `normal-hero.png`.
  - `watch.cjs` samples `data-watch` and `data-motion` per frame on load.
- **Look at your captures yourself:** desktop 1280/1920 and phone 375/400, in Full and Reduced, and in Downpour and Twilight.

## Waiting on Tristan: ask before acting

Raise these together, early. Don't block other work on them.

| ID | Decision | Options | Recommendation |
|---|---|---|---|
| D1 | **GPL credit in the footer.** `8239e46` moved it to Settings → Licenses. `README.md:29`, `NOTICE.md:41` and AGENTS.md's fork rule still say "footer". | (a) Restore a one-line footer credit linking the upstream repo and LICENSE. (b) Keep Licenses-only and update README, NOTICE and AGENTS.md. | (a): it matches every written rule and costs one line. |
| D2 | **Résumé source.** `pnpm check:public` fails because `C:\Studio\career\resumes\Morton_Tristan_Resume_2026_SWE.tex` has 29 uncommitted lines (`7913fa7+local`). | Tristan commits the career repo (not your repo; don't commit there). Then you run `pnpm resume:build` and commit `public/resume.pdf` + `public/resume-pages/*`. | — |
| D3 | **EmailJS abuse hardening** (M8). Dashboard only, on Tristan's account. | Restrict allowed origins to `tristanmorton.com` / `www`; enable reCAPTCHA (needs a token passed in `sendForm` options: code change after he enables it); set a quota alert. | Origins + alert now; CAPTCHA optional. |
| D4 | **Sync PR discovery policy** (M9). | An `ignored_prs` URL list in `projects.json` (validated) + a higher star floor, or add discovered PRs as hidden/pending. | Ignore list + floor 25. |
| D5 | **Footer scene plugin plumbing** (~300 lines unused by the only scene). | Delete it, or keep it and document it in AGENTS.md. | Delete; it is in git history. |
| D6 | **`projects.spotlight` pin** is unreachable. | Delete the field, fallback, validator rule and type; or make the pin win over the date rule. | Delete. |
| D7 | **Wind-gust idle** never plays (M13). | Remove `idle-wind.png`, its sheet entry and the gust code; or make a seated wind clip with PixelLab (AGENTS.md "Sprites"). | Remove now; re-add with a seated clip later. |
| D8 | **Security headers in `vercel.json`.** It is a repo file, but it affects hosting, and AGENTS.md says not to change hosting settings. | Add `headers`: `X-Frame-Options: DENY` (or a CSP `frame-ancestors 'none'` header), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, immutable cache for `/assets/(.*)`. | Add, with his OK. |
| D9 | **Vercel build of the final head:** Node `>=26`, pnpm 12 via npx, a bare `pnpm` in `prebuild`. | Tristan pushes or previews; the PR 3 preview at the final commit must build green. | Check at merge time. |
| D10 | **Getting this onto PR 3** at the end. | Fast-forward `feat/redesign` to this branch, or open a new PR from this branch. | Fast-forward (PR 3 keeps its history and preview); merge commit into `main` per PRELAUNCH. |

### Tristan's answers (2026-12-03)

- **D1 → (b), Licenses only.** The credit lives in Settings → Licenses now. Update `README.md`, `NOTICE.md` and AGENTS.md's fork rule (and any doc that says "footer") to say so. No footer credit.
- **D2 → done.** Career `59f78ff` committed and the site rebuilt in `c4bbd81` by Tristan. Was: as recommended. Tristan commits the résumé `.tex` in the career repo; then `pnpm resume:build` and commit the outputs here. Keep the pipeline as it is: the site's résumé is built from the career repo's committed `.tex`, and `check:public` flags a stale or uncommitted build.
- **D3 → as recommended.** Origins + quota alert (his dashboard); CAPTCHA optional.
- **D4 → as recommended.** `ignored_prs` list (validated) + star floor 25.
- **D5 → as recommended.** Delete the footer scene plugin plumbing.
- **D6 → (b), the pin wins.** If `projects.spotlight` names a Featured project it is the spotlight; null falls back to the newest Featured (JSON order on ties). Fix the type doc and validator to match.
- **D7 → (c), remove for now.** Delete `idle-wind.png`, its sheet entry and the gust code; a seated clip may come back after launch (like the audio, revisit post-deploy).
- **D8 → as recommended.** Add the headers to `vercel.json` (his OK given).
- **D9 → as recommended.** Check the PR 3 preview build at merge time.
- **D10 → fast-forward `feat/redesign`** to this branch at the end (re-check then that it is still right). Still needs his word in that turn.

## The work, in order

Tick items as you go. **Verify** says how to prove each fix. Add a regression test where marked **[test]**. Otherwise don't add test volume.

### Phase 1: High

- [x] **H1 Print.** `src/index.css:764-847`, `src/hooks/useReveal.ts`.
  - Make the print output complete and readable:
    - force revealed content visible (`[style*="opacity"]`, motion inline styles → `opacity:1; transform:none`, or flip a global "revealed" flag on `beforeprint`);
    - render the hero name as plain text (the lantern intro lettering prints as "T1 1 … n");
    - hide `.skip-link`, `.lh-progress`, `.annotations-*`, `.news-filters`, `.project-toolbar`, every canvas and fixed decoration;
    - expand closed `<details>` (`details:not([open])::details-content {content-visibility: visible}` or open them on `beforeprint` and restore on `afterprint`);
    - white backgrounds incl. `html` and `.section-header.arch-tablet` (and its `border-image`), plus `print-color-adjust`;
    - scope the URL rule to `a:not(.lh-plate)[href^="http"]::after`;
    - `AnimatedCounter` prints the real value.
  - Drop the dead print selectors `.filters`, `[data-hide-print]`, `.lh-fold`.
  - Verify: `runtime.cjs` check 5 shows `print invisible text blocks: 0`; render `print.pdf` with `pdfimg.mjs` and read every page (no blank pages, name intact, no "Skip to content"). Also check Chrome's "Background graphics" on.
- [x] **H2 Mascot stuck after a slow load.** `HeroMascot.tsx` (~193, 555-662), `IntroSplash.tsx:75-94`, `src/utils/heroMascotBridge.ts:38-41`.
  - When `registerMascot` runs after `releaseMascot()` already fired, the new handle must go straight to rest. Either re-read `isMascotHeld()` after registering and take the `rest()` path, or have `registerMascot` call `rest()` on a late handle when the hold is already released. The crystal platform must go too.
  - Verify: `slow.cjs` vs `normal.cjs` screenshots match (seated on the "T", no platform). `gates.cjs` still passes. The intro still plays normally on a fast load.
  - **[test]** in `mascot-travel.test.tsx` or a bridge unit test: register after release → rest.

### Phase 2: Medium

- [x] **M1 Undefined colour tokens:** `--lh-ink-dim`, `--lh-lilac-line`, `--lh-ink-faint`, `--lh-amber`.
  - Used in `command-palette.css` (132,150,197,208,299,305), `footer.css` (207,253), `services.css` (56,66,78), `projects.css` (257,269,276).
  - Replace with existing tokens (`--lh-muted`, `--lh-ink`, `--lh-peach`/`--project-accent`, a lilac `rgb(… / α)`), or add real tokens to LANTERN + `lantern.css` together.
  - Then make `lantern-layer.test.ts` fail on any `var(--lh-*)` that has no definition (compare names, not just the count) **[test]**.
  - Verify: `runtime.cjs` check 1 reports them defined (or absent), and the hover borders read lilac in captures.
- [x] **M2 + M3 Site Index keyboard.** `CommandPalette.tsx` (~296-349, 427-464).
  - Enter on the chevron toggles instead of navigating (stop propagation in its `onKeyDown`).
  - ArrowRight/ArrowLeft on the highlighted row expand/collapse.
  - A section matched by its own name shows all its children.
  - The chevron is hidden or disabled while searching.
  - `aria-label` drops the "Expand" verb (let `aria-expanded` speak) and moves to `ui.json`.
  - Collapsing moves the highlight to the parent (`setSelected(group.id)`, outside the updater).
  - `aria-describedby` is only set when `#palette-detail` exists.
  - Visible focus ring on the search field (`.lh-window-field:focus-within`).
  - Ctrl/Cmd+K requires `!shiftKey && !altKey && !repeat`; `/` ignores `altKey`, `repeat` and `isComposing`.
  - Keep every locked palette decision above.
  - Verify: `runtime.cjs` check 3 (palette stays open, `aria-expanded` flips; Ctrl+Shift+K doesn't open; "experience" lists the roles); `navigation-state.test.tsx` passes.
  - **[test]** a palette test for the keyboard tree (expand/collapse, Enter on the chevron, the section-name match).
- [x] **M4 Ambience Off leaves the AudioContext running.** `cityAmbience.ts:159-171`.
  - After the ramp-down, `ctx.suspend()` if still `!enabled`; `startAmbience` resumes it.
  - In the same file:
    - `resume()` whenever `state !== "running"` (iOS `interrupted`);
    - `cancelScheduledValues` + `setValueAtTime(param.value, now)` before every env ramp;
    - play the "switch" chime through a gain straight to `ctx.destination` (it is inaudible under the ramping master);
    - wrap `playUiChime` internals in try/catch so `useCopyFeedback` can't report a copy as failed.
  - Verify: `runtime.cjs` check 6 shows `suspended` 2 s after Off; On→Off→On rapid toggling yields one source; Reduced/Full and Downpour/Twilight while running sound right (listen if you can, else assert gains).
- [x] **M5 Forge crackle when turned On inside `#projects`.** `cityAmbience.ts:184-187`. Keep `forgeMix` in a module variable even without an engine and copy it in at engine creation. Also call `setForgeProximity(0)` on the Projects arch unmount (`SectionArch.tsx:535-543`).
- [x] **M6 Twilight dimming beaten by animations.**
  - `world-effects.css:18-33` vs `lantern.css:577-597` (`world-rain-depth`) and `index.css:411` (`world-flicker`).
  - Dim via a wrapper, a multiplied custom property or `filter: brightness()`, not `opacity` on an animated element.
  - Also decide whether Twilight should dim the footer's `.ln-rain` (seam: 0.75 at the footer vs ~0.22 above).
  - The `.world-atmosphere` `transition: background` can't interpolate gradients: cross-fade or drop it.
  - Verify: in Chrome, the computed opacity of `.world-rain` and `.bridge-glow` in Twilight is lower than in Downpour (`getAnimations()` / `getComputedStyle`); captures in both modes.
- [x] **M7 Contact validation.** `ContactForm.tsx`, `useContactForm.ts:101-166`.
  - Trim name, email and message; reject empty or too-short (after trim) with the inline error pattern (copy in `ui.json`).
  - Show a "wait a moment" message when EmailJS's `limitRate` rejects (inspect the status) instead of "Failed to send".
  - Rename the honeypot from `website` to something autofill-proof.
  - Fix the contact error ring: delete the upstream `.form-field::after` / `:focus-within::after` rules in `contact-form.css:32-62` so `lantern.css`'s peach edge wins.
  - **[test]** whitespace-only rejected, honeypot, timeout then late success. Use a ≥10-character message in tests.
- [x] **M8 EmailJS hardening:** declined 2026-12-04. Origin restriction and CAPTCHA are paid EmailJS features, so there is nothing to build or configure.
- [x] **M9 Sync.** `scripts/sync-live-data.js:221-289`.
  - Implement D4.
  - Fall back to `${repo}#${number}` when `cleanTitle` returns `""`.
  - `vars.GITHUB_USER` in `sync-live-data.yml:71` can never be set (GitHub reserves `GITHUB_`): rename it to `SYNC_GITHUB_USER` or drop it.
  - **[test]** in `sync-live-data.test.js`: an ignored PR isn't re-added, the star floor, a bracket-only title.
- [x] **M10 Backdrop click.** `src/components/ui/ModalShell.tsx:186,225`: close only when both the pointerdown and the click target are the scrim itself.
- [x] **M11 CV download.** `CvDocument.tsx:259-266`, `CvViewerModal.tsx:23`: add `download="Tristan-Morton-CV.pdf"`.
- [x] **M12 Colophon card.** `Footer.tsx:70-85, 142-187`, `footer.css:187-220`.
  - Give the card an `id`, put `aria-controls` on the sigil, handle Escape, and return focus to the sigil on dismiss. When it is opened by Konami, focus the card or announce it.
  - The Konami listener ignores inputs, textareas, selects, contenteditable and `e.repeat`.
  - Move the strings to `ui.json` (footer copy).
  - Make the sigil hit area at least 24×24 (a transparent `::before`, as `annotations.css:163-168` does) and wrap its hover in `@media (hover:hover)`.
  - Move `playUiChime("discover")` out of the state updater.
  - **Re-measure** the resting footer height against `.footer-placeholder` (`index.css:751-759`: 612 px phone, 525 px ≥768) now that the sigil exists, and fix the placeholder if needed.
- [x] **M13 Wind gust:** see D7.
- [x] **M14 Contact wall-down art painted with `down = 0`.** `SectionArch.tsx:363-377`: repaint the last section when `<footer>` appears (observe it). Verify with a cold-cache deep link to `/#contact` and the footer chunk delayed.
- [x] **M15 World repaint.** `World.tsx:241-312`:
  - debounce `paint()` (~150 ms) with a generation token so superseded paints stop;
  - keep `reducedMotion` in a ref and drop it from the effect dependencies;
  - size the far layer from an upper bound, or repaint when `--max` outgrows the 200 px slack;
  - make the `aboutEnd` fallback (`:198`) use the first present section after About.
- [x] **M16 `FOCUS_PROJECTS` drift.**
  - Add a validator rule (`validate-data.js` can read the source keys, see `readSourceKeys`) or a data-integrity test: every slug exists **[test]**.
  - Don't render `.service-seen-in` when no chips resolve.
  - `role="group"` on it.
  - Move "Projects:" / "Related projects" to `sections.json`.

### Phase 3: Low

- [x] **Focus:** focus after Licenses (opened from Settings) returns to the Settings trigger, not `<body>` (`useFocusTrap.ts`, `SettingsMenu.tsx:205-208`).
- [x] **Scroll restoration:** `clearHashOnReload` sets `history.scrollRestoration = "manual"` itself before `scrollTo(0,0)` (`SectionNavigationProvider.tsx:27-40`). **[test]** stub `performance.getEntriesByType` → `reload` / `navigate` / `back_forward`.
- [x] **Footer and intro scenes:**
  - Footer lantern scene: a stale size after an A→B→A resize (`lantern/index.ts:324-337`): bump the token before the early return.
  - Add the missing `dead` guard in `HeroMascot.tsx:267-271`.
  - Intro watchdog: try/catch around `draw()` with `onEnd` on error, or a max-duration timer (`lanternIntro.ts:676-691`).
- [x] **Idle and render loops:**
  - `queueIdleMount` can run two chains after a cancel and re-queue (`src/utils/idleMount.ts:48-59`): add a generation counter.
  - `AnnotationsLayer` `setPins` shallow-compare (`:107`).
- [x] **Stats:**
  - Mark "today" by date, not by position (`ContributionCalendar.tsx:247`, `calendarData.ts:155-166`).
  - Start the heatmap fetch on first in-view, not on idle mount, and abort it on unmount.
- [x] **Accessibility:**
  - `AnimatedCounter`: the real value for screen readers.
  - Toast: a persistent live region.
  - Licenses tabs: roving tabindex + arrows, or `aria-pressed` buttons.
  - `inert` the app root while a modal is open.
- [x] **Achievements (dormant):** `CertBadgeShowcase` returns `null` when there are no certifications.
- [x] **Hover guard:** `.service-card:hover .service-art` inside `@media (hover:hover) and (pointer:fine)`.
- [x] **Reduced-motion spinner:** the contact spinner in Reduced: keep it turning (override) or fix the comment (`lantern.css:2944-2952`).
- [x] **Offscreen pause:** `[data-offscreen]` pausing scroll-timeline animations (`.lh-rail-fill-scroll`, `.project-cover`). Test an End-key jump to `#experience`; exclude them from the pause if they stay offset.
- [x] **Upstream identity and leftovers:**
  - `src/utils/format.ts:4` names upstream's home town: use a neutral example.
  - Add `warangal|telangana|gupta` to `IDENTITY` in `scripts/check-public.js:60-61`.
  - `public/404.html`: Lantern palette and fonts.
  - `::selection` off upstream blue (`index.css:119`).
  - `theme-color` = `--lh-abyss`.
- [x] **Build and dependencies (judgement items; note what you decided):**
  - `.npmrc` keys → `pnpm-workspace.yaml` (`strictPeerDependencies`, `autoInstallPeers`), then delete `.npmrc` (only after a clean `pnpm install --frozen-lockfile`).
  - Renovate regex manager for the pnpm pin in `vercel.json`, or drop the pin.
  - `build.target` `esnext` → Vite's baseline.
  - Lossy WebP for `public/resume-pages/page-1.webp` (540 KB) in `build-resume.js:124`.
  - *Decided (2026-12-03):* `.npmrc` keys moved, `.npmrc` removed (frozen install passes); Renovate custom regex manager bumps the `vercel.json` pin grouped with `packageManager`; target `baseline-widely-available` (index chunk +0.5 KB). **Lossy WebP declined:** a text page suits lossless; q90 is 654 KB, q82 553 KB against 492 KB lossless, so the script keeps `lossless: true`.
- [x] **Hard-coded English → copy files:** ProjectCard "Outcome" (`ui.json` has `case_study.outcome`), ServiceCard, palette chevron, colophon.

### Phase 4: Dead code and dependencies (verify each with a repo-wide grep first; delete; re-run knip)

- [x] **`src/components/world/paintWorld.ts`:** keep only the types, `make`, `put`, `mod`, the banner block (`banner`, `BANNER_VARIANTS`, `paintBanner`) and `HALL_TILE`, moved into an honestly named module. Delete the rest (~1,170 lines; `stoneAt`, `oculus`, `lancet` and `ashlar` there are dead duplicates of `arch/kit.ts`). Then check `stone.ts` exports.
- [x] **Experience scenes:**
  - delete `src/pages/experience/scenes/sceneParts.ts`;
  - point `FormworkScene` / `FormworkQaScene` at `covers/kit/primitives.tsx` `Shell`;
  - delete `SceneFrame.tsx`.
- [x] **Whole files with no importers:** `src/components/ui/ProximityText.tsx`, `src/utils/math.ts`, `src/hooks/useStoredChoice.ts` (or make Watch and Motion use it, removing their duplicated storage code), `src/pages/services/animations/Hairlines.tsx`.
- [x] **Small dead exports:** `MICRO_LABEL`, `composeLit`, `DARK_OPEN`, `LANTERN_H`, `INSET_CSS`, `INSET_TABLET_CSS`, the `IRON_HANG` re-export in `SectionArch.tsx:580`, `flight` and `pulse` (`covers/kit/beats.ts`), `RAIN.near`, `bars()` and the `BAR_*` constants (`stats/tileFigures.ts:479-506`), the `EngagementScene` `fade` prop and `BOTTOM_FADE`, the `SkillChip` `dense` prop, and the `rotateInUp` alias (use `fadeInUp`).
- [x] **Export-only symbols:** drop `export` from the 33 listed by reviewer H (`lanternIntro.ts` constants, `kit.ts` `SKY`/`GL`/`IRON`/`FLAME`/…, `crowns.ts` `crown`, `sections.ts` `FIELD_PAD`/`pierW`, `crystalPlatform.ts` `PLATFORM_TOP`/`paintCrystalPlatform`, `stone.ts` `tintOf`, `beats.ts` `RAMP`, `StepStrip` `Step`, `demoRegistry` `ProjectDemoProps`, `levelOfAll`). Re-run `pnpm dlx knip` and keep `parseInline` out of `resume-tex.d.ts` if you un-export it.
- [x] **CSS with no producer:**
  - `projects.css:323-462` (`.terminal-*`, `.compare-*`) + its `#0e1417` colour exception;
  - `calendar.css` greens, `cal-pulse` and `#182024` + their exceptions (overridden by `lantern.css:2572-2623`);
  - `index.css` `.section-header-tail` / `-ledge` (~381-395, ~422-427);
  - `lantern.css` `.lh-cut-*` (276-289) and `.lh-measure` (437);
  - the `projects.css` 3-column grid and clamp rules overridden later (196-226, 78-88);
  - the footer and contact-form declarations `lantern.css` overrides;
  - the duplicate `[data-offscreen]` pause blocks (`lantern.css:3615-3619`, `3832-3836`);
  - repeated selectors (`index.css:377-379`, `lantern.css:520/526`, `970/1017`).
- [x] **Dependencies:** remove `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/inter`, `@fontsource/instrument-serif`, `@fontsource/yellowtail` (`pnpm remove …`; the lockfile changes) and the Inter `declare module` in `src/types/fontsource.d.ts`.
- [x] **Data and types:**
  - `personal.stats.tiles.stars` + its validator entry;
  - `ui.nav.home`, `nav.notes`, `nav.notes_label` (JSON, type, validator);
  - `Project.organization` (+ `machine-view.js:142,458` `aws-samples` branch);
  - judge `Project.status` / `Project.version` (sync writes `version`; keep it if the sync needs it);
  - `ui.cv.updated` missing from `UI_COPY`;
  - D6.
- [x] **Files:**
  - `scripts/lib/about-facts.d.ts` and `news-hash.d.ts` (no type-checked consumer);
  - `public/brand/avatar.png` and `public/badge-placeholder.svg` (unreferenced; check `tools/review/fixtures` before deleting the badge);
  - the `public/LICENSE.txt` allow-list in `check-public.js:62-66` if nothing links it.
- [x] **Duplication worth folding:**
  - the Escape-to-close block pasted 5× (`MobileMenu`, `CvViewerModal`, `ExperienceModal`, `ProjectModal`, `LicensesModal`) → `useEscapeClose` or `ModalShell`; not `NavMoreMenu`, which differs;
  - the modal title block (CV, Licenses);
  - `LAYER_ACCENT` ×5;
  - the double `usePauseOffscreen` on project cards;
  - one PRNG;
  - `perchOf` art memoised;
  - the chamfer `clip-path` and card `:is()` lists only if safe under `lantern-layer.test`.
- [x] **Stale comments:**
  - `chunkReload.ts` "GitHub Pages";
  - the "8 px" label comments (now 9) and `LABEL_SIZE` fallback `6px`;
  - Bricolage (`index.css:221`, `ProximityText`), Instrument Serif (`types/index.ts:444`), HeroLatest (`types/index.ts:348,353`, `constants/sections.ts:4`);
  - "walkway puddles" (`world-effects.css:1-2`), the `World.tsx:8-21` header, `kit.ts:157`;
  - the `lanternIntro.ts:20` "tested" claim;
  - the cover registry "checked both ways" comment (or add the reverse test **[test]**);
  - the Tailwind comment rule at `index.css:52` (state the real trigger);
  - the `ContributionCalendar` JSDoc placement.

**Phase 4 done (2026-12-03):** commits 802bf23, ce31a41, d5f877c, 7334c24, 6e23d28 (D6), 6abe6b3 (D5), 6bdc06c, c2e62ed, 8798b32, 263d0a8, then 2259c9d (D1) and 93e55b6 (D8). Judgements:
- Kept `Project.status` and `version`: sync-live-data reads both (active/beta projects get their version).
- Kept `scripts/lib/about-facts.d.ts` and `news-hash.d.ts`: About.tsx and NewsRow.tsx import those modules (removing news-hash.d.ts failed the type-check). knip still lists the five `.d.ts` files and `tectonic`: false positives (TS finds a `.d.ts` beside its `.js`; tectonic is the external résumé compiler).
- Kept `public/badge-placeholder.svg` (count-fixtures.js uses it) and `public/brand/avatar.png` (tools/brand/avatar.py writes it as the profile picture). Deleted `public/LICENSE.txt`: nothing links it since Licenses imports `LICENSE`.
- The cover registry's "checked both ways" comment is true (validate-data.js checks both directions); no change.
- index.css's comment rule was stale: Tailwind 4.3.5 and the Vite 8 build take apostrophes, backticks and braces in comments (probe build passed); the note now says so.
- Footer/contact-form overrides: measured at 1024 and 375 px (each declaration removed in turn, computed styles compared); dropped only what lantern.css sets again. Kept defaults that matter at other widths (`.footer-body` margin at 1920) and the sigil's padding/border (equal to preflight, not overridden).
- Skipped the optional chamfer `clip-path` / card `:is()` folding: not worth the lantern-layer.test risk this late.

### Phase 5: Tests worth adding (beyond the [test] marks)

- [x] `getSpotlightSlug`: tie, newer, none Featured.
- [x] Watch mode persistence and attribute.
- [x] Stats fetch error/timeout/empty states.
- [x] Fix the vacuous tests: `glossary-data.test.ts` and the discussions/badges checks in `data-integrity.test.ts` should run against fixtures, not today's empty data. `stats-section.test.tsx:80-87` shouldn't depend on a live merged PR. `reveal.test.tsx:126` should use fake timers.

### Phase 6: Finish

**Progress (2026-12-04, session stopped at the usage limit):** Phase 5 done in f44151e (spotlight tests went in with D6, 6e23d28). `check full` passed on every commit; `pnpm check:public` passes; `sideways.cjs` clean at 320 to 1280; `gates.cjs` passes (its `reduced.still` flag varies by run and isn't a requirement: OS reduced only skips the intro, D-24, and the seated loop plays because the site never reads the OS motion setting); `align.cjs full-stack agent-tooling data-analysis` all within 0.5 px. **Left:** `hover.cjs` still fails on its own empty clip rect after `#about` then scrollTo(0) (harness, not the site; fix the clip or wait for the mascot box); `probes.cjs` on a production preview; `runtime.cjs` plus the PDF read; the captures; the design record and PRELAUNCH updates.


- [x] `pwsh -NoProfile -File scripts/check.ps1 -Tier full` passes. (2026-12-04, `main` plus the docs commit: formatting, lint, types, data validation, 32 files and 205 tests, audit, build: `check (full): OK`.)
- [x] `pnpm check:public` passes: "Ready for public: no placeholder, example link, upstream identity, reference cover or noindex left." (Career `59f78ff` is the résumé source; other résumé variants are dirty in the career repo, which the gate does not read.)
- [x] `probes.cjs` OK on the production preview (name 0, Reduced loops 0, off-screen loops 0, long tasks 0); `sideways.cjs` page 0 and cut 0 at 320, 375, 400, 768, 1024, 1280; `align.cjs full-stack agent-tooling data-analysis` all within 0.5 px; `gates.cjs` clean. `hover.cjs` fixed: it measured the mascot before the deep link's own scroll to `#about` (about two seconds after load) had landed, so its scrollTo(0) was undone; it now waits for that scroll and for a real box. Result: Full 6 changed frames, Reduced 1 and no difference from rest, as its README says.
- [x] `runtime.cjs`: no console errors or failed requests; the only outside host is the contributions API; `--lh-ink-dim` and `--lh-lilac-line` are no longer used anywhere; palette keyboard (Enter on a chevron toggles, Ctrl+Shift+K does not open, "experience" lists the roles); reload returns to `/`; 0 invisible print blocks; AudioContext `suspended` 2 s after Off. The printed PDF (11 pages) was read page by page: name intact, no skip link, white backgrounds, windows expanded, Contact left out by design.
- [x] Captures looked at: 1280, 1920, 375, 400 × Full and Reduced × Downpour and Twilight (hero, About, footer); the Site Index; the CV viewer; the colophon card. Not captured: a project window (the headless click only scrolled to the card).
- [x] Knip re-run (2026-12-04, `knip@5`; knip 6 crashed allocating its parser buffer on this memory-starved machine): no unused dependencies. Two files nothing referenced, `src/hooks/usePointerParallax.ts` and `src/components/ui/TechTag.tsx`, were deleted. The rest of its list is false positives or kept on purpose: the 404 entry and the cover lab (entry points knip can't see without a config), upstream's reference covers (`check:public` allows them, nothing imports them), the `.d.ts` files beside their `.js`, and exports used only by tests, the lab or the copy shell.
- [x] `docs/redesign/README.md` (design record) and `PRELAUNCH-REVIEW.md` updated; `REPLACE-BEFORE-PUBLIC.md` brought current.
- [x] Every server started was stopped (dev 3217, preview 3257).
- [x] Handed to Tristan: the commit list, the open D-items (none) and the merge path (done: PR 3).

## Acceptance criteria

1. Every High and Medium item is fixed and verified, or declined with a written reason Tristan has seen.
2. Every Low and dead-code item is done or listed as declined, with a reason, in the review report.
3. No locked decision above was changed.
4. All gates in Phase 6 pass, with the real output reported.
5. No push, merge, deploy or settings change happened without Tristan's word.

## Cleanup inventory (for Tristan; don't delete anything yourself)

As of 2026-12-03 `git worktree list` shows the main checkout plus five Orca worktrees under `C:\Users\trist\orca\workspaces\portfolio-site\`:

| Worktree | Branch | Status |
|---|---|---|
| `antigravity-design` | `feat/antigravity-design` @ `b22ad64` | Superseded by this branch (same commit). Its `docs/` match the main checkout's; its harness updates were copied into `tools/review/`. |
| `Final-Code-Review` | detached @ `b22ad64` | The review worktree, detached so this branch could move here. |
| `gemini-spec` | `feat/gemini-spec` @ `a983735` | Earlier experiment. |
| `pixel-redesign` | `feat/pixel-redesign` @ `301c38a` | Earlier experiment. |
| `unified-direction` | `feat/unified-direction` @ `1293544` | Earlier experiment. |

Other local branches:
- `chore/github-rename`, `feat/portfolio-direction-trial`, `feat/portfolio-rebuild`, `feat/rebuild`, `trist/affectionate-darwin-8bb05a`, `trist/sagar-portfolio-rebuild-5048b9`.
- Never push or delete `local/full-history` or `fix/reveal-fast-scroll` (AGENTS.md).
- `feat/showcase-rebuild` stays frozen.

Removing worktrees and branches is Tristan's call. Step 0 at the top covers the first two; give him commands for the rest only if he asks.
