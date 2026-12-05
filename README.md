# portfolio-site

This is my portfolio, live at [tristanmorton.com](https://www.tristanmorton.com/). It's one long page set in a dark, rainy, pixel-art stone city: you scroll down through the sections, a little hooded mascot follows along, and the lanterns stay lit the whole way.

It's React 19, TypeScript, Vite 8, Tailwind v4 and Motion. There's no backend. The only things the browser talks to are EmailJS (when someone sends a message) and a public contributions API (for the GitHub heatmap).

## What's on the page

Eight sections, in order: About, Experience, Education, Skills, Projects, Focus areas, Stats and Contact. News and Achievements are built but hidden until I have something real to put in them.

- **Intro.** A short (about three second) lantern-lit canvas intro plays when you load the home page, then hands off to the page. It's skipped for deep links like `/#projects`, in Reduced motion, and when your OS asks for less motion.
- **Site Index.** Press `/` or Ctrl/Cmd+K for a searchable tree of every section, project and role.
- **Settings.** The gear in the nav sets Motion (Full or Reduced), the Watch (Midnight Downpour or Twilight), Ambience (rain, a forge crackle by Projects, a few UI chimes) and Licenses.
- **Clock tower.** The tower behind About and the sections after it has a dial that tells the time from your own clock.
- **404.** It's built with the same pieces as the home page, with the mascot sitting on the sign.
- **Print.** Printing gives a clean, plain version of the page.

## How it's put together

The page has two layers. The text and cards are ordinary React. Behind them is a painted world: stone walls, towers, rain and lit rain, drawn onto canvases in a worker. Each section also gets its own piece of architecture (a viaduct, a tower bay, a bench by the footer) painted from a shared kit.

```
index.html, 404.html     the two Vite entry pages
data/*.json              all the copy and facts: the one place content lives
public/                  résumé PDF and page images, social image, icons, project images
scripts/                 data validation, the public-readiness gate, résumé build, weekly sync, check.ps1
src/
  pages/<section>/       one folder per section (About, Experience, Projects, Stats ...)
    projects/covers/     an animated canvas cover for each project
    experience/scenes/   the animated scene in the Experience window
    services/animations/ the Focus areas scenes
  components/
    world/               the painted backdrop: paint worker, stone, rain
      arch/              per-section architecture, the clock tower, the 404 scene
    layout/              nav, hero, intro, footer and its scene
    mascot/              sprite playback and how the mascot travels down the page
    ui/                  site index, modals, annotations, licenses window, shared bits
  data/                  typed readers for data/*.json
  hooks/, utils/         preferences (motion, watch, ambience), navigation, the ambience engine
  styles/, index.css     the stone-and-lantern CSS layer and the world's weather effects
  notFound/              the 404's entry script
  lab/                   a dev-only page for looking at covers on their own
  __tests__/             most of the tests
docs/                    the design record, the style spec, content guides, task notes
tools/                   sprite pipeline, brand and icon scripts, review harnesses
```

### Content is data

Everything you read on the site comes from `data/*.json`. `scripts/validate-data.js` checks those files against their types and copy keys, and the build refuses to run if they don't match. On build, `scripts/machine-view.js` also writes `llms.txt`, `index.md` and `rss.xml`, and the data is published as `/data/<name>.json`.

### Résumé

`public/resume.pdf`, its page images and the in-page web view all come from one run of `pnpm resume:build`, which compiles the LaTeX source for my résumé (it lives in a separate repo). `pnpm check:public` fails if the build is stale.

### Weekly sync

A GitHub Action opens a pull request once a week to refresh the facts that come from public APIs: open-source PR status, stars, project versions and the GitHub card. I review it before it merges. Nothing is ever pushed straight to `main`.

## Running it

You need Node 26 or newer and pnpm 12.

```sh
pnpm install
pnpm dev            # Vite's default port, 5173 (I run it on 3217)
pnpm build          # static site in build/
pnpm preview        # serve the build locally
```

Checks, from lightest to heaviest:

```sh
pwsh -File scripts/check.ps1 -Tier fast    # formatting, lint, types
pwsh -File scripts/check.ps1 -Tier quick   # + data validation and tests
pwsh -File scripts/check.ps1 -Tier full    # + dependency audit and the build
pnpm check:public                          # nothing placeholder or leftover ships
```

CI runs the same steps in the same order (`.github/workflows/ci.yml`), and `main` needs it green. Vercel deploys `main`.

Some tests are guard rails on purpose. One fails if a colour literal appears outside the palette, and another fails if the lantern CSS tokens drift from their definitions. If one of those trips, it's usually telling you where the new thing should go.

## Docs and tools

`docs/redesign/README.md` is the long design record: every round, what was decided and why. `docs/redesign/STYLE-SPEC.md` is the style rules, and `docs/content/` is how to change copy and projects. `tools/` is the sprite pipeline (poses are generated with PixelLab, then cleaned up by scripts), the scripts that make the mark and icons, and the headless captures and probes I use to check the site.

## License

The code is GPL-3.0. The full text is in [`LICENSE`](LICENSE), `NOTICE.md` lists what the project builds on and what changed, and the same license and notices are on the site under Settings → Licenses.
