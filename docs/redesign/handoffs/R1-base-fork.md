# Handoff R1: the base fork

**Branch:** `feat/redesign`, in `C:\Studio\code\web\portfolio-site` itself (no worktree). Small plain commits, no AI attribution, nothing pushed.
**Upstream:** Sagar Gupta's `portfolio-react`, commit `83b9cab` (v4.25.0), GPL-3.0. Local clone: `C:\Studio\_inbox\sagar-site-analysis\source`.
**Evidence for how it behaves:** `C:\Studio\_inbox\sagar-site-analysis\report.md` and `technical-catalog.md`.

## Goal

`feat/redesign` becomes a working, faithful fork of upstream: every section, animation, cover scene, footer engine and interaction behaves as upstream does. Every piece of Sagar's identity and every connection to his accounts is gone, and all content is obvious placeholder text. Nothing from the old Next.js site remains.

This is the base that the style directions get built on, so fidelity matters more than tidiness. **Don't restyle, refactor or "improve" anything.** Change only what identity, integrations and the base path require.

## Steps

### 1. Clear the old site

`git rm` everything tracked **except** these, which stay:

- `docs/redesign/` (the designer's folder: leave it alone apart from `docs/redesign/review/r1/`, which you create)
- `.worktreeinclude`, `orca.yaml`, `scripts/check.ps1`, `.claude/settings.json`

Untracked files stay untouched: `AGENTS.md`, `CLAUDE.md`, `docs/PRD.md`, `docs/fable-portfolio-master-prompt.md` (never stage the last two), `.claude/launch.json`. Delete the old build folders `out/`, `.next/` and `node_modules/` from disk (they're ignored by git). Commit.

### 2. Import upstream verbatim

- Copy the upstream tree into the repo root without `.git/` and `node_modules/`. Don't read or copy any `.env*` file: write a fresh `.env.example` later if one is needed.
- Commit with no changes, message: `Import portfolio-react 83b9cab by Sagar Gupta (GPL-3.0) verbatim`.
- This commit is the provenance record. Every later change shows as a diff against it.

### 3. Baseline

- Run `pnpm install`, then `pnpm check` and `pnpm build`.
- Note any failures before changing anything. Some may be network-dependent, such as the résumé fetch.
- Fix only what blocks a build on this machine, and record what you changed.

### 4. Cut every upstream connection

Nothing may call his services or accounts.

- **Contact:** take EmailJS out. The form stays and validates, but submitting shows the existing success flow locally. Mark it `// TODO(R-contact): real transport` and send nothing.
- **Live data:** remove the Credly, GitHub and LeetCode fetches (`scripts/sync-*.js`, `scripts/lib/github.js`, runtime fetches in `pages/stats/*` and `achievement/*`). The components render from static placeholder data instead.
- **Résumé:** the `prepare-resume` fetch goes. Use a one-page placeholder PDF that you generate, saying "Placeholder résumé". Its structured JSON is placeholder too.
- **Workflows and bots:** delete `.github/workflows/*` and `renovate.json`.
- **Analytics and meta:** remove any analytics or third-party script. Drop third-party origins from the CSP that only those services needed. Strip his canonical URL, Open Graph, Twitter and JSON-LD values.
- **After this step:** a page load makes no request to any host but localhost. Verify that with the browser's network log and paste the result in your report.

### 5. Remove his identity

- **Data:** in `data/*.json`, replace every value with placeholder text in square brackets, such as `[Project name]`, `[One-line summary of what it does]`, `[Role]` or `[2025 – Present]`.
   - Keep the record counts and every field upstream renders, so layouts are exercised exactly as upstream draws them.
   - Numbers become plausible placeholders. Dates stay valid dates, so sorting and expiry logic still run.
   - URLs become `https://example.com/...`.
   - Fields the validators require stay valid: fix `scripts/validate-data.js` and the data tests only where they assert his specific values.
- **His likeness and mark:**
   - Delete `src/assets/brand/sagar-bust.webp`, `mascot-frames.webp`, the `src/assets/footer/cast/sagar/` sprites and `src/assets/logos/*`.
   - Wherever the footer draws the owner, draw nothing: the scenes keep working with the companions only, and the engine logic stays intact.
   - Logos become a neutral placeholder mark: a plain rounded square with `[Logo]`.
- **The Maker mark** (`maker.json`, `MakerMark.tsx`): replace the drawing with a neutral placeholder mark, a circle with the letters `TM` in the same colours.
   - Keep the component API and the blink/wink animation hooks, so the motion system stays wired.
   - Regenerate the favicons with `pnpm brand:icons`, and replace `og-image.jpg` with a plain placeholder.
- **Text in the code:** search all of `src/`, `index.html`, `public/` and `scripts/` for his name, handles, email, domain, employer and school names, and replace each one.
   - The cover scenes contain labels about his projects. Keep the scenes as they are for now: they are the style reference. List every such cover in the replace list below.
- **Docs:** delete `CHANGELOG.md`, `CONTRIBUTING.md` and `SECURITY.md`. Rewrite `README.md` (see step 6).
- **Package and paths:**
   - `package.json`: name `portfolio-site`, version `0.1.0`.
   - Vite `base` becomes `/`. Fix the section paths in `public/404.html` to match.

### 6. GPL compliance

- Keep `LICENSE` unchanged.
- Add `NOTICE.md`, saying this is a modified version of portfolio-react by Sagar Gupta (link to his repo), from commit `83b9cab`, licensed GPL-3.0, modified by Tristan Morton from 2026-11-21. It also lists what was removed: identity, integrations and content.
- `README.md` is short: what this is, the credit, how to run, and the license.
- The site footer gets one small credit line: `Based on portfolio-react by Sagar Gupta · GPL-3.0`, linking his repo and our `LICENSE`. Put it where the footer already shows small print.

### 7. Harness

- `scripts/check.ps1`: keep the same tiers and output format.
   - `fast` = `pnpm type-check` + `pnpm lint`.
   - `quick` = fast + `pnpm test` + `pnpm validate:data`.
   - `full` = quick + `pnpm build`.
   - Drop `format:check` from the gate unless it passes cleanly after your edits.
- `orca.yaml` setup: `pnpm install --frozen-lockfile`.
- `.claude/launch.json` (untracked, edit in place). Replace both entries:
   - `dev`: `pnpm dev --port 3217 --strictPort`, port 3217;
   - `static`: `npx serve build -l 4321 --no-port-switching`, port 4321.

### 8. The replace list

Create `docs/redesign/REPLACE-BEFORE-PUBLIC.md`. It's a table of everything still upstream-derived or placeholder that must change before the site goes public: each cover scene about his projects, the placeholder mark, every placeholder data file, the contact transport, the résumé, the og-image, and footer companions if you find upstream-specific ones.

## Verify (all of this goes in your report)

1. `scripts/check.ps1 -Tier full` passes. Paste the real tail of the output.
2. A leak check: case-insensitive search of the working tree (excluding `node_modules`, `build`, `.git`, `LICENSE`, `NOTICE.md`, `README.md` and the footer credit) for `sagar`, `gupta`, `sagargupta`, `Sagargupta16`, `ikarus`, `nitw`, `davv` and his email domain. The result must be zero hits. Paste the command and its output.
3. Network: load `/` in dev, scroll through every section, and open a project modal, the command palette and the CV viewer. List every request host. Only localhost is allowed.
4. **Fidelity:** compare against upstream running from its own clone. Start it on a different port with base `/portfolio-react/`, and leave its files untouched.
   - Capture both at 1440×900 and 390×844: hero, projects, one project modal, focus areas, stats, the footer street scene.
   - Save them as `docs/redesign/review/r1/<section>-<width>-{upstream,fork}.png`.
   - Apart from text and the removed art, they should look and move the same.
5. No console errors or hydration warnings in dev and in the built site.

## Don't

- Don't change styling, animation constants, layout or the cover kit (`src/pages/projects/covers/**` utilities, `sceneClock`, `usePauseOffscreen`).
- Don't touch `feat/showcase-rebuild`, push anything, or edit files under `docs/redesign/` other than `review/r1/` and `REPLACE-BEFORE-PUBLIC.md`.
- Don't add real information about Tristan. That comes after the design is settled.

## Report back

Report the commits (range), the baseline failures and their fixes, the four verification results with real output, every deviation from this handoff and why, and anything about upstream that surprised you.
