# The Last Signal: a bearing to a fix

**Kind:** a pipeline: input transformed step by step. **Built on:** `PredictorScene`'s layout (the instrument on the left, what it produces on the right, the record below). No kit cover is close enough in subject to copy as a file. **Scene:** `scenes/BearingFixScene.tsx`. Story approved in round 73, from the repository alone.

## What it does

The README: "Corrow Radio, a small coast station, closes at 0600. You keep its last watch: one night, one desk, a gale coming in. You listen on the distress frequency, tune and take bearings, write the log and decide, minute by minute, who you can reach in time."

From the code:

- The direction-finder loop's null meter is `dfLevel` (`src/logic/signal.ts`). It's full at the true bearing and empty 25 degrees off.
- `readBearing` counts a reading within `DF_TOLERANCE = 3` degrees.
- The bearings are drawn on the chart from Corrow and from Scar Rock, and `intersect` (`src/logic/geo.ts`) finds where they cross.

| Part       | What it is                                                                |
| ---------- | ------------------------------------------------------------------------- |
| (receiver) | the call lamp, the DF loop's bearing scale with its marker, and the meter |
| NULL       | the meter: full at the null                                               |
| CORROW     | the station, on the chart's coast; its bearing is drawn first             |
| SCAR ROCK  | the second station; its bearing crosses Corrow's at the boat              |
| LOG        | the log, where the fix is written                                         |

**Story (K-18):**

1. A distress call comes in: the receiver's lamp flashes.
2. The loop turns. The reading tried short of the null doesn't count: an amber outline on the meter.
3. The loop turns on to the null. The meter is full, and the reading counts (green).
4. The bearing draws from Corrow, and Scar Rock's crosses it: the fix pops at the boat. It's written into the log.

The contrast, something the game does: the reading short of the null.

**Forms per hop (K-23):**

- **The receiver:** the lamp pulses twice. The marker steps along the scale and holds on each stop, while the meter, a bar that fills, rises with it.
- **The reading:** the short reading's outline flashes amber. The good reading's pip pops green.
- **The chart:** the bearings are routes that draw on with no packet, since something is written. The fix pops where they cross.
- **The log:** the entry is written left to right.

**Labels (4):** `NULL`, `CORROW` (tint `cc`), `SCAR ROCK`, `LOG`. **Packets (0).** **Animated nodes (9):** the lamp, the marker, the meter, the short reading, the reading that counts, the two bearings, the fix, the log entry.

## Storyboard (6 s loop)

| Beat     | Loop fraction | What happens                                                 |
| -------- | ------------- | ------------------------------------------------------------ |
| Rest     | 0             | the receiver, the chart with the coast and the boat, the log |
| Call     | 0.03–0.13     | the lamp flashes                                             |
| Short    | 0.1–0.26      | the loop turns part way; the reading there is refused, amber |
| Null     | 0.26–0.36     | the loop reaches the null; the reading counts, green         |
| Bearings | 0.37–0.55     | Corrow's bearing draws, then Scar Rock's crosses it          |
| Fix      | 0.56–0.59     | the fix pops at the boat                                     |
| Log      | 0.62–0.7      | the fix is written into the log                              |
| Hold     | to 0.9, 0.94  | everything holds, then fades together                        |
