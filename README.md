# portfolio-site

This is my portfolio, live at [tristanmorton.com](https://www.tristanmorton.com/).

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
