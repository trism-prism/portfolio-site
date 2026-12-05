# Site polish, round 2: plan

Tristan's review of `6507eeb` (2026-12-01). Branch `feat/gemini-spec`; restore point: a new local tag `v4-site-polish` on `6507eeb` before any change. Each step is its own commit. Open questions at the end; nothing starts until they're answered.

## 1. Smoothness first (the biggest complaint)
Full motion stutters; Reduced is smooth. Reduced differs in three ways: no Lenis smooth scroll, no parallax updates, no rain. So:
- **Parallax on the compositor:** the layers move by CSS scroll-driven animations (`animation-timeline: scroll()`), which Chrome and Edge run off the main thread, so a busy frame can't hold the background back. Browsers without them keep today's handler.
- **Rain on the compositor:** no more canvas redrawn 30 times a second (the visible frame steps). Rain becomes a few pre-drawn sheets of streaks at different depths, each sliding down on a CSS transform loop: smooth at the display's own rate, no main-thread work, intensity set by the scroll position.
- **Scrolling itself:** Lenis (JS smooth scroll) is the prime suspect for the stutter and for being carried past where you meant to stop. See question 2.
- **Section mounting:** the "carried past" feel can also come from sections building mid-scroll. Each section's placeholder will reserve its real height (measured once and remembered), so nothing below moves when a section arrives.
- **Measured** in a real Chrome profile on this machine (frame times while scrolling and during an anchor jump), before and after, not only headless.

## 2. Foreground architecture: each heading on a bridge
- Every section heading stands on a piece of near architecture that replaces today's hairline rule: a stone bridge, balcony, cornice or arch span across the column, its eyebrow line carved into it. Facet's ledge becomes part of it, so Facet stands or sits on the structure itself.
- Variation by section: arch bridges with voussoirs, balustraded balconies, corbel tables with gargoyles, a span hung with chains; brackets, finials, small statues.
- Lit: one or two lanterns on each piece (not every pier), and other lights for variety in the same cyan and violet family: lit windows in a turret end, a crystal sconce (Facet's prism), a hanging cage lamp. Their light falls on the stone.
- Wet: the deck's top catches each lantern as broken cyan glints, as the footer's wet floor does.
- Static images painted once per width; only the lights' flicker moves (compositor).

## 3. The background: more life, fewer lanterns
- Fewer lanterns, in a pattern (question 4), here and in the footer.
- More variety: lit windows of several shapes (lancets, roses, small square windows, a lit balcony), all in the lanterns' light; braziers or crystal lamps here and there; more banners in varied cuts and devices; statues in niches; chains and cages.
- **Banners in a breeze:** each banner a small separate sprite, swaying a few pixels one way and settling back, on a slow CSS loop (compositor), out of step with each other. Still in Reduced.
- **Footer scene:** banners hung between the arches, fewer lanterns (same pattern as the world), more detail (niches, a statue or two, ivy or chains), same bench and Facet.

## 4. Content and small removals
- Hero: remove "Latest · Crumble Rumble shipped" and the Download PDF link beside Read resume (the viewer has its own download).
- Social: Instagram (`tristnn.m`) beside LinkedIn and GitHub (question 3).
- Projects: remove "14 of 14 projects" and "Spotlight, then newest". The count stays for screen readers only, announced while searching.

## 5. Facet at Projects, again
A pose a first-time visitor reads at once (question 1). Same PixelLab pipeline as before.

## 6. The intro, back
- The old Lantern Hours intro, restored from `5b41065` (the night, the rain, Facet's charged spark, the lantern's flash, the light spreading).
- Facet needs ground: a stone corbel ledge juts out beside the name, part of the hero's new foreground architecture (2). Facet stands there to cast, then waves, vanishes and gathers on the T as today.
- **Chain reaction (to try):** once the hero's lantern catches, every lantern in view lights in turn, spreading outward from it (nearest first, about 40 ms apart), each with a small flash. For this the world's lanterns become separate lit sprites over unlit glass. You see it and decide whether it stays.
- As before: every full page load, never on a deep link, never in Reduced or with the OS's reduced motion.

## Order
Tag; 1 (smoothness); 4 (small content); 5 (Facet); 2 (foreground); 3 (background and footer); 6 (intro and chain); then checks, captures, report.

## Open questions
Asked 2026-12-01; answers:
1. **Facet at Projects:** the forge. Idle: kneels at a small anvil hammering an iridescent shard; each strike bursts prismatic sparks (the strike loops). Hover: stops, looks up from the work and acknowledges the viewer (a nod or small wave with the hammer lowered).
2. **Scrolling:** native scroll; Lenis goes. Anchor jumps keep a CSS smooth scroll.
3. **Instagram:** the hero's icon row and the footer's, beside LinkedIn and GitHub; no Contact card.
4. **Lanterns:** every other pier carries a pair (one on each face); the bare piers between have a banner hung between their arches. In the footer and the background arcade alike.
5. **Footer credit (revised 2026-12-01):** the "Based on … · GPL-3.0" line leaves the footer. In its place a **Licenses** item in the settings gear opens a window showing `LICENSE` (GPL-3.0) and `NOTICE.md` (the upstream credit), each in its own tab, loaded on demand. Part of step 4 (content).

## Done (2026-12-01)

| Step | Commit |
| --- | --- |
| Tag `v4-site-polish` | on `6507eeb` |
| 1 Smoothness | `b8e8e0a`: Lenis out, scroll-driven parallax, CSS rain sheets, scene loops hold while scrolling. 58.3-58.7 fps vs 49.5-57.2 on v4 (GPU screencast) |
| 4 Content | `8239e46`: Instagram, Licenses window; Latest line, Download PDF and the projects blurbs gone |
| 5 Forge | `52c47b3`, `6fae08e` (test). 44 generations (balance 1,392) |
| 2 Bridges | `aaf142e` |
| 3 World and footer | `499d722`, `7ff4445` (off-screen pause) |
| 6 Intro and chain | `ec0c38d` |

Checks at `ec0c38d`: check full OK (164 tests), sideways 0 at all eight widths, probes OK. Known: one or two scroll stalls of 130-200 ms per run (v4 had them too, likely a section mounting); the résumé PDF still says intern. Waiting on Tristan: keep the lantern chain or not.
