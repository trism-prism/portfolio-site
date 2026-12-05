# R8: Focus Areas and the eleven project covers (handoff, 2026-11-28)

Pick up from here on `feat/redesign`. The full record of every round is in `docs/redesign/README.md`, rounds 55 to 74.

## Where it stands

- **Committed** (newest first, none pushed):
   - `ac8e2b7`: rounds 71 to 73.
   - `8054eb5`: rounds 67 to 70.
   - `b41d346`: rounds 60 to 66, Focus Areas.
   - `614fa4d`: the reveal fix, fast-forwarded in from `fix/reveal-fast-scroll`.
- **Uncommitted, waiting on verdicts:** round 74, the last three covers.
   - `SharedBoardScene` (syncboard), `BearingFixScene` (The Last Signal) and `FallingFloorScene` (Crumble Rumble).
   - Their briefs in `docs/redesign/covers/`, the registry (which no longer imports `StandIn`), and the README, the checklist and the board.
   - All three pass `cover-standard` and `covers.cjs check`, and the quick checks pass.
- **Done this stretch:**
   - PLAN-growth §6 item 9, the Formwork scene.
   - Item 10, the three focus-area scenes; the section is shown.
   - Every project now has its own cover: eight approved, three in review (round 74).

## First thing to do

Tristan says "Verdicts are in" for round 74. Read them with ArtifactData `query` on `https://claude.ai/artifact/Q52ENwk9TKWbDxtp184c9K`, collection `reviews`, `where round >= 74`. Act on the notes.

- **If any are rejected:** rebuild, re-run the checks, and publish round 75.
- **If all three are approved:** record it in the README and REPLACE-BEFORE-PUBLIC, and commit if he asks.

## How a round runs (the loop that worked)

1. **Stories in words first, then built.** Write each cover's story on the board before drawing anything. Build it only once he approves.
2. **Build:**
   - Copy the nearest kit cover's structure and write `docs/redesign/covers/<slug>.md`.
   - Register the scene in `coverRegistry.ts`.
   - Step the frames with `clip.cjs <out> <slug> 1 20`, tile them (scratch `tiles.py`), and look at every tile.
   - Run `pnpm exec vitest run cover-standard --maxWorkers=1`, then `node tools/review/covers.cjs <out> check <slug> <3 refs>`, run from a scratch folder, until `"ok": true`.
3. **Board:**
   - Replace from `<div class="wrap">` to `\n   const el =` in `tools/review/pages/growth-board.html`, then run Prettier.
   - Copy the page and its assets (stills from a montage script, two-loop clips from `clip.cjs <out> <slug> 2 30`, and the `sheet-<slug>.png` files) into one scratch folder.
   - Publish to the same URL with `files`.
4. **Record:** add a README entry per round and the verdicts, and update the projects row in REPLACE-BEFORE-PUBLIC.

## Rules learned this stretch (all in the docs)

- **What a cover shows** (`covers/README.md`, "What a cover shows"): what the project does when it runs, from its repo alone.
   - Not the CV, results, findings, or how it was made.
   - The contrasting case is also something the product does.
- **Covers:** they keep the kit's 6 s loop and at most 4 labels (approved, round 67). The only status colours are green and amber, and amber means a deny.
- **Focus-area scenes** follow their own rules (rounds 65 and 66): 8 to 9 s loops, a step strip, and labels as SVG text. `tools/review/align.cjs` checks that the labels are centred.
- **Agent names:** don't name specific agent harnesses on prism-studio-kit's cover; its copy stays.
- **Copy rule:** a number needs evidence in the public repo or on the résumé.

## Machine notes

- **Memory:** this machine runs low on memory. Run `check.ps1`'s steps one at a time:
   - `prettier --check .`, `eslint .`, `tsc -b --noEmit`, then delete `tsconfig.tsbuildinfo`;
   - `node scripts/validate-data.js`, then `vitest run --maxWorkers=2`;
   - for a commit, also `scripts/audit-dependencies.js` and `pnpm build`.
- **Playwright** comes from `C:/Studio/code/web/kiln/node_modules/playwright`. If headless Chrome fails to start, retry it.
- **syncboard** is a private repo, read through `gh api repos/trism-prism/syncboard/...` and never cloned.
- **Left over:** the branch `fix/reveal-fast-scroll` and its worktree, `C:\Studio\code\web\portfolio-site-fixreveal`, are still there; deleting them needs his say.

## After round 74

From PLAN-growth §6:

- item 11, the footer figure sitting with the mug (PixelLab);
- item 12, the section mascot;
- item 16, before public: the public gate's remaining findings and the upstream screenshots in history. Push and deploy only on his word.

Ask him which comes first.
