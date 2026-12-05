# 2D Visibility & Lighting Engine: one ray, two methods

**Kind:** a product UI. **Drawn from:** the app itself (the floor with its walls and light, the side panel with the Method toggle and the One ray legend: `docs/images/simple_follow_ray_grid.png`), with upstream's `GalleryScene` for the pill marker and dimming. No kit cover is an arena, so the floor is drawn from the app. **Scene:** `scenes/RayWalkScene.tsx`. Round 44 rebuild, on K-17 to K-24.

## Mechanism

From the repository (`2d-visibility-engine`, README and the app):

- A ray at every wall end; the nearest wall hit on each ray; the hits join up as the lit area.
- Two methods, one result. **All walls** (the baseline): "Every ray tests every wall." **Grid**: "Each ray tests only walls in the squares it crosses." The README shows exactly this as a pair of pictures: "Orange = walls tested", "Orange = tested, grey = skipped".
- The app's Method toggle switches between them; its One ray view lights the squares a ray passes, in order, and marks where it hits.

The app's Work meter (wall tests per method) is left out: K-17, no benchmark races. The contrast shows as how many walls light.

| Part             | What it is                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Floor            | 11 × 7 squares, short walls spread out like the Forest scene, the light                     |
| ALL WALLS, GRID  | the app's Method toggle                                                                     |
| CHECKED, SKIPPED | the app's legend: checked walls orange, skipped grey                                        |
| Lit area         | computed in the cover from the same walls (a ray at every wall end and corner, nearest hit) |

The ray's squares (an Amanatides-Woo walk), the walls it checks (a segment-square clip), its hit and the lit area are computed when the module loads, so the drawing is the real geometry.

**Story (K-18):**

1. All walls: every wall lights orange, and the ray rides out to its hit.
2. The contrasting case, the toggle stepped to Grid: the same ray, and only the squares it crosses light, in order, with the walls inside them. The rest stay grey. Same hit.
3. All the rays fan out from the light; the lit area's outline draws, then it fills.

**Forms per hop (K-23):** the toggle is a marker that steps between pills. Every wall lighting at once is the baseline's all-tests. The ray is a packet with its route lit behind it. Under Grid, a sweep in step with the ray lights its squares and their walls. The hit is a mark that pops in. The fan and the outline draw on, and the area fills.

**Labels (4):** `ALL WALLS`, `GRID`, `CHECKED`, `SKIPPED`. **Packets (2):** the ray head, once per method. **Animated nodes (12):** the toggle marker, all walls checked, two ray heads, two lit rays, the grid reveal, its squares and walls, the hit, the fan, the outline, the fill.

## Storyboard (6 s loop)

| Beat        | Loop fraction | What happens                                                           |
| ----------- | ------------- | ---------------------------------------------------------------------- |
| Rest        | 0             | the floor, grey walls, the light, the toggle on ALL WALLS, the legend  |
| All walls   | 0.04–0.31     | every wall lights orange; the ray rides to its hit (0.08–0.19)         |
| Toggle      | 0.30–0.34     | the marker steps to GRID                                               |
| Grid        | 0.37–0.61     | the ray rides again; its squares and their walls light in order        |
| Lit area    | 0.62–0.76     | the rays fan out; the outline draws; the area fills from 0.72          |
| Hold, clear | to 0.90, 0.94 | everything holds, then fades together; the toggle returns while hidden |
