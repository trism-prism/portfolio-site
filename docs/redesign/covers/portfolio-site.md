# portfolio-site: the companion settles

**Kind:** a product UI, a site. **Copied from:** `PortfolioScene` (the column on the left, a point where the packet holds, and the page on the right scrolling under a fixed frame in a nested, clipped svg). **Scene:** `scenes/SettledHostScene.tsx`. Built from this repository's code and approved by Tristan on 2026-12-05.

## What it does

This site, as its code runs. `components/world/World.tsx` paints the world behind the page off the main thread: `paint.worker.ts` runs each paint job (`paintJobs.ts`: `far`, `top`, `hall`, `stripA`, `stripB`), encodes it to a PNG data URL and hands it back. The layers move with the scroll at their own rates (`RATE = { far: 0.08, halls: 0.3 }`). The companion, Facet, follows the reader across ten hosts (`mascot/travel.ts`): the hero's T, the ledge on each section's heading, and the footer's bench. It teleports when scrolling stops with a host's section at least 40 % in view, "so scrolling past one does nothing", and it stays at the last host it reached. Projects' host kneels at an anvil (`mascot/places.ts`).

| Part   | What it is                                                                            |
| ------ | ------------------------------------------------------------------------------------- |
| WORKER | the paint worker's jobs, each with its own mark: far city, crowns, hall storey, strips |
| PNG    | the encode, where each painted layer holds before it's handed back                    |
| page   | nav, the hero with Facet on its T, Experience, Education, Projects (cards, the anvil) |
| layers | behind the page: the far city's roofs, and the two towers' crowns and shafts          |

**Story (K-18):** Tristan, 2026-12-05, after the first version: show several layers being added, not one.

1. The worker paints three jobs in turn: the far city, the towers' crowns, the hall storeys. Each holds at the encode (PNG), rides to the page, and its layer lands behind it, so the backdrop builds up.
2. The page scrolls to Projects. Each layer moves at its own rate: the far city at 0.08 of the page, the towers at 0.3.
3. The contrast, something the product does: the page passes Experience and Education without stopping, so nothing teleports there, and Facet scrolls away on the hero's T. Once the page settles on Projects, Facet teleports onto its ledge, beside the anvil.

**Forms per hop (K-23):** each job is a packet in the tint with a hold at the encode (the worker is encoding), and the encode pip answers each hold. A marker steps down the job rows. Arrival changes the target: each layer lands (`y` 4 to 0). The view scrolls, and the layers move at their own rates (parallax). The teleport is a ring ripple and a pop with an overshoot (0.4 to 1.2 to 1).

**Labels (2):** `WORKER`, `PNG`. **Packets (3)**, one per job, never more than 2 on screen. **Animated nodes (12):** the job marker, the three packets, the encode pip, the far city, the crowns, the shafts, the scroll, the ring, Facet, and the sections above Projects (hidden while scrolled out of the clipped viewport; `covers.cjs` measures the extent without the clip, K-5; the crowns hide the same way inside their own loop).

**Detail and motion** (Tristan, 2026-12-05: "higher quality", the art and the motion). The far city is two bands (distant roofs with a spire; nearer houses with gables, a dome and chimneys) with two lit windows. Each tower's crown has a finial, a spire, a crenellated parapet and an oculus; its shaft has double cornices and arched windows, one lit with a glow. Facet is drawn as the Prism Spellblade: hood, cape, faceted crystal body, legs and a blade. Headings sit on stone ledges, the cards carry small covers, and the anvil has a horn and a foot. In motion, the job highlight slides between rows instead of jumping, each layer lands over 0.3 s from 6 units down, the encode pops with an overshoot, the scroll takes about 1.1 s, and the teleport ring grows from 0.85 to 1.6.

## Storyboard (6 s loop)

| Beat      | Loop fraction | What happens                                                    |
| --------- | ------------- | --------------------------------------------------------------- |
| Rest      | 0             | the worker's four jobs, the page at its hero, Facet on the T    |
| Far city  | 0.03–0.17     | the far job is painted, holds at PNG, the roofs land            |
| Crowns    | 0.15–0.29     | the crowns job, the same way; the towers' tops land             |
| Storeys   | 0.27–0.41     | the hall job; the shafts land, each with one lit window         |
| Scroll    | 0.43–0.61     | to Projects, past Experience and Education; layers at 0.08, 0.3 |
| Settle    | 0.645–0.75    | Facet teleports onto Projects' ledge, by the anvil              |
| Hold      | to 0.82       | Projects holds (the Reduced still, 0.8)                         |
| Clear     | 0.82–0.95     | Facet fades, the layers fade, the page scrolls home             |

## Checks (2026-12-05)

- `cover-standard.test.ts` passes.
- `covers.cjs check portfolio-site PortfolioScene,ExtensionScene,CostScene` (after the three-layer change): 12 animated nodes, at most 2 packets on screen, extent top 16, width 268, height 155, all in range. It still reports `ok: false` for `labelsMax 0`, two colours (`rgb(12, 17, 27)`, `rgb(38, 48, 69)`) and 9 px labels; the approved syncboard cover reports the same four today, so they're drift in the harness or the lab, not this cover.
- The sheet's 10 % frames show the page unscrolled, for this cover and for `PortfolioScene` alike (the seek doesn't move the scrolled group); the stepped clip (`clip.cjs`) and the site show the scroll.
