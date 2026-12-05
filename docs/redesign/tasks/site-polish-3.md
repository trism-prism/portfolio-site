# Site polish, round 3 (final pass): plan

Tristan's review of `ec0c38d` (2026-12-01). Branch `feat/gemini-spec`; restore point: local tag `v5-site-polish` on `ec0c38d` before any change. Each step its own commit. Choices marked (Q) are asked before work starts; answers recorded at the end.

## Findings
- **Facet cut off:** each bridge's image starts 40 px above its deck (room for the post lantern) and is drawn after the heading row, so it paints over Facet's feet and the bottom of the spell canvas. Whatever replaces the bridges, the companion layer sits above the architecture.
- **Projects length:** upstream (Sagar's site, 49 projects) opens Projects on the **Featured** filter, 11 cards, with the other categories behind chips. That is the trick: we removed the tabs in round 1 to show everything, which with 14 cards makes the section about 5,400 px tall at 1280.
- **Stutter:** headless Chrome on this laptop's GPU holds 57-59 fps with occasional 100-200 ms gaps; switching off the header blur, the light glows or the covers one at a time changes nothing measurable there. So the stutter you see comes from something headless doesn't reproduce: your display's refresh rate, Windows scaling (device pixel ratio), window size, or extensions. Step 1 measures it in your own Chrome.

## 1. Smoothness, without cutting features
- **Measure in your Chrome** (Claude in Chrome: a performance trace while scrolling the real site at your window size, scaling and refresh rate), find the actual long frames, fix those.
- Candidates, each kept only if the trace shows a gain:
  - `content-visibility: auto` on sections far off screen, so the browser skips their layout and paint while scrolling (with their sizes remembered, so nothing jumps);
  - the header's 12 px backdrop blur over a moving world: blur cost scales with pixels (worse at 125-150 % scaling); a near-opaque plate looks the same;
  - the heading host animations and cover scenes only running in view (most already do), and the perch players' frame loops sleeping when their host is far away;
  - world images at the device pixel ratio's whole multiple, so the GPU isn't resampling large layers every frame;
  - the remaining 100-200 ms gaps: if they are sections building mid-scroll, build each in smaller slices or ahead during idle time.
- If after this the site still stutters, we list what costs the most and decide what to trim.

## 2. Heading architecture, redesigned (Q1)
Replaces the bridges. Whatever is chosen: the companion stands on it and is never covered by it; it lines up with the heading (the title's baseline is its top edge); the eyebrow stays real text; lanterns or other lights on it; wet glints where light falls; varied per section by its decoration, not its kind.

## 3. Focus Areas host: new pose and hover (Q2)

## 4. Projects: shorter (Q3)
Also: the forge's rest loop runs faster (holds roughly halved, no long pause between strikes: about 1.2 s per two strikes instead of 2.2 s).

## 5. Cards
The focus-area cards' pointer tilt goes (usePointerTilt, deleted); every card hovers the same way.

## 6. The intro's perch (Q4)
The hung slab goes. Facet casts from a new spot that isn't the T it later sits on.

## Order
Tag; 1 (measure first, so later steps are measured against it); 5 and the forge timing; 6; 3; 2; 4; checks (full gate, sideways, probes, the trace again), captures, report.

## Answers (2026-12-01)
1. **Headings: a balcony, Facet in front.** The slab's top is the title's line; a short balustrade at the right end is drawn behind Facet, who stands on the slab in front of it (nothing ever passes over Facet: the companion's layer sits above the architecture). Corbels under the slab, the eyebrow on its face, a lantern on a corbel, wet glints on the slab. Built from the world's own stone, lanterns and light so it matches the towers, hall and footer; each section varies by its decoration (finials, a banner, a crystal, a cage lamp), not its form.
2. **Focus Areas: constellation weaving.** Facet sits drawing lines between floating motes of light with a fingertip. The motes, lines and shapes are drawn in code over the sprite, so there can be many shapes (a sword, a lantern, a key, a crown, a crescent, the prism, ...), chosen at random but never the same one twice in a row.
   - Idle (loops, never completes): a new shape's motes fade in; Facet draws its lines one by one, but only about two thirds of them; the half-drawn shape holds a moment, fades, and the next shape's motes appear. So the loop is always "almost there".
   - Hover: Facet draws the remaining lines in a quick sweep, the finished shape flares in the prism's colours, and Facet turns to you (a small nod). On leave the shape fades and the idle loop resumes with a different shape.
   - Reduced: still: the sprite's peak frame with the current shape complete.
3. **Projects: collapse the groups.** Spotlight and Featured open; Community and Others each a compact row (header with the count, the project names as small chips) that opens to its cards. Search opens any group with a match.
4. **Intro: clinging to the left tower by magic.** Facet clings to the side of the world's left tower (beside the hero), held there by a glowing prism sigil under its hand and feet rather than an ordinary grip; it turns and casts from there. On phones (no tower in view) it clings to the hero's edge the same way.
5. Forge loop faster; focus-card tilt removed (sections 4 and 5 above).

## Done (2026-12-01)

| Step | Commit |
| --- | --- |
| Tag `v5-site-polish` | on `ec0c38d` |
| 1 Smoothness (trace at 1280 x 585, 1.5x) | `e7a4439`: scroll-start sweep removed, off-screen sweeps in idle time, footer painted in slices, sprite sheets decoded off-thread, cards measure only after a search, heatmap one sweep and a transition. `969b7d4`: balconies painted in idle time, as images, glows baked in |
| 2 Forge faster, tilt gone | `f645982` |
| 3 Intro: clinging to the tower | `eb87cd4` |
| 4 Constellation weaving | `676a5a5`, `6d992bb` (test) |
| 5 Balconies | `b33f69b` |
| 6 Projects fold | `a3445ed` |

Checks at `969b7d4`: check full OK (164 tests), sideways 0 at all eight widths, probes OK. Long frames during a 120-step scroll at 1.5x: 21-29 (1.7-2.3 s) at the end, from 38 (3.7 s) at the start of the round; the compositor holds about 57-58 fps with one or two gaps over 100 ms per run (the machine's memory pressure makes single runs noisy). PixelLab: 1,334 generations left before the weave runs (about 30 used since).
Known: the gaps over 100 ms that remain are mostly rendering, not script: if they still show on Tristan's screen, the next candidates to trim are the world banners' breeze and the number of world layers.

## Round 4 (2026-12-01): the animation pass

Tristan: the intro's bolt didn't leave the hand, the wave after it looked wrong, the cling held nothing; make every animation well made; more architecture in the City of Tears / Shadow Keep / Promenade vein; a ledge for the intro.
How it slipped: one still frame and a thumbnail contact sheet; nothing compared the new sheets' scale with the rest, or checked where the bolt began against the drawn hand. Process now in `docs/redesign/ANIMATION-REVIEW.md` (sprite audit, timing, 50 ms frames in place, widths, smoothness).

| Change | Commit |
| --- | --- |
| Cling sheets out (wrong scale, hand point, sideways "wave"); the standing idle/cast/wave back; Facet stands on a stone ledge jutting from the left tower, feet level with the name | `06330d7` |
| Forge: a recovery frame after each strike | `5fb1425` |
| Balconies: Gothic corbel table, drips, turned balusters, spire finials. Far city: lit lancets, bridge lanterns, two cathedrals with rose windows | `17addb6` |

Audited and kept: every host clip (about, experience, education, skills, focus, stats, projects), the T seat and its wave, the contact place, the intro at 1280 and 400 (bolt from the hand to the lantern, the lantern chain, the original wave, the teleport to the T). Checks at `17addb6`: full OK (164), probes OK, sideways 0 at 8 widths, scroll at 1.5x 58.8-59.5 fps with no gap over 100 ms.
