# Before launch: design assessment and code review

> **Outcome (2026-12-04): pull request 3 merged and the site is live on `tristanmorton.com`.** Stage A (the design assessment and Round A) ran in part: its picks went in (`5b41065`). Stage B (the two independent code reviewers) was **skipped on Tristan's call**, in favour of the code review he ran himself and the multi-agent review of 2026-12-03 ([review/FINAL-CODE-REVIEW-2026-12-03.md](review/FINAL-CODE-REVIEW-2026-12-03.md), fixed in [tasks/final-polish.md](tasks/final-polish.md)). The rest of this file is the plan as written on 2026-11-29 and is not a to-do list. What ran after the merge is under "Launch" in [README.md](README.md).

Rewritten 2026-11-29 to Tristan's direction (a whole-codebase review instead of commit batches; a design-only assessment). Pull request: https://github.com/trism-prism/portfolio-site/pull/3 (merged).

## Order

1. Design assessment (Gemini 4 Neon), then the changes Tristan picks.
2. Code review: two tools, then two independent reviewers, then one session that checks their findings.
3. Fixes, the final checks, the merge.

Design goes first because its changes add code. The code review may start earlier, since it only reads; fix nothing until both are in.

## Why the pull request says 77,000 lines

It compares against `main`, which is still the old Next.js site, so the whole new site counts as new. Counted at `ba7d11a`:

| Added lines | What they are                                                       |
| ----------- | ------------------------------------------------------------------- |
| 19,981      | The original author's reference covers: kept by choice, never built |
| 38,633      | `src/` (38,248 lines in it today)                                   |
| 5,608       | Build scripts and configuration                                     |
| 4,722       | Lockfiles                                                           |
| 4,363       | Tests                                                               |
| 3,858       | Content data, notices, public files                                 |

Of the 38,248 lines in `src/` today, about 19,900 are inherited unchanged from the original and 18,300 were written since: 5,400 are the 16 animated cover scenes, 4,200 the intro, hero, mascot and footer art, 3,300 stylesheets and 5,400 everything else (line ownership by `git blame`, so approximate).

**Likely dormant, to decide on:** inherited features the site does not show today (Achievements, News, the build-notes pins, coding-platform cards, project demos, community discussions, impact tiles). They are reachable only with content that is empty now.

## Design assessment: Gemini 4 Neon, extra high

