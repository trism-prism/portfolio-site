# retro-room: one board, one order, hidden until the reveal

**Kind:** a request through a gate, allowed or denied, into a log. **Copied from:** `LedgerScene` (rows read on the left hold at a check in the middle and slide into the saved list; the last one is refused and never lands; a refresh then rides out to the right panel). **Scene:** `scenes/RetroRoomScene.tsx`. syncboard's cover is copied from `mcp/MemoryVariant`, so the two board covers stay apart.

## What it does

From the public repository (`trism-prism/retro-room`, `main` at `802ca4a`: `README.md` "Sync model", `server/app/realtime/ops.py`, `presenter.py`, `oplog.py`, `rooms.py`, `client/src/board/store.ts`, `useRolledBack.ts`). Every mutating op runs through `run_op`: one transaction that starts with `UPDATE boards SET seq = seq + 1 … RETURNING`, so the board row lock serializes all writes and `seq` is a gap-free commit order. Phase gates are checked under that lock ("a vote that arrives 5 ms after `vote → discuss` is rejected whole", `phase_closed`). Each op writes a `board_ops` row and a `NOTIFY`; every worker delivers from the log in seq order, rendered per recipient by `present_note`, so during `write` another person's note arrives with no text. A phase change broadcasts a per-recipient snapshot, so `write → group` reveals every note in one step. The client shows its own op at once (optimistic) and rolls it back when the server rejects it.

| Part        | What it is                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| `TAB A`     | the facilitator's board: their own notes in text, teammates' notes as "writing" placeholders, the phase button |
| `RUN_OP`    | the one write path: the board row lock, the seq bump and the phase check                                    |
| `BOARD_OPS` | the op log, one row per committed op, in seq order                                                          |
| `TAB B`     | a teammate's board, on any worker, fed from the log; the phase stepper in its header                         |

**Story (K-18):**

1. A's new note goes out as `note.create`. It holds at `RUN_OP` (the lock, the seq) and lands as the next row of `BOARD_OPS`; in tab B it arrives as a placeholder with no text.
2. A presses the phase button: `phase.set` takes the next seq and lands below it.
3. The contrast: a note A sent a moment too late reaches `RUN_OP` after the phase moved on. The chip flashes amber (`phase_closed`), nothing is written, and the pending card in tab A rolls back.
4. The log delivers the phase change to tab B: the stepper moves to Group, and every placeholder slides off its note, revealing the text in both tabs at once.

**Forms per hop (K-23):** the ops are tint packets that hold at the lock (a hold, LedgerScene's check). A committed op is a row that slides in (`x` −4 to 0). The refused op stops at the chip, which flashes amber, and its optimistic card shrinks out (scale to 0.4, the client's rollback). The delivery to tab B is a lesser 4 px packet from the new row. The arrival changes the target: a placeholder lands (`y` 4 to 0), and the reveal is a cover sliding off (`y` −4 while it fades) as the new stepper step and the arrived note's text land.

**Labels (3 and the chip):** `TAB A` (tint `cc`), `BOARD_OPS`, `TAB B`; the `RUN_OP` chip as LedgerScene's `SHA256`. **Packets (4):** the note, the phase change, the late note, the delivery. **Animated nodes (12):** the send cursor, four packets, two landed rows, the amber flash, the late card, the arriving placeholder, the covers, the reveal.

## Storyboard (6 s loop, LedgerScene's beats)

| Beat     | Loop fraction | What happens                                                                  |
| -------- | ------------- | ----------------------------------------------------------------------------- |
| Rest     | 0             | both tabs with notes and placeholders, the chip, the log's earlier rows        |
| Note     | 0.04–0.25     | the cursor on A's new note; it holds at `RUN_OP` and lands as a row            |
| Arrives  | 0.25–0.3      | in tab B, the note lands as a placeholder                                      |
| Phase    | 0.22–0.38     | the cursor on the phase button; `phase.set` holds and lands as the next row    |
| Too late | 0.34–0.56     | a pending card in A; its op is refused amber at the chip; the card rolls back  |
| Deliver  | 0.55–0.62     | a 4 px packet from the phase row to tab B                                       |
| Reveal   | 0.62–0.7      | the stepper moves on; every placeholder slides off; the arrived note's text lands |
| Hold     | to 0.9, 0.94  | everything holds, then fades together; the placeholders return in the clear     |
