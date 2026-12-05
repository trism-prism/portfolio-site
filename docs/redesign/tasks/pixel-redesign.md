# Experiment: the whole site in the pixel-art language

Written 2026-11-30 for a fresh session (Opus 5.5, high effort) on Tristan's direction. **An experiment on its own branch, not a change to `feat/redesign`.** Tristan will compare it with `feat/redesign` and decide: merge it, take parts of it, or drop it.

## Where you are

- Branch: `feat/pixel-redesign`, cut from `feat/redesign` at `5b41065`, in its own Orca worktree. Never commit to `feat/redesign`, never push, never merge, never deploy, never open a pull request. Commit on your branch as you go (small, themed, no AI attribution).
- Read first: `AGENTS.md` (this repo's rules, especially the fork rules and "never invent facts"); `docs/redesign/STYLE-SPEC.md` (the current design system: you are changing its chrome rules, but its pixel-art rules P-1 to P-6, Facet rules F-1 to F-8 and motion rules M-1 to M-5 are the language you are extending); `docs/redesign/PRELAUNCH-REVIEW.md` (the review that just happened); `C:\Studio\_inbox\design-review\gemini.md` and `C:\Studio\_inbox\design-review\triage.md` (the critique and what was fixed).

## The goal

Gemini's main criticism: the site clashes between two languages, a sleek technical one (vector diagrams, thin hairlines, smooth gradients, chamfered plates, a smooth "holographic" button fill, brand-colour logos) and a game one (the chunky pixel art of the mascot, the lantern, the intro, the footer cloister). Tristan wants to see what going all the way into the pixel art looks like.

Redesign **everything that doesn't fit** the prismatic, iridescent, chunky, hard-edged pixel style of the mascot, the lantern, the intro and the footer scene, so the site reads as one world. That includes:

- buttons and actions (including the prism plate: Tristan already wants it redrawn to match the iridescent pixel art: flat colour steps in the spark's glass colours, the 4 × 4 ordered dither, no smooth swirl), chips, filters, inputs, toggles, focus and hover states;
- icons (the Lucide line icons and the brand logos in Skills, the hero field and About's orbit);
- the project covers and the Experience and Focus Areas scenes: **restyle only**. Every cover keeps its exact contents, labels, structure and what it shows; only how it is drawn changes (pixel grid, palette, dither, stepped motion);
- windows: the details windows, the CV viewer, the search window, menus, the phone sheet;
- section headers, rules, cards, the stats panel and heatmap, the contact form, the footer row;
- typography and the type scale (choose faces that suit the pixel world without hurting legibility; body text must stay comfortably readable);
- motion and animation (characters stepped at their own frame rate, M-1; nothing that breaks M-3 Reduced or M-4);
- images, textures, backgrounds.

The art that already fits (the mascot and its poses, the lantern, the intro, the footer cloister, the TM foil mark, the scenes' lighting) is the reference. Keep it, and make everything else meet it.

## Hard rules

1. **No content changes.** Every word a visitor reads stays exactly as it is on `feat/redesign`: copy, labels, headings, alt text, aria labels, data, numbers, links, order. No game wording (no "Quests", "Inventory", "Press Start"); STYLE-SPEC T-4 still applies. Formatting and presentation are yours: layout, line breaks, emphasis, which element a word sits in. Check before declaring done: `git diff feat/redesign --stat -- data public` must be empty, and every changed JSX text node, string literal, `aria-label` and `alt` must be identical in wording.
2. **Keep everything the site has.** Every section, control, state and feature that works on `feat/redesign` still works: the intro, the mascot's travel, search (Ctrl/Cmd+K), the CV viewer, the contact form (EmailJS, never actually sent in tests), filters, details windows, Reduced motion, phones.
3. **Art consistency is the finish line.** One pixel grid per layer (P-1: whole art pixels, whole device pixels, smoothing off), one palette family (the chrome tokens plus the spark's glass colours, D-28; Facet's canon palette stays inside Facet, C-4), dither instead of gradients (P-3), light from a named source (P-4). Nothing smooth, blurred, vector-hairline or gradient left in the chrome unless you write down why it stays.
4. **Use PixelLab for new pixel art, as the existing art was made** (D-22): `python tools/facet/pixellab.py run <endpoint> <request.json> <name> --yes`, then `python tools/facet/normalise.py <name>`. Claude Code never freehand-draws the character (F-7); code-drawn UI pixel art (plates, icons, rules, covers) is fine if it follows P-1 to P-6. The token is in the main checkout's `C:\Studio\code\web\portfolio-site\tools\facet\.env`, which is not copied into worktrees on purpose: pass it only as an environment variable for each run, for example `PIXELLAB_API_KEY="$(sed -n 's/^PIXELLAB_API_KEY=//p' /c/Studio/code/web/portfolio-site/tools/facet/.env)" python tools/facet/pixellab.py ...`. Never print it, echo it, log it, commit it or copy the file. Keep generations purposeful and count them; if PixelLab asks for payment or runs out of credits, stop generating and record it under "Waiting on Tristan" below.
5. **The review's critiques stay fixed.** Don't reintroduce what was just fixed (`triage.md`, "Round A as built" and "Verdicts"): nothing fixed in a screen corner over content, an opaque scrolled nav, icons that never shrink, controls that keep their width, the details windows' overview above the fold, Focus Areas cards that stack when narrow, the CV toolbar in reach, Reduced complete at once. Keep Tristan's direction picks too: no page-wide flank tiles (D2 C), lining figures in stats (D7 B), only See projects carries the highlighted prism (D1 B). The intro stays as it is (D5 A).
6. **Intentional, not decorative.** Every design decision has a reason you can state in one line (write the main ones in your report). No ornament for its own sake, no crowding, no misalignment: check every view at 320, 375, 400, 768, 1024, 1280 and 1920, nothing scrolling sideways (S-6), no dropdowns (S-7).
7. **Minimal bloat.** Prefer changing the Lantern layer (`src/styles/lantern.css`, the `.lh-*` parts) and shared components over new ones. Delete what your redesign makes dead. Write tests only where a rule needs guarding; don't add test volume.
8. **No AI attribution anywhere.** Keep the GPL credit, `LICENSE`, `NOTICE.md` and the footer credit exactly.

## How to work

- One end-to-end pass, not review rounds with Tristan: he wants the finished experiment, then a comparison. Look at your own captures throughout (W-2): the capture scripts in `tools/review/` and `C:\Studio\_inbox\design-review\scripts\` (`pack.cjs`, `more.cjs`) show how the site was captured for review; run your own dev server on a free port (not 3217, which the main checkout uses: e.g. `pnpm dev --port 3227 --strictPort`).
- Don't touch `docs/redesign/STYLE-SPEC.md` decisions in place; write the new direction as `docs/redesign/tasks/pixel-redesign-spec.md` (what replaced what, and why) so Tristan can compare.
- `pwsh -NoProfile -File scripts/check.ps1 -Tier full` must pass at the end.

## Done means

- One consistent art style and design direction across the whole site, at every width, in Full and Reduced: nothing left in the sleek/vector language without a written reason.
- No content changed (rule 1's check passes and is reported).
- Nothing lost (rule 2), nothing reintroduced (rule 5), no crowding or misalignment, nothing sideways.
- `check -Tier full` passes; commits on `feat/pixel-redesign` only.
- A report in `docs/redesign/tasks/pixel-redesign-report.md`: what changed and why (the intentional decisions), the PixelLab generations used, what you were unsure of, and a capture pack (same views as `C:\Studio\_inbox\design-review\captures\INDEX.md`, saved to `C:\Studio\_inbox\pixel-redesign\captures\`) so Tristan can compare side by side with `feat/redesign`.

## Waiting on Tristan

(Record here anything that needs his approval or credentials, with the exact action needed, and keep working on the rest.)
