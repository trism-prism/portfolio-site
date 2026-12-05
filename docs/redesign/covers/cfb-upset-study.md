# Predicting College Football Upsets: the study's machinery

**Kind:** a pipeline: input transformed step by step. **Copied from:** `PredictorScene` (an input panel on the left, the transform in the middle, the results on the right). **Scene:** `scenes/UpsetStudyScene.tsx`. Story approved in round 71, from the repository alone.

## What it does

The README: the study asks whether "NCAA FBS game outcomes [are] predictable beyond the betting market's closing spread". From the code (`run_study.py`):

- `cfb/api.py` pulls the games from the CollegeFootballData API.
- `cfb/etl.py` cleans them, keeping FBS-vs-FBS only ("both teams must be in /teams/fbs for that season").
- `fit_spread_logit` turns each spread into the favourite's win chance.
- `cfb/simulate.py` replays the seasons (10,000 trials) and counts the upsets.

No result or finding is on the cover.

| Part        | What it is                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------- |
| API         | the games, as rows of two teams and the spread                                                    |
| SPREAD      | the curve that turns a spread into the favourite's win chance                                     |
| MONTE CARLO | the replays: a histogram of how many upsets each replayed season has, under its axis title UPSETS |

**Story (K-18):**

1. The games land from the API. A game against an FCS team (its dashed chip) is dropped.
2. One game's spread rides onto the curve's axis, up to the curve, and across: its win chance.
3. The chances feed the Monte Carlo. The histogram of upset counts builds up over the replays, and the real season's count is ringed among them.

The contrast, something the study does: the FCS game is dropped when the data is cleaned.

**Forms per hop (K-23):** the games land 4 units. The dropped game slides out as it fades. The read is a packet along the spread, up to the curve (a pulse where it meets it) and across to the chance, whose bar is written left to right. The chances ride to the Monte Carlo as a 4 px packet. The histogram fills from its axis. The real count's bin is ringed, popping from 0.4.

**Labels (4):** `API`, `SPREAD`, `MONTE CARLO`, `UPSETS`. **Packets (2):** the read, the chances. **Animated nodes (8):** the games, the dropped game, the read, the pulse on the curve, the chance, the chances, the histogram, the real count.

## Storyboard (6 s loop)

| Beat       | Loop fraction | What happens                                                 |
| ---------- | ------------- | ------------------------------------------------------------ |
| Rest       | 0             | the empty games table, the curve, the histogram's empty bins |
| Games      | 0.04–0.2      | the games land; the FCS game slides out                      |
| Read       | 0.22–0.47     | the spread rides onto the curve and comes off as a chance    |
| Replays    | 0.46–0.8      | the chances feed the Monte Carlo; the histogram builds       |
| Real count | 0.82–0.86     | the real season's bin is ringed                              |
| Hold       | to 0.9, 0.94  | everything holds, then fades together                        |
