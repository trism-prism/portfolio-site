# Lucid Blocks Co-op: the ownership handoff, with no action lock

**Kind:** a request through a gate, allowed or denied: messages between two peers, and a stale one turned away. **Copied from:** `WorkflowScene` (a caller card on the left, one panel on the right whose rows change, and packets riding the route between). **Scene:** `scenes/LeaseHandoffScene.tsx`. Story approved in round 67.

## Mechanism

From the repository (`trism-prism/lucid-blocks-coop-updated`, `mod/overrides/coop_mod/coop_manager.gd`, `chunk_authority.gd`):

- The guest sends `request_runtime_lease` with its loaded chunks.
- The host answers `lease_prepare`. The guest presyncs "without locking anything" and acknowledges (`acknowledge_runtime_lease`).
- The host sends `lease_switch` with the chunk and object diffs (`chunk_diff`, `object_diff`). The guest checks the hashes, installs the lease, and replies `lease_switched`. The host installs it and sends `lease_activated`.
- That is five messages after the request: prepare, ack, switch, switched, activated. The résumé calls it "a five-message ownership handoff with write-behind commits and stale-epoch rejection".
- `ChunkAuthority.install_lease` rejects an epoch at or below the current one (`if epoch <= lease_epoch`), and `_peer_epoch_ok` filters messages from a stale epoch.

| Part   | What it is                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| GUEST  | the guest's game, one panel: a dashed slot for the lease in its header, and its world below, a player mining a row of grass blocks |
| HOST   | the host's game: a panel of chunk rows                                                                                             |
| LEASE  | the row for the area the guest walked into; its owner chip is the lease                                                            |
| SWITCH | the label riding with `lease_switch`, the message that carries the diffs                                                           |

**Story (K-18):**

1. The guest asks for the lease. The host prepares, and the guest acknowledges. All the while, the guest keeps mining: there is no action lock.
2. The host sends the switch with the diffs. The lease chip leaves the host's row and pops into the guest's slot.
3. Switched and activated close the handoff, and the guest's lease lights green.
4. The contrast: a message from the old epoch arrives late. It's stopped on the way, in amber.

**Forms per hop (K-23):**

- **The messages:** one packet that rides the route back and forth, a leg per message, holding at each end between legs.
- **The switch:** a label that rides with its message.
- **The lease:** it travels as the thing itself. The host's chip dims, and the guest's dashed slot is filled with a pop.
- **The host while staging:** its LEASE row activates, from the prepare to the switch.
- **The guest's mining:** a player that walks along the grass and a marker on the block it mines, a block every 0.18 of the loop, never pausing. Round 69 made the world part of the GUEST panel and added the player, because Tristan found the separate world panel unclear.
- **The stale message:** a packet stopped partway along the route, with an amber pulse where it stops.

**State changes (K-24):** the chip pops from 0.4 with an overshoot; the host's row washes, then dims; the green pip pops; the mining marker steps on `x` and `y`; the amber pulse swells and settles.

**Labels (4):** `GUEST`, `HOST` (tint `cc`), `LEASE`, `SWITCH` (riding, tint `cc`). **Packets (2):** the messages, the stale message. **Animated nodes (10):** the messages, the riding SWITCH, the host row's wash, the host chip, the guest chip, the green pip, the player, the mining marker, the stale message, the amber pulse.

## Storyboard (6 s loop)

| Beat      | Loop fraction | What happens                                                                       |
| --------- | ------------- | ---------------------------------------------------------------------------------- |
| Rest      | 0             | the guest's panel and its world, the host's chunk rows, the lease chip on the host |
| Request   | 0.05–0.13     | guest to host                                                                      |
| Prepare   | 0.17–0.25     | host to guest; the host's LEASE row activates while it stages                      |
| Ack       | 0.29–0.37     | guest to host                                                                      |
| Switch    | 0.41–0.51     | host to guest, with SWITCH riding; the chip leaves the host, pops into the slot    |
| Switched  | 0.56–0.64     | guest to host                                                                      |
| Activated | 0.68–0.76     | host to guest; the guest's lease lights green                                      |
| Stale     | 0.8–0.86      | an old-epoch message stops partway; an amber pulse                                 |
| Mining    | throughout    | the guest's marker breaks a block every 0.18 of the loop, through the handoff      |
| Hold      | to 0.9, 0.94  | everything holds, then fades together                                              |
