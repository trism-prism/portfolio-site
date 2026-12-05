# Crumble Rumble: the floor falls away

**Kind:** a collection or grid whose items change state. **Built on:** the kit, in that kind. No kit cover is close enough in subject to copy as a file. **Scene:** `scenes/FallingFloorScene.tsx`. Story approved in round 73, from the repository alone.

## What it does

The README: "Roblox falling-tile survival game." From the code:

- `src/server/Round.luau` runs the round. Its 10 Hz scan cracks the tile under each player.
- `src/server/Arena.luau` turns a cracked tile to its crack colour, then drops it after `delay`.
- A player below `killY` is marked out (`markOut`), and the round ends when one player is left.

| Part      | What it is                                                                   |
| --------- | ---------------------------------------------------------------------------- |
| (floors)  | the hex floor, with the floor below glimpsed through the gaps                |
| (players) | two players: one in the tint who keeps moving, one in white who stands still |
| LIVE      | the round panel: the round's state and its players                           |
| CRACK     | the label on the first tile to crack                                         |
| OUT       | the label where player two falls                                             |
| WINNER    | the label when one player is left                                            |

**Story (K-18):**

1. The round is LIVE, with two players on the floor.
2. Player one's tile CRACKS under it. It steps off, and the tile drops. Then the same again on the next tile.
3. Player two stands still. Its tile cracks and drops, and it falls through: OUT, and its row in the panel is struck through.
4. The last one standing is the WINNER.

The contrast, something the game does: player two's fall.

**Forms per hop (K-23):**

- **A tile cracking:** a tint wash and outline with crack lines. Dropping, it falls 10 units as it fades.
- **The players:** they step on `x` and `y`, the person drawn apart in its own colours. The fall drops 16 units as the player shrinks and fades.
- **The round:** OUT and WINNER appear on their beat, and player two's row is struck through.

**Labels (4):** `LIVE` (tint `cc`), `CRACK` (on its beat), `OUT` (on its beat), `WINNER` (green, on its beat). **Packets (0).** **Animated nodes (12):** two players, three cracks, three drops, the strike-through, and the CRACK, OUT and WINNER labels.

## Storyboard (6 s loop)

| Beat    | Loop fraction | What happens                                           |
| ------- | ------------- | ------------------------------------------------------ |
| Rest    | 0             | the floors and the round panel                         |
| Players | 0.04          | both players appear on the floor                       |
| First   | 0.1–0.26      | player one's tile cracks; it steps off; the tile drops |
| Second  | 0.3–0.46      | the same on its next tile                              |
| Fall    | 0.52–0.68     | player two's tile cracks and drops; it falls: OUT      |
| Winner  | 0.76          | WINNER                                                 |
| Hold    | to 0.9, 0.94  | everything holds, then fades together                  |
