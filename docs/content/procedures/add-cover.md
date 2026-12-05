# Add a cover

Every project has exactly one animated cover, made to upstream's standard: [STYLE-SPEC §9](../../redesign/STYLE-SPEC.md) (K-1 to K-24) and the measured values in [kit-constants.json](../../../scripts/lib/kit-constants.json). The reference behind these steps, with the kit covers sorted by kind, is [covers/README.md](../../redesign/covers/README.md). Never draw by eye, and never start from a family cover.

The process changed in round 42, after rounds 40 and 41 were sent back: what goes in a cover is settled on stills before anything is animated, and every cover is built from a copy of upstream's nearest kit cover, so its timing, spacing and density come with it.

1. **Read the project.** Its repository, not only `data/projects.json`: the real parts, names and flow (an endpoint, a table, a function, a constant). Every name that goes on the cover is checked there.
2. **Mechanism brief** in `docs/redesign/covers/<slug>.md`, held against K-17 to K-24: the project's 3 to 6 parts under their real names, the one story in 3 or 4 steps with its contrasting case, any pass or deny point, the form the flow takes on each hop and the fact behind it (K-23; the forms are in covers/README.md, "How a flow moves"), 0 to 4 labels (2 to 12 capitals each), and the nearest kit cover by kind, by scene name (from the table in covers/README.md). That cover is the one you copy.
3. **Storyboard** in the brief: the beats as fractions of a 6 s loop (5.6 s allowed), a hold to 0.9, gone by 0.94; the first frame shows the whole diagram (Reduced holds it).
4. **Build** by copying the nearest kit cover's file to `src/pages/projects/covers/scenes/<Name>Scene.tsx` and changing its content, keeping its structure: its stage layout, its panel sizes, its routes and stops, its trail lengths and its beat lengths. Imports are the kit (`../kit/primitives`, `../kit/sceneTokens`) and this site's `../kit/beats` (K-1a). Named constants for every box and point inside the composition box (x 26–294, y 16–170).
5. **Register** it in `src/pages/projects/covers/coverRegistry.ts`:
   - `const <Name>Scene = lazy(() => import("./scenes/<Name>Scene"));` with the other lazy imports;
   - `"<slug>": { Scene: <Name>Scene },` in `COVER_BY_SLUG`, under its category's comment.
6. **Look at it frame by frame** before any check: `node <repo>/tools/review/clip.cjs <out> <slug> 1 20` steps one loop on the lab clock, then tile the frames with ffmpeg and look at every tile. Fix what you see.
7. **Static check:** `pnpm test -- cover-standard` (it holds every file in `covers/scenes/` to the rules and keeps upstream's reference files untouched).
8. **Rendered check:** with the dev server up (launch config `dev`), from a scratch folder:
   `node <repo>/tools/review/covers.cjs <out> check <slug> <three reference scenes, comma separated>`, for example `... check kiln ForgeScene,LedgerScene,PredictorScene`. It compares the cover with the range the 21 kit covers span and writes `sheet-<slug>.png` with the references beside it. Fix until it reports `"ok": true`, and look at the sheet yourself.
9. **Review in two passes**, each riding on a board round that's happening anyway:
   - **Concept:** the storyboard as stills (the rest frame and the key beats, from `clip.cjs` frames), with the story in words. Tristan approves what the cover shows before its motion is reviewed.
   - **Motion:** a clip of two loops, `node <repo>/tools/review/clip.cjs <out> <slug>` (stepped at 30 fps, so no frame is dropped), and the sheet. Tristan's verdict is the last check (K-15).
10.   **The three steps** from the [content guide](../README.md).