Attach the files listed under [What to capture](#what-to-capture) and the preview link from the pull request.

### System instruction

```
You are a senior designer giving a critical design review. You judge one thing: whether this is a
well-designed website. You are not told what it is for, and you do not assess its content: not the
wording, the facts, what is included or what might be missing.

Look at visual hierarchy, layout, alignment and spacing, typography, colour and contrast,
consistency between components and between sections, the art direction and whether each element
belongs to it, motion, interaction states, and how the design holds up on a phone.

Rules for your judgement:
- Do not flatter. No compliment as an opener or to cushion a criticism. Do not praise effort or
  ambition. Average work is average: say so.
- Praise only something specific that is better than you would expect, and say what makes it so.
  If nothing in an area is, write nothing positive about it.
- Do not balance for its own sake. Report as many or as few problems and strengths as there are.
- Be direct. "This does not fit" is better than "you might consider".
- Say only what you can see in the material. If you cannot judge something from it, say that.
  Never invent a screen, a behaviour or a flaw.
- If I disagree with you, change your view only if I give a reason or new evidence. Otherwise keep
  it and say why.
```

### First message

```
Attached is a website as it is now: [list each file with its name, the screen and the width].
Preview: [link]

Review its design. In this order:
1. Verdict: in three sentences, is it well designed, and what most holds it back?
2. What does not fit: elements, styles or motion that feel unlike the rest of the site, each with
   where you see it and why it clashes.
3. Inconsistencies: the same thing done two ways (spacing, type, buttons, cards, states, motion).
4. What could be better: by severity (high, medium, low), each with the file and place, what is
   wrong, why, and a concrete change.
5. What it does well, only where you can say exactly why.
```

Afterwards, a Claude session checks each point against the site and against decisions already made (`STYLE-SPEC.md`). A point that reopens a decision is marked, not dropped. Tristan picks.

## Code review

### Step 1: the tools (no model)

They find unused files, exports and dependencies, and copied blocks, more reliably than any model. Run in a clone; the reference covers will show as unused, which is expected.

```powershell
git clone --branch feat/redesign https://github.com/trism-prism/portfolio-site.git C:\Studio\_inbox\review-claude
```

```powershell
git clone --branch feat/redesign https://github.com/trism-prism/portfolio-site.git C:\Studio\_inbox\review-codex
```

```powershell
pnpm --dir C:\Studio\_inbox\review-claude install --frozen-lockfile
```

```powershell
pnpm --dir C:\Studio\_inbox\review-claude dlx knip
```

```powershell
pnpm --dir C:\Studio\_inbox\review-claude dlx jscpd src scripts
```

### Step 2: two independent reviewers

A fresh clone has no `docs/`, no `AGENTS.md` and only first lines of commit messages, so both are blind. Separate clones keep them from seeing each other's report.

| Reviewer | Harness     | Model                                                  | Why                                                                                    |
| -------- | ----------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| A        | Claude Code | Claude Opus 5.5 at high effort or above (or Fable 5.2) | Follows references across a codebase with its search tools                             |
| B        | Codex CLI   | `gpt-6.2-sol` (this machine's setting) at high effort  | A different model family: Claude wrote much of this code and may share its blind spots |

Not Antigravity or Gemini for code: Gemini's turn is the design.

Start each in its clone (`C:\Studio\_inbox\review-claude`, then `...\review-codex`):

```powershell
claude --model claude-opus-5-5
```

```powershell
codex -c 'model_reasoning_effort="high"'
```

**Prompt for both** (paste the knip and jscpd output under it):

```
Review this repository's architecture and code as they stand on this branch. It is a personal
portfolio site built with Vite, React and TypeScript. You have no other context; don't ask for any.

The goal is to find what can be removed or simplified: dead and unreachable code, styles, types,
data fields, configuration and dependencies; logic duplicated across files; abstractions, options
and indirection nothing needs; files that should be merged or split; structural problems. Report
bugs you meet, but don't hunt for them.

Ignore src/pages/projects/covers/ except kit/, scenes/, coverRegistry.ts and ProjectCover.tsx:
the rest is a reference set, kept on purpose and never built.

Keep two lists apart: (a) nothing can reach it; (b) it runs only once content that is empty today
exists, for example a section with no items.

Prove each finding: search for every use before calling something dead, and say what you searched.
Tool output below is a lead, not a finding: check it. For each finding give the files and lines,
what to do, roughly how many lines go, the risk (low, medium, high) and how to verify the change.

Work area by area (components, hooks and utils; pages; data, types and constants; scripts, tests
and build) and add to REVIEW.md in the repository root as you go. End with the ten changes worth
most. Change no other file. No praise.
```

### Step 3: check the findings

One fresh Claude Code session in the real repository reads both `REVIEW.md` files, **reproduces each finding**, merges duplicates, and gives Tristan one list: remove, simplify, decline (with the reason) or ask. Nothing changes on a report alone.

### Step 4: fix

Small themed commits, each passing `scripts/check.ps1 -Tier full`. Not to be undone: the reference covers stay unchanged; the weekly sync stays close to upstream's; locked design decisions; the GPL credit. Then one `/code-review` of the fix commits.

Anything that needs a closer look gets its own session, case by case.

## Done means

- The design points Tristan picked are built, and the code findings are fixed or declined with a reason.
- The full check and `pnpm check:public` pass; the pull request's checks are green.
- The preview has been looked at on desktop and phone, in Full and Reduced motion.
- Formwork's condition still holds for anything new about it.
- Tristan says merge.

## At the merge

- Merging deploys to `tristanmorton.com`. Use a merge commit, not squash, to keep the history.
- `main` is protected by the "Protect Main CI" ruleset: a pull request, the `ci` check, no force-push or deletion, no bypass.
- After: send one test message through the contact form, check the domain, and confirm the weekly sync can open its pull request.

---

# Runbook for the session that runs this

For a new Claude session (possibly on another account) working with Tristan on this machine. Everything it needs is in files; assume no memory of earlier sessions.

## Opening message (Tristan pastes this)

```
Work in C:\Studio\code\web\portfolio-site on feat/redesign. Read AGENTS.md, then
docs/redesign/PRELAUNCH-REVIEW.md in full, including its runbook. Run that review with me,
one stage at a time. Tell me what you need from me at each step, and keep its checklist ticked.
```

## Read first, and rules

- Read: `AGENTS.md`; this file; `docs/redesign/REPLACE-BEFORE-PUBLIC.md` ("Waiting on Tristan"); `docs/redesign/HISTORY-PLAN.md`. Only for checking design points: `docs/redesign/STYLE-SPEC.md`.
- `docs/` and `tools/` were git-ignored when this was written; since 2026-12-04 they are tracked. (`tools/facet/.env`, the PixelLab token, and `docs/redesign/references/` stay ignored.)
- Never push `local/full-history` or `fix/reveal-fast-scroll`; never `--all` or `--mirror`. Never merge pull request 3, deploy, or change Vercel or GitHub settings without Tristan's word.
- Commit only when he asks, on `feat/redesign`, with no AI attribution. `main` is protected.
- State when written: branch and pull request 3 at `ba7d11a`, checks passing, `tristanmorton.com` still showing the old site. Confirm with `git log -1` and `gh pr view 3` before starting.

## Folders

| Folder                                     | Use                                                  |
| ------------------------------------------ | ---------------------------------------------------- |
| `C:\Studio\code\web\portfolio-site`        | The real repository: the coordinating session, fixes |
| `C:\Studio\_inbox\design-review\captures\` | Everything attached to Gemini                        |
| `C:\Studio\_inbox\design-review\gemini.md` | Gemini's reply, pasted in as it comes                |
| `C:\Studio\_inbox\review-claude\`          | Claude CLI's own clone; it writes `REVIEW.md` there  |
| `C:\Studio\_inbox\review-codex\`           | Codex CLI's own clone; it writes `REVIEW.md` there   |
| `C:\Studio\_inbox\review-tools.txt`        | knip and jscpd output                                |

## What to capture

**Setup.** Start the dev server from `.claude/launch.json` (name `dev`, port 3217) with the Browser pane's preview tool, not a shell. Run the scripts from a scratch folder outside the repository, giving their full path; they use Playwright from `C:/Studio/code/web/kiln/node_modules` (if that is missing, stop and say so). `ffmpeg` is installed. Each script's first lines give its arguments. Save into the captures folder.

| #   | Shows                                                                                                  | How                                                                                                                           | Keep                                                      |
| --- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Hero, settled                                                                                          | `tools/review/hero.cjs <out>`                                                                                                 | 1280, 400, 1920                                           |
| 2   | Each section: `about`, `experience`, `education`, `skills`, `projects`, `services`, `stats`, `contact` | `tools/review/section.cjs <out> <id> <id>`                                                                                    | the 1280 and 400 screens; 1920 for `about` and `projects` |
| 3   | The footer, and the whole page                                                                         | a short Playwright script: wait out the intro, scroll down with the mouse wheel, screenshot the bottom; then `fullPage: true` | 1280 and 400                                              |
| 4   | Details windows: experience, a project                                                                 | `modal.cjs <out> exp 0 experience`, `modal.cjs <out> proj 0 projects`                                                         | 1280 and 400                                              |
| 5   | The More menu, phone menu, search                                                                      | `chrome.cjs <out> chrome`                                                                                                     | all                                                       |
| 6   | Resume viewer                                                                                          | Playwright: click "Read resume", screenshot                                                                                   | 1280 and 400                                              |
| 7   | Hover and focus states                                                                                 | `tools/review/hover.cjs` (read its arguments), plus a focused nav item by keyboard                                            | 1280                                                      |
| 8   | Reduced motion                                                                                         | set `localStorage` `portfolio-motion-preference` to `reduced` before loading; hero, projects, footer                          | 1280 and 400                                              |
| 9   | Intro clip                                                                                             | `video.cjs <out> intro 1280 800 1`                                                                                            | mp4 (convert the webm with ffmpeg)                        |
| 10  | Slow scroll of the whole page, with the mascot travelling and the footer                               | Playwright `recordVideo`, wheel in small steps                                                                                | one mp4 at 1280, one at 400                               |
| 11  | Two covers                                                                                             | `clip.cjs <out> kiln` and `clip.cjs <out> 2d-visibility-engine`                                                               | mp4                                                       |

**Then:** look at every file (no blank, half-loaded or mid-intro shot; no broken image); name them `NN-what-width.ext` in the table's order; write `captures/INDEX.md` with one line per file (name, screen, width, state). That list goes into the `[list each file...]` slot of Gemini's first message. If the upload limit is reached, send in this order: 1 to 5, 10, 9, then the rest, across several messages, saying more is coming and asking it to wait.

## Who does what

**Stage A, design**

- [x] Session: capture the pack, check it, write `INDEX.md`. (2026-11-29: 51 files, 27 MB, at `ba7d11a`; full page stitched from screens because Playwright's `fullPage` left reveals unfired; capture scripts in `_inbox\design-review\scripts\`.)
- [ ] Tristan: in Gemini 4 Neon with thinking at the highest level, paste the system instruction into the system field, attach the files, send the first message with the index and preview link. (2026-11-29: the first session ran out of usage before reviewing the 12- and 13-series it asked for. It is redone as one fresh session on the GCP API credit: `_inbox\design-review\fresh\` holds `system-instruction.txt`, one merged `message.txt` listing all 122 files, and upload folders `all\`, `set-1\` to `set-3\` (hard links to `captures\`). Built by `scripts\build-fresh.py`. Restaged the same day for Gemini's limits (max 10 videos per session, 5-10 images per turn): `fresh\turns\turn-01..16\` plus `turn-NN.txt`, 111 images and 8 videos; the other 14 videos became labelled frame sheets (`*-frames.png`, `scripts\loops.py`) or were already covered by the 33 ms strips. Built by `scripts\build-turns.py`; the last turn carries `message-staged.txt`. Video uploads then failed with "internal error" while images went through, so the last 8 videos also became frame sheets (`scripts\novideo.py`); the final turn is `fresh\no-video-final\` (8 sheets) with `final-message.txt`, 119 images and no video.)
- [x] Tristan: save the reply to `design-review\gemini.md`. Push back where you disagree; save that too. (Saved 2026-11-29 with its thinking in `gemini-model-thoughts.md`; no pushback round.)
- [x] Session: check each point on the site and against `STYLE-SPEC.md`; mark points that are wrong, already decided, or new. Show Tristan a short list with screenshots. (2026-11-29: `_inbox\design-review\triage.md`: 7 bugs, 12 new points, 13 that reopen decisions, 5 wrong or capture artefacts; each with its capture file and, for decisions, the D-number or round.)
- [x] Tristan: pick. (2026-11-29, from `_inbox\design-review\triage.md`: **build** A1–A7, B1–B6, E1–E3; **direction board** D1–D7 (prism buttons, edge logos, perched sprites, footer email, intro, palette frame, stats numerals), options shown before/after, built only after his pick. Both reviews agreeing on the direction points counts as the new evidence the spec asks for before reopening a decision.)
- [ ] Session: build the picks as rounds, capture them, get his verdict. Round A: the fixes. Board D: the direction options. (2026-11-29: Round A built, uncommitted, `check -Tier quick` OK; A1 withdrawn after measuring (the exit runs); B2 moved to board D; details and files in `_inbox\design-review\triage.md` "Round A as built", captures in `_inbox\design-review\roundA\`. Waiting: Tristan's verdict on Round A, then board D.) Board published 2026-11-30: https://claude.ai/artifact/PdAUcqQH3cMwVcnwRbaJkN (private; source `tools/review/boards/prelaunch/`, images from `_inbox\design-review\scripts\board-prep.py`). Verdicts are `db` docs in `reviews/<id>` (a2…e3, d1…d7, b2; `round: 1`); read them with ArtifactData `list` on `reviews`. Board D picks are the option letter in each note. Verdicts read 2026-11-30: round A approved (E1 declined and reverted); B2 C, D2 C, D6 B, D7 B built; D3 to D5 kept; committed `5b41065` (one commit: the changes share files), `check -Tier full` OK, not pushed. Open: D1 (prism plate redrawn in the pixel-art style; only See projects carries it) and a D6 follow-up on the search window. Details in `_inbox\design-review\triage.md` "Verdicts". Pushed `5b41065` on Tristan's word (2026-11-30).
- **Paused for an experiment (Tristan, 2026-11-30):** the stage A handoff and stage B wait. A separate Opus 5.5 (high effort) session redesigns the whole site in the pixel-art language, end to end, on `feat/pixel-redesign` (cut from `5b41065`) in the Orca worktree `C:\Users\trist\orca\workspaces\portfolio-site\pixel-redesign`. Its brief and finish line: `docs/redesign/tasks/pixel-redesign.md`; it reports in `docs/redesign/tasks/pixel-redesign-report.md` (in that worktree) with captures in `C:\Studio\_inbox\pixel-redesign\captures\`. When it's back: compare with `feat/redesign`, then merge it, take parts, or drop it; D1 and the D6 follow-up are decided by that comparison.
- **Pixel experiment back (2026-11-30):** 7 commits, `check -Tier full` OK, content unchanged (verified). Tristan liked the cover restyle (not its faster timing) and disliked: rasterised logos, restyled lighting, the dotted scrim, choppy loading/scrolling, the bulky search selector. Kept as a reference branch, not merged.
- **Second experiment started (2026-11-30):** Opus 5.5 at medium effort on `feat/unified-direction` (from `5b41065`), worktree `C:\Users\trist\orca\workspaces\portfolio-site\unified-direction`, brief `docs/redesign/tasks/unified-direction.md` (Gemini's unification direction filtered by Tristan's notes: pixel covers at the original timing, logos and lighting intact, "Search" in the nav, a new search window, smoothness fixed, quiet lanterns through the page, his earlier picks kept). Report: `docs/redesign/tasks/unified-direction-report.md` in that worktree; captures `C:\Studio\_inbox\unified-direction\captures\`. Mid-run update from Tristan: the prism follows Gemini (solid fills, a 1 px glint only), covers stay vector.
- **Second experiment back (2026-11-30):** 11 commits to `1293544`. Verified here: content diff is only `palette_key` "Ctrl K" → "Search"; `sceneClock.ts` untouched; nothing from `feat/pixel-redesign`; `check -Tier full` failed once on one unit test under memory pressure (about 1.4 GB free), then the test suite passed twice (175/175); build OK. Its smoothness numbers are weak by its own account (low memory): rerun its perf script on a quiet machine. Open questions in its report: cream on hold-to-copy, lanterns on phones, search at the top on touch.
- [ ] Session: full check; commit and push when he says; confirm the preview and the pull request checks.
- [ ] Session: hand over to stage B. Update "State when written" (branch tip, checks, what stage A changed), list the stage A commits for the reviewers' `git pull`, note anything stage B must know (design points declined or deferred, new files the reviewers should not flag), and update the cleanup command. A new session, CLI or desktop, starts from the opening message above and this file alone.

**Stage B, code** (from the branch tip after stage A)

- [x] Session: run the two `git clone` commands, `pnpm install` in both, then knip and jscpd (ask before the download) into `review-tools.txt`. (Done early, 2026-11-29, at `ba7d11a`, on Tristan's word while Gemini's limit reset: both clones clean and blind (no `docs/`, no `AGENTS.md`); knip: 5 unused files, 26 unused exports, 2 unused types; jscpd: 82 clones, 883 lines (1.3%), 46 of them touching `covers/`. **Stale once stage A commits:** `git -C <clone> pull` in both, then re-run knip and jscpd the same way and replace `review-tools.txt` (header lines carry the commit) before the reviewers start.)
- [ ] Tristan: open two terminals. One: `cd C:\Studio\_inbox\review-claude`, run `claude --model claude-opus-5-5`, set effort high or above. Two: `cd C:\Studio\_inbox\review-codex`, run the `codex` command above. Paste the prompt and the tool output into each. Add no other context, and do not show either the other's report.
- [ ] Tristan: say when both `REVIEW.md` files are written.
- [ ] Session (fresh, in the real repository; not the one that built the fixes in stage A if usage allows): read both, reproduce each finding, give one list: remove, simplify, decline, ask.
- [ ] Tristan: approve the list. Session: fix in themed commits with `pwsh -NoProfile -File scripts/check.ps1 -Tier full` before each; capture anything visible.
- [ ] Session: one `/code-review` of the fix commits. Delete the two clones when Tristan agrees.

**Stage C, launch** (only on Tristan's word)

- [ ] `pnpm check:public` passes; pull request checks green; preview seen on desktop and phone, Full and Reduced.
- [ ] Actions setting "Allow GitHub Actions to create and approve pull requests" is on (it was off when written).
- [ ] Formwork's condition holds for anything new about it.
- [ ] Portrait: a photo, or the stand-in on purpose.
- [ ] Tristan merges pull request 3 with a merge commit (or tells the session to).
- [ ] After: `tristanmorton.com` shows the new site; send one contact-form message and confirm it arrives; open the resume; check the share preview of the link; run the weekly sync once by hand and see that it can open its pull request.

## Cleanup at the end (Tristan runs it)

Sessions can't delete folders (`rm -rf` is auto-denied), so anything a session judges safe to delete is added here, and Tristan runs this once the review is finished. Add a line for each new item, with what it was.

```powershell
# Superseded full-page tile captures (replaced by tiles3-*; the stitched images are in captures\)
Remove-Item -Recurse -Force C:\Studio\_inbox\design-review\captures\raw\tiles-1280, C:\Studio\_inbox\design-review\captures\raw\tiles-400, C:\Studio\_inbox\design-review\captures\raw\tiles2-1280, C:\Studio\_inbox\design-review\captures\raw\tiles2-400
# After stage A only: raw captures, frame folders and review sheets (the named packs in captures\ are what was sent; scripts\ rebuilds them)
Remove-Item -Recurse -Force C:\Studio\_inbox\design-review\captures\raw, C:\Studio\_inbox\design-review\sheets
# After stage A only: the fresh-session upload folders (hard links; deleting them leaves captures\ intact)
Remove-Item -Recurse -Force C:\Studio\_inbox\design-review\fresh\all, C:\Studio\_inbox\design-review\fresh\set-1, C:\Studio\_inbox\design-review\fresh\set-2, C:\Studio\_inbox\design-review\fresh\set-3, C:\Studio\_inbox\design-review\fresh\turns, C:\Studio\_inbox\design-review\fresh\no-video-final
# The two halves of review-tools.txt (it holds both)
Remove-Item -Force C:\Studio\_inbox\review-tools.knip.txt, C:\Studio\_inbox\review-tools.jscpd.txt
```

## Easy to miss

- The original session had Auto-fix on for pull request 3; it wakes that session (and spends its usage) on every check failure or review comment. Turn it off on the pull request's row when handing over, and turn it on in the new session if wanted.
- Copilot could not review the pull request on 2026-11-29 (quota). Nothing depends on it.
- After any change on `feat/redesign`, the clones are stale: `git pull` them before a reviewer starts.
