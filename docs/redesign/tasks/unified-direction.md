# Redesign: one art direction for the whole site

Written 2026-11-30 for a fresh session (Opus 5.5, medium effort) on Tristan's direction. **An experiment on its own branch**, like the pixel experiment before it. Tristan compares it with `feat/redesign` and decides.

## Where you are

- Branch `feat/unified-direction`, cut from `feat/redesign` at `5b41065`, in its own Orca worktree. Commit on it as you go (small, themed, no AI attribution). Never commit to another branch, never push, merge, deploy or open a pull request.
- Read first: `AGENTS.md`; `docs/redesign/STYLE-SPEC.md` (the design system; its pixel rules P-1 to P-6, Facet rules F-1 to F-8 and motion rules M-1 to M-5 still hold); `docs/redesign/PRELAUNCH-REVIEW.md`; `C:\Studio\_inbox\design-review\triage.md` (what was fixed and what Tristan picked).
- **A previous experiment exists:** branch `feat/pixel-redesign` (same repo; its worktree is `C:\Users\trist\orca\workspaces\portfolio-site\pixel-redesign`, its report `docs/redesign/tasks/pixel-redesign-report.md` there, captures in `C:\Studio\_inbox\pixel-redesign\captures\`). Tristan's verdict on it is below. Borrow from it with `git show`/`git cherry-pick` where he liked it; don't take what he rejected.

## The direction

Tristan wants the nocturnal, lantern-lit pixel world of the mascot, the lantern, the intro and the footer cloister to govern the whole site, with the interface and the technical diagrams kept clean and quiet inside it. The main source is Gemini's direction below, filtered through his notes. **Where they conflict, Tristan's notes win.** Gemini wrote before round A, so skip what is already fixed (see "Already fixed").

### Tristan's notes (these win)

1. **Project covers, Experience scenes and Focus Areas art stay vector, not pixelated** (Tristan, update 2026-11-30: follow Gemini's rule C; he may try pixel covers again later). Don't take `0601bbd` from `feat/pixel-redesign`. Keep their drawing as on `feat/redesign`, and give them Gemini's shared backdrop (rule C) and matching viewports. **Their timing and pace stay exactly `feat/redesign`'s:** don't touch the shared scene clock (`src/utils/sceneClock.ts`) or any loop length, beat or speed; prove it with `tools/review/cover-trips.cjs` (packet trip times, K-24) on both branches.
2. **Logos and icons stay intact.** Brand logos and icons keep their own shapes and colours (no rasterising, no recolouring, no monochrome). Only what they rest on (tiles, plates, rows, cards) takes the pixel style. (Gemini's "monochrome logos" is overridden.)
3. **Lighting stays as it is.** The lantern's light, the hero's pool, the footer scene's sconces and every other light source keep `feat/redesign`'s look. Don't restyle lighting.
4. **The nav's "Ctrl K" chip shows the word "Search" instead.** This is the one wording change allowed. Use the exact word `Search`, which the site already uses for this control ("Search the site", the Settings and nav copy): put it in the copy data, not hard-coded; the keyboard shortcut keeps working.
5. **Redesign the search window.** Not the JRPG menu it is now (double frame, big prism ▸ selector, lists beside a preview), and not upstream's command line. Something that fits the world and reads as a modern, quiet search: think about how people use it (type to jump to a section, a project, a download, a setting). Mock two or three directions as captures in your report, say why you chose one, and build that one. Its selection marker must be small and in proportion. All its content (lists, entries, descriptions, shortcuts, keyboard behaviour) stays.
6. **Fix the choppiness.** Loading and first scrolling are not smooth (very visible on the pixel experiment, possibly on `feat/redesign` too). Measure first (`tools/review/probes.cjs` reports long tasks; a Playwright trace or the Performance panel on a cold load and a first scroll), find the causes (likely suspects: too many canvases and Motion loops mounting at once, scroll-linked work, lazy sections mounting mid-scroll, font swaps), fix them, and report before and after numbers on both branches.
7. **More of the footer's atmosphere through the page, quietly.** A few more lanterns (and similar small, lit pixel props) placed through the page's background, so the whole site has the cloister's mood, without it being loud, crowded or rainy everywhere. They're decoration: behind content, never over copy or controls, out of the way on phones, still in Reduced, paused off screen (M-2). Use the existing lantern art (`src/components/lantern/lanternArt.ts`) or PixelLab for new props, as the existing art was made: `python tools/facet/pixellab.py run <endpoint> <request.json> <name> --yes`, then `python tools/facet/normalise.py <name>`. The token is in `C:\Studio\code\web\portfolio-site\tools\facet\.env` (not copied into worktrees on purpose): pass it only as an environment variable per run, e.g. `PIXELLAB_API_KEY="$(sed -n 's/^PIXELLAB_API_KEY=//p' /c/Studio/code/web/portfolio-site/tools/facet/.env)" python tools/facet/pixellab.py ...`; never print, log, commit or copy it. Count your generations; if PixelLab asks for payment, stop generating and record it under "Waiting on Tristan".
8. **His earlier picks stand** (they override Gemini where it disagrees): the intro stays as it is, every load (D5); the footer's hold-to-copy and slide-to-email stay (D4); the mascot keeps travelling to Projects and Contact (D3); the motion switch is a label with no icon (B2); lining figures in Stats (D7); no page-wide flank tiles (D2); the phone details sheet floats (E1); the search window has one frame (D6, now superseded by note 5).
9. **No other content changes.** Every word a visitor reads stays as on `feat/redesign` (only note 4's "Search" changes): copy, labels, headings, alt text, aria labels, data, numbers, links, order. No game wording (T-4). Layout and UI can move as you see fit.

### Gemini's direction (use it, filtered by the notes above)

Gemini's reading: the pixel world (indigo dark broken by cool cyan lantern light; a restrained palette where the prism is a tiny accent; a storybook display serif; chamfered corners and cyan status pips) is strong, but the rest of the site obeys other systems. Its five rules, as they apply now:

- **A. Palette from the lantern and the cloak.** **The prism follows Gemini, not Tristan's earlier D1 pick** (update 2026-11-30): retire the moving prism fill on every button, See projects included. Primary actions (See projects, Details, Send Message, the CV's Download PDF, the footer's email control) get a solid, high-contrast fill from the world (warm parchment cream like the headings, or soft cloak lavender / lantern cyan) with dark ink; the prism survives only at the scale it has on the character's pauldron: a crisp 1 px iridescent edge glint on hover or focus, and the TM mark. Pick one fill for all primary actions and say why. Stats in the palette: the heatmap in stepped lantern cyan (or plum to lavender) intensities instead of GitHub green, and the language bar in distinct jewel tones from the palette instead of near-duplicate blues and purples. (Logos: overridden by note 2.)
- **B. Pixel art gets deliberate places.** Hero, About's portrait in a clean frame, the footer cloister. Fade the page's dot grid out over the bottom of Contact so the page dissolves into the cloister instead of meeting it at a seam. (Gemini's "remove the section knights" and "no intro" are overridden by note 8; instead make sure the knights never collide with the header.)
- **C. One backdrop for every diagram.** Experience's stripes, Projects' scanlines and Focus Areas' halftone glow become one shared subtle dithered dot canvas echoing the lantern's halftone, in matching dark chamfered viewports. (Covers themselves: note 1.)
- **D. One container, window and state grammar.** One shape language everywhere (the chamfered/stair-cut plate), including form inputs, which are square today. The contact form's sent state is one clean layout inside the form card, not a framed box inside it. One window chrome for project details, Experience details, the CV viewer and search: single frame, the same header with a real close button (no "esc" chip on phones), the same phone sheet, pinned toolbars where needed. Skills aligns to the page's left-aligned rhythm instead of centred borderless rows. One border hierarchy: rest is a muted slate edge (including collapsed disclosures such as "2 achievements" and "Full details", which are bright violet today); an active or selected tab gets a distinct fill with a small cyan or cream accent; secondary actions (Contact Me, Read resume) a crisp lavender or cyan edge; one keyboard focus style on every control that respects the corner shape.
- **E. Calm, ambient motion.** Loops sit in the background and never get in the way. Windows and sheets enter and leave with matching transitions. (Intro and footer gestures: note 8.)

### Already fixed (don't redo)

Round A on `feat/redesign`: icons never shrink (A2); nav focus is the bone edge (A3); hold-to-copy keeps its width (A5); nothing fixed in a corner over content, motion switch in the footer and phone menu, back-to-top only from 1344 px (A6); the scrolled nav is opaque (A7); Reduced shows the greeting whole and the scroll cue at once (B1, E2); Focus Areas' half-width cards stack from 1024 (B3); details windows show the overview first (B4); the CV toolbar is pinned (B5); the stats roll keeps its tails (B6); tile units match (E3). The windows' exit animation already runs (~440 ms, measured: A1 withdrawn). Keep all of it.

## Rules

- Keep every feature working: the intro, the mascot's travel and hover wave, search (Ctrl/Cmd+K), the CV viewer (Web and PDF), the contact form (EmailJS; in tests intercept the request, never send), filters, details windows, Reduced, phones.
- Pixel art follows P-1 to P-6 (one grid per layer, whole device pixels, smoothing off, flat steps and ordered dither, light from a named source). Claude Code never freehand-draws the character (F-7).
- Intentional, not decorative: every decision has a one-line reason (the main ones go in the report). No crowding or misalignment; check every view at 320, 375, 400, 768, 1024, 1280 and 1920; nothing scrolls sideways (S-6, `tools/review/sideways.cjs`); no dropdowns (S-7).
- Minimal bloat: change the Lantern layer (`src/styles/lantern.css`, the `.lh-*` parts) and shared components before adding new ones; delete what becomes dead; tests only where a rule needs guarding.
- Keep `LICENSE`, `NOTICE.md`, the upstream credit and the footer credit exactly. No AI attribution anywhere.
- Look at your own captures throughout (W-2). Run your own dev server on a free port (not 3217 or 3227, which other checkouts use): e.g. `pnpm dev --port 3237 --strictPort`. Capture helpers: `tools/review/` and `C:\Studio\_inbox\design-review\scripts\` (`pack.cjs`, `more.cjs`).
- Work end to end without stopping for review rounds; Tristan reviews the finished result.

## Done means

- One consistent art direction across the site at every width, in Full and Reduced, following the direction above.
- Content check: `git diff feat/redesign --stat -- data public` shows only the "Search" copy change (or nothing, if the word already exists in the data and only its use changed), and no visitor-facing wording changed in `src` (aria labels, alt, titles, text nodes); report how you checked.
- Cover, scene and Focus Areas timing identical to `feat/redesign` (note 1's measurements, in the report).
- Smoothness measured and improved (note 6's before/after numbers).
- `pwsh -NoProfile -File scripts/check.ps1 -Tier full` passes; commits on `feat/unified-direction` only.
- A report at `docs/redesign/tasks/unified-direction-report.md`: what changed and why, the search options you mocked and why you chose one, the performance findings, the timing proof, PixelLab generations used, open questions; and a capture pack named like `C:\Studio\_inbox\design-review\captures\INDEX.md`, saved to `C:\Studio\_inbox\unified-direction\captures\`.

## Waiting on Tristan

(Record here anything that needs his approval or credentials, with the exact action, and keep working on the rest.)
