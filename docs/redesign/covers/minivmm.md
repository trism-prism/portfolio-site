# minivmm: exits handled in the KVM_RUN loop

**Kind:** a request through a gate, allowed or denied: each exit is routed to the device that claims it. **Copied from:** `mcp/BedrockVariant` (a prompt panel, a hub, three lanes fanning out, and a result panel on the right). **Scene:** `scenes/ExitLoopScene.tsx`. Story approved in round 67.

## Mechanism

From the public repository (`trism-prism/minivmm`: `src/exits.c`, `src/dev/serial.c`, `src/dev/debug_exit.c`, `guests/hello.asm`, `docs/ARCHITECTURE.md`):

- `exits_run` loops: `ioctl(vcpu, KVM_RUN)` enters the guest and returns on each exit. `KVM_EXIT_IO` goes to `handle_io`, which tries `serial_io`, then `debug_exit_io`.
- `serial_io` claims port 0x3F8 and buffers each byte (4 KiB). The buffer is written by `serial_flush()` after the run.
- `debug_exit_io` claims port 0xF4. The byte written there ends the run and becomes the exit status (`DEV_EXIT`).
- An access that no device claims (`DEV_NONE`) prints "unhandled I/O port", dumps the registers (`dump_regs`) and returns 1.
- `guests/hello.asm` writes `hello` to the serial port a byte at a time, then exits 0 (`tests/expected/hello.out`).

| Part        | What it is                                                                  |
| ----------- | --------------------------------------------------------------------------- |
| GUEST       | the boot-sector program the vCPU runs (a code panel)                        |
| KVM_RUN     | the hub: the loop's entry into the guest, and where each exit comes back to |
| SERIAL      | the device lane for port 0x3F8; its track is the byte buffer                |
| DEBUG EXIT  | the device lane for port 0xF4                                               |
| (no device) | a dashed lane with no label: the port nothing claims                        |
| output      | the right panel: the flushed serial output, then the register dump          |

**Story (K-18):**

1. Five laps: each byte the guest writes exits `KVM_RUN`, rides to SERIAL, adds to the buffer, and the vCPU goes back in.
2. The guest writes its status to 0xF4: DEBUG EXIT ends the run. The buffer flushes, the `hello` line lands in the output, and exit 0 lights green.
3. The contrast: a write to a port no device owns. It reaches the empty lane, and nothing claims it: an amber pulse at the lane, the register dump lands in the output, and exit 1 lights amber.

**Forms per hop (K-23):** each byte is a packet on its own lap, out to SERIAL and back to the guest (the loop re-entering). Arrival changes the target: the buffer is a bar that fills a fifth per byte. The hub pulses on each exit. The exit is a packet to DEBUG EXIT, whose lane activates. Its result is the flush: the buffer empties as the output line lands (`y` 4 to 0), and a green pip pops. The stray write is a packet that stops at the empty lane's mouth, with an amber pulse there. The dump's lines land, and an amber pip pops.

**State changes (K-24):** the buffer steps in fifths and empties on the flush; the lane activates with a tint wash and outline; output lines land 4 units; the pips pop from 0.4.

**Labels (4):** `GUEST`, `KVM_RUN` (tint `b3`), `SERIAL`, `DEBUG EXIT`. **Packets (3):** the laps, the exit, the stray write. **Animated nodes (11):** laps, the hub pulse, the buffer, the exit, the lane wash, the output line, the green pip, the stray write, the amber pulse, the dump, the amber pip.

## Storyboard (6 s loop)

| Beat        | Loop fraction | What happens                                                            |
| ----------- | ------------- | ----------------------------------------------------------------------- |
| Rest        | 0             | the guest, the hub, three lanes (one dashed), the empty output          |
| Laps        | 0.05–0.43     | five laps out to SERIAL and back, each adding a fifth to the buffer     |
| Exit        | 0.46–0.55     | the exit rides to DEBUG EXIT, whose lane activates                      |
| Flush       | 0.55–0.6      | the buffer empties, the `hello` line lands, exit 0 pops green           |
| Stray write | 0.63–0.71     | a write rides to the dashed lane and stops at its mouth; an amber pulse |
| Dump        | 0.72–0.76     | the register dump lands, exit 1 pops amber                              |
| Hold, clear | to 0.9, 0.94  | everything holds, then fades together                                   |
