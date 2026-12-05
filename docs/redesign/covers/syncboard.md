# syncboard: one board, two tabs

**Kind:** memory, a store that's written and read. **Copied from:** `mcp/MemoryVariant` (two clients on the left, the hub, and the store on the right, where the new row slides in and pushes the rest down). **Scene:** `scenes/SharedBoardScene.tsx`. Story approved in round 73, from the repository alone.

## What it does

The README (`trism-prism/syncboard`, a private repo, read through `gh api` and never changed): "A multiplayer whiteboard. Open the link, draw, and a second tab sees every shape, edit and cursor move instantly." A small Node server speaks the y-websocket sync and awareness protocols and keeps one in-memory Yjs doc per room, snapshotted to disk. Cursors travel over awareness and are never stored. "Undo/redo uses `Y.UndoManager` scoped to the local user, so you only undo your own edits."

| Part  | What it is                                                               |
| ----- | ------------------------------------------------------------------------ |
| TAB A | one tab's board: A's rectangle, and B's circle, which is on both boards  |
| TAB B | the other tab's board: B's own circle, and A's rectangle once it arrives |
| SYNC  | the server: the room's document                                          |
| DISK  | the snapshots, newest first                                              |

**Story (K-18):**

1. A draws a rectangle. The change rides through SYNC (its ring answers) to B, where the rectangle appears.
2. B's cursor moves. The awareness update rides back, and A sees B's cursor, named.
3. The room is snapshotted: a new snapshot slides in on the disk and pushes the rest down.
4. The contrast, something the product does: A presses undo. Only A's own rectangle goes, in both tabs. B's circle stays.

**Forms per hop (K-23):** the change is a packet in the tint. The awareness update is a smaller, white one, since it's never stored. The snapshot is a 4 px packet to the disk, where the new row slides in and pushes the rest down, as Memory's does. The undo is the tint packet again, after a mark pops in A's header. Shapes are drawn in, pop in and fade out. Each cursor moves on `x` and `y`.

**Labels (4):** `TAB A`, `TAB B`, `SYNC` (tint `cc`), `DISK`. **Packets (4):** the change, the awareness update, the snapshot, the undo. **Animated nodes (12):** A's rectangle, the change, B's rectangle, the hub ring, B's cursor, the awareness update, A's view of the cursor, the snapshot, the new row, the push-down, the undo mark, the undo.

## Storyboard (6 s loop)

| Beat     | Loop fraction | What happens                                                |
| -------- | ------------- | ----------------------------------------------------------- |
| Rest     | 0             | both tabs with B's circle, the server, the disk's snapshots |
| Draw     | 0.04–0.1      | A's rectangle is drawn                                      |
| Sync     | 0.1–0.31      | it rides through the server to B and appears there          |
| Cursor   | 0.32–0.58     | B's cursor moves; A sees it, named                          |
| Snapshot | 0.56–0.7      | the room is snapshotted; the new row slides in              |
| Undo     | 0.69–0.83     | A's undo: its rectangle goes in A, then in B                |
| Hold     | to 0.9, 0.94  | everything holds, then fades together                       |
