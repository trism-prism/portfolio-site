# Formwork: the AI agent reads at once and waits for you to approve a write

**Kind:** a request through a gate or policy, allowed or denied. **Copied from:** `AgentCoreScene` (callers on the left, a gateway that permits or denies, a tool registry, and a run beneath it that calls those tools). **Scene:** `covers/scenes/AgentGatewayScene.tsx`, shown on the Experience card and in its window by `experience/scenes/FormworkScene.tsx` (the same stage in the Experience frame, which letterboxes it in the wider slots). PLAN-growth §6 item 9. Round 55's concept was sent back (drawn from the CV's wording, not the code); round 56's, built from the code, was approved; round 57's motion was sent back as hard to follow without the written story, and round 58 rebuilt it to explain itself (approved), and round 59 put POSTGRES's label back, with a green check on the approval card in place of the word APPROVE (Tristan's call).

## Mechanism

Read from the platform's repository on its newest branch (2026-11-27; its agent code was current with the remote). The code sets the shape of the flow; this brief describes that shape only, with no file names, endpoints or code from that private repository. What's on screen stays generic, and nothing names the platform or the client. Facts, each checked in the code itself:

- **The gateway checks the JWT.** The browser reaches the platform through a gateway service that verifies the person's JWT. The gateway is a Spring service, not the Next.js app (the app holds and sends the token). It forwards requests, decisions and the answer stream to the platform.
- **The platform hands the run to the agent.** The platform (Spring Boot) queues the run and posts it to a separate AI service, which calls the model.
- **The tools are the platform's, over MCP.** The tools are the platform's own operations, registered as MCP tools and served as a catalogue. The AI service fetches the catalogue and calls a tool **directly on the platform**, as a signed service call. The tool call doesn't pass the gateway again.
- **A write waits for the person.** A read runs at once. A write needs a receipt first: the platform grants it as routine, or marks it pending, and the run waits until the person approves in chat. Only the person's own instruction counts as approval, never the model's. The decision goes through the gateway on the person's sign-in. A write without a receipt is refused.
- **The data is the platform's PostgreSQL.**
- **Accuracy checks** (CV) were run before go-live. Nothing in the code gates answers at run time, so the scene doesn't draw one. Round 55's accuracy pip is gone.

| Part            | What it is                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| (chat)          | the person's chat in the app, left: their line, and a reply line the agent's answer writes                                        |
| (approval card) | the approval card the platform puts in the chat when a write needs a yes, shown as a green check; a dashed place until it's asked |
| GATEWAY         | the gateway's JWT check: the request and the approval pass it (green); the answer comes back through it                           |
| MCP             | the platform's tool catalogue, a 3 × 3 grid; the read tool and the write tool the agent calls are outlined in the tint            |
| AGENT           | the AI service, under the catalogue                                                                                               |
| POSTGRES        | the platform's PostgreSQL, the cylinder where the approved write lands                                                            |

**Story (K-18):**

1. The person asks in chat. The request passes the gateway's JWT check (green) to the agent.
2. The agent reads: its call goes up to a tool over MCP, straight to the platform (not back through the gateway), and comes straight back.
3. The agent writes: the call goes up to the write tool and stops there. An approval card, a green check, appears under the person's chat. The contrast with step 2 is the point: a read runs at once, a write waits. (A routine write is granted without asking; the scene shows the case that asks.)
4. The approval leaves the card (green, and the card goes), passes the gateway to the agent, and the held write goes on into the database, where the new row drops in. The answer comes back through the gateway to the chat, and the reply line is written.

**Why round 57 was sent back, and what changed:** without the written story, Tristan couldn't tell what the agent's filling bar meant, what the two cards on the left were, why the second dot through the gate mattered, or why the bottom dot was stopped, and the held write didn't read as waiting for him. So:

- the tokenless caller and its amber stop are gone; the contrasting case is read against write, the one the code turns on;
- the wait is shown where the person is: the approval card appears in their chat, and the approval visibly leaves from it, in green;
- the run bar, the receipt slot and the done pip are gone (each needed explaining);
- the loop closes on the person: the answer returns through the gateway and writes the reply line;
- in round 58 POSTGRES's label gave way to the word APPROVE; in round 59 POSTGRES came back and the card carries a green check instead.

**Forms per hop (K-23):**

- The request, the agent's calls, the approval and the answer are packets, each a message in transit. The agent's read and write are one packet: up to the read tool and back, a step along the agent, up to the write tool, held, then on into the database.
- The approval is green, a yes; the others are the tint.
- The gateway lights green as the request and the approval pass, as the template's Cedar does.
- The called tools light as the calls reach them.
- The approval card (a green check) fills its dashed place ("a dashed slot is filled"), and goes as the approval leaves it.
- The written row drops into the cylinder.
- The reply is written into the chat ("a text stand-in is written").

**State changes (K-24):** the gateway lights and dims twice; the read tool lights, then the write tool, and both hold; the approval card scales in with its check and fades; the row drops in by `y`; the reply line writes left to right.

**Labels (4):** `GATEWAY` (centred above the gateway: inside it, the label outgrows the box on the phone strip), `MCP`, `AGENT`, `POSTGRES` (centred under the cylinder, which sits at x 273 so the label stays inside the composition box). **Packets (4):** the request, the agent's calls, the approval, the answer (at most 2 on screen). **Animated nodes (10):** four packets, the gateway's permit, two tool lights, the approval card with its check, the row, the reply.

**Tint:** the light's violet `#ac67f4` (`SCENE_TINT` in `experience/scenes/sceneRegistry.ts`, approved in round 55).

**Checks:** `cover-standard.test.ts` passes. `covers.cjs check AgentGatewayScene AgentCoreScene,GateScene:middleware,McpScene:bedrock` reports `"ok": true` in amber, the tint `reference-ranges.json` was measured in (drawn 0.090, 4 labels, 2 packets on screen, 10 nodes, extent 267 × 118 from y 22). In violet it reads drawn 0.072 against the 0.085 floor; the template `AgentCoreScene` reads 0.067 in violet, so the shortfall is the measure's brightness threshold meeting a darker tint, not a sparser drawing.

## Storyboard (6 s loop, the template's clock)

| Beat     | Loop fraction | What happens                                                                                          |
| -------- | ------------- | ----------------------------------------------------------------------------------------------------- |
| Rest     | 0             | the chat with its dashed approval place, the gateway, the tools, the agent, the database              |
| Request  | 0.04–0.22     | the request crosses the gateway (green 0.10–0.18) to the agent                                        |
| Read     | 0.25–0.35     | up to the read tool (lit at 0.29) and straight back                                                   |
| Write    | 0.35–0.43     | a step along the agent, up to the write tool (lit at 0.43); the call stops there                      |
| Asked    | 0.45–0.52     | the approval card, a green check, appears under the chat                                              |
| Approval | 0.52–0.67     | the approval leaves the card (which goes by 0.56), crosses the gateway (green 0.58–0.65) to the agent |
| Written  | 0.68–0.73     | the held write goes on into the database; the row drops in at 0.73                                    |
| Answer   | 0.75–0.89     | the answer streams back through the gateway to the chat (0.85); the reply line writes in by 0.89      |
| Clear    | to 0.9, 0.94  | everything holds, then fades together                                                                 |
