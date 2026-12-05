# prism-studio-kit: one hook for every agent

**Kind:** a request through a gate: calls fan in to one port, and a reply rides back to each caller. **Copied from:** `WorkflowScene` (caller cards on the left, one shared library panel whose rows fill, and a check riding back to each caller). **Scene:** `scenes/SharedHookScene.tsx`. Story approved in round 67.

## Mechanism

From the public repository (`trism-prism/prism-studio-kit`: `install.ps1`, `hooks/run.mjs`):

- `install.ps1` registers the one handler, `hooks/run.mjs`, in both `~/.claude/settings.json` and `~/.codex/hooks.json`.
- On PreToolUse, `run.mjs` reads the tool call's JSON, extracts the target paths (`extractTargetPaths`, from `file_path`-style fields or patch headers), and flags governance files: the settings, CLAUDE.md, the Codex config and `C:\Studio\prism\`.
- A flagged path answers `permissionDecision: 'ask'` (`askDecision`): the call waits for the person. The hook asks and never denies. Anything else passes.
- **Round 69:** the agents are not named on the cover. Tristan: the set-up works for any CLI harness, not only Claude Code and Codex.

| Part    | What it is                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| AGENTS  | two unnamed agent cards, each with a name stand-in and its tool call                                          |
| RUN.MJS | the one hook both are registered to: its rows are its steps; one row is the governance list, with three chips |
| ASK     | the decision on a governance file, shown on its beat                                                          |

**Story (K-18):**

1. One agent edits an ordinary file. The call rides to `run.mjs`, the path row fills, nothing on the governance list matches, and a green check rides back to it.
2. The other edits CLAUDE.md. The call rides to the same port, the path row fills, the governance row lights on its CLAUDE.md chip, and the answer rides back: ASK. The call waits at the card for a person.
3. The same hook served both agents, whichever harness they run in, which is the point of the kit.

**Status colour:** round 67's story drew the ask in peach. The kit allows only green and amber as status colours (K-2), and amber means a deny, which the hook never gives. So the ask is drawn in the cover's tint, as something waiting: the reply in tint, a pip that keeps pulsing, and the ASK label.

**Forms per hop (K-23):** each call is a packet in the tint at 5 px. Its arrival changes the target: the path row fills, as Workflow's rows do. The pass is a different packet, green at 4 px, with a green pip at the caller. The governance match is a panel row activating. The ask is a reply packet in the tint, then a pip whose ring keeps rippling while the call waits.

**State changes (K-24):** the rows fill with `scaleX`; the governance row and its chip activate; the pips pop from 0.4; the waiting ring ripples, swelling 1 to 1.6, twice.

**Labels (3):** `AGENTS`, `RUN.MJS` (tint `cc`), `ASK` (tint `cc`, on its beat). **Packets (4):** the first agent's call, the green pass, the second agent's call, the ask. **Animated nodes (11):** two calls, the pass, the green pip, two path-row fills, the governance row, the ask, the tint pip, its ring, the ASK label.

## Storyboard (6 s loop)

| Beat        | Loop fraction | What happens                                                        |
| ----------- | ------------- | ------------------------------------------------------------------- |
| Rest        | 0             | both agents, the hook with its rows, the shared port                |
| First agent | 0.05–0.15     | its call rides to the port                                          |
| Read        | 0.16–0.24     | the path row fills                                                  |
| Pass        | 0.27–0.37     | the green check rides back; its pip pops green                      |
| Second      | 0.42–0.52     | the other agent's call rides to the same port                       |
| Read, match | 0.53–0.62     | the path row fills; the governance row lights on its CLAUDE.md chip |
| Ask         | 0.64–0.76     | the answer rides back in the tint; the pip pops, ASK shows          |
| Wait        | 0.76–0.9      | the pip's ring keeps rippling: the call waits for the person        |
| Clear       | 0.94          | everything fades together                                           |
