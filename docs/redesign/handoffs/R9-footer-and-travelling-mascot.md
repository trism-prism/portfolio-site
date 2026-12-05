# R9: the footer figure and the travelling mascot (handoff, 2026-11-29)

Pick up from here on `feat/redesign`. The full record of every round is in `docs/redesign/README.md`, rounds 75 to 88.

## Where it stands

- **Committed** (newest first, none pushed):
   - `65d9767`: rounds 75 to 81, PLAN-growth §6 item 11 (the footer figure sitting with the mug) done.
   - `6794432`: round 74, the last three project covers.
- **Uncommitted** (no source code; all art, scripts and docs, rounds 82 to 88):
   - `tools/facet/place_build.py` and its outputs `tools/facet/out/place-{projects,contact}.{png,json}` (+ `@4x`);
   - the PixelLab runs in `tools/facet/gen/` and `tools/facet/requests/` (letterseat, salute, letter, lettertap; `vigil-base.png`, `letter-base.png`, `salute-key.png`, `letter-key.png`);
   - `docs/redesign/README.md` (rounds 82 to 88 and their verdicts), `tools/review/pages/growth-board.html` (round 88's page).
   - `tools/facet/__pycache__/` is a Python cache: never commit it. Tristan deletes it by hand (`Remove-Item -Recurse -Force tools\facet\__pycache__`).
- **PixelLab:** 1,642 generations left (Tier 1).

## Now: PLAN-growth §6 item 12, the travelling mascot (O-10)

**Approved so far** (rounds 82 to 88):

- **Plan** (round 82): one mascot that follows the scroll; it vanishes in the hero's prismatic motes and reappears hood first at the next place; never two on screen. Places: the hero's T (unchanged), Projects (new), Contact (new), the footer's bench (unchanged; the travelling mascot hands over to it). It moves when a place's section settles into view (at least 40 % on screen once scrolling stops); a quick scroll past doesn't trigger it; it stays at the last place reached; back at the top it returns to the T. Reduced: no travelling (it stays on the T). Phones: the same places at 1 art px per CSS px.
- **Projects** (rounds 83, 84): the vigil standing on the right end of the heading's rule (`requests/vigil-base.png`, approved art from round 52). Hover or tap: the salute (the sword swept up before the hood, then planted). Still at rest.
- **Contact** (rounds 83 to 88): seated cross-legged on the right end of the heading's rule with a sealed letter (`requests/letter-base.png`). Hover or tap: it holds the letter out. At rest the crossed foot taps (round 88, "perfect"): the whole boot tips about the ankle, heel opposite the toe, a steady 0.9 s bob.
- **Built art:** `python tools/facet/place_build.py` writes both sheets. Each JSON has `clips.rest` (Contact's rest is a `sequence` of 3 frames with per-step `hold`; Projects' rest is one frame), `clips.gesture` (frames with `hold`), `kind` (`stand` or `seat`) and `anchor` (the point on the rule: the boots' bottom middle standing, the seat's middle seated). Not exported to the site yet.

**Next: build the travelling into the site** (nothing written yet). What was found:

- **Upstream already has the machinery.** `src/components/ui/Mascot.tsx` perches a mascot on the heading rule of the section in view (`.mascot-perch` in `src/index.css`, absolutely positioned at the rule's right end, `--mascot-h` 104 px, 80 px from 640 px down); `src/utils/mascotState.ts` picks the section with one IntersectionObserver (a band 35 to 40 % down the viewport). Its sprite art was removed with upstream's identity, so it draws nothing; only the motion (a hop in and out) remains. Every `SectionHeader` renders it. Build on this: draw our sheets for `projects` and `contact` only, nothing for the other sections, and replace the hop with the hero's vanish and appear.
- **The spell to reuse:** `HeroMascot.tsx` `draw()` (lines ~197 to 300) renders the vanish and appear: `dissolveAt` and `hash2` are shared in `layout/Header/mascotHome.ts`, but `PRISM` and `MOTE_LIFE` are private to `HeroMascot.tsx`; move them into `mascotHome.ts` and import them in both. Timing: `ROUTINE.vanishMs` 460, `appearMs` 440.
- **Never two on screen:** the hero mascot (`HeroMascot.tsx`) must hide when the place isn't the hero, and the travelling mascot must leave when the footer scene is in view (the footer figure is it). `heroMascotBridge.ts` is the intro's handle; it has no hide yet.
- **The settle rule** (approved) isn't in `mascotState` yet: switch only after the band's section has held for about 250 ms, and only to a place with art.
- **Scale:** the site's art is 1 art px per CSS px in the footer; the mocks (rounds 82, 83) used that size at the rules. Check it fits phones (the Contact phone mock did).
- **Export:** add `place-projects` and `place-contact` to `tools/facet/export_site.py` (as `mugseat` was) and run `python tools/facet/export_site.py idle cast wave seat seatwave mugseat place-projects place-contact`.
- **Tests:** a pure place decision (like `seated.ts`) with cases in `src/__tests__/sprite-player.test.ts` or its own file.

Then a board round with a real-time recording of the built site (scroll from the hero to Projects to Contact to the footer and back; hover each), as rounds 79 to 81 did.

## How a round runs

1. Words first on the board for anything new; build only after approval.
2. Read verdicts with ArtifactData `query` on `https://claude.ai/artifact/Q52ENwk9TKWbDxtp184c9K`, collection `reviews`, `where round >= N`.
3. Board: replace from `<div class="wrap">` to `\n   const el =` in `tools/review/pages/growth-board.html`, run Prettier, copy the page and its assets into one scratchpad folder, publish to the same URL with `root` and `files`.
4. Record each round and its verdicts in the README.

## Lessons from this stretch

- **Animate between fixed frames.** Free generations drift (tall hoods, faces in the void, wrong arm). What worked: fix the peak frame with `edit-images-v2` (10 generations), align it to the rest pose by the legs, then animate each half with `animate-with-text-v3`, first and last frames fixed (about 2 each).
- **Lock what shouldn't move.** Builds paste back the rest pose's legs (leave out any band a gesture moves through, such as the vigil's blade), clear PixelLab's drawn steam and sparkles, and keep only the largest piece.
- **Small motions are drawn, not generated.** The foot tap is a script shear about the ankle (`place_build.py` `toe`); generated taps moved the whole leg.
- **Tristan's preferences:** no breathing at rest; motions subtle and smooth; the hood stays a void (F-2).
- **Easter egg:** the footer bench follows Hollow Knight's City of Tears bench, generated from his reference photo, not copied.

## Machine notes

- **Memory:** this machine runs low. Run `check.ps1`'s steps one at a time: `prettier --check .`, `eslint .`, `tsc -b --noEmit` (then delete `tsconfig.tsbuildinfo`), `node scripts/validate-data.js`, `vitest run --maxWorkers=2`; for a commit also `pnpm exec node scripts/audit-dependencies.js` (it needs `pnpm exec`) and `pnpm build` (retry if it runs out of resources).
- **Captures:** use `pnpm build` and the `static` launch config (port 4321), not the dev server: headless Chrome runs out of memory on the dev server. Playwright is `C:/Studio/code/web/kiln/node_modules/playwright`; retry if Chrome fails to start. Scroll a few times before measuring: the page grows as sections lazy-load.
- **Shell:** long Python edits go in a scratchpad `.py` file; inline heredocs with nested quotes have broken the Bash tool.

## After item 12

From PLAN-growth §6: item 16, before public (the public gate's remaining findings, the upstream screenshots in history). Push and deploy only on Tristan's word. Left over: the branch `fix/reveal-fast-scroll` and its worktree `C:\Studio\code\web\portfolio-site-fixreveal`; deleting them needs his say.
