# Formwork, the QA version: each case is compared with what's expected, and a mismatch is filed

**Kind:** a pipeline, input checked step by step. **Copied from:** `LedgerScene` (rows read one by one with a cursor, each checked, saved or refused). **Scene:** `covers/scenes/QaRunScene.tsx`, shown on the Experience card and in its window by `experience/scenes/FormworkQaScene.tsx`. **Scene key:** `qa-run`. The agent version stays: [formwork-agent.md](formwork-agent.md). Handoff: [R10](../handoffs/R10-formwork-qa-scene.md).

## Facts

- **The CV** (`Morton_Tristan_CV_2026_SWE.tex`, the Experience bullet `data/experience.json` cites): a 500+ test-case QA pass, 100+ Linear tickets, and a JWT auth-caching bug in the Next.js frontend that unblocked a Financials release test run of about 490 cases. The numbers in the site match it.
- **The method,** from Tristan's own QA notes and the run sheet (the shape only; nothing from the private repository is copied here): written cases with steps and an expected result, run on a test build signed in as a given role; what's seen is compared with what's expected and the case is marked; a failure gets a screenshot and a Linear ticket with steps, expected and actual, after a check for an existing one.

The scene shows the method, not one bug (round 70), so the auth-caching bug stays in the text. It shows no counts, no product screen and no real defect.

## Concept

Three directions went to Tristan as stills (2026-11-29): the run (case, compare, ticket), every role seeing only what it should, and a desktop and phone pass. **He chose the run,** with one change: the "expected" chip sat squeezed in the gap between the list and the build, so the layout should change until it isn't awkward. It is now its own card under the build, as wide as the build, holding the expected value directly below the row that's checked.

## Mechanism

| Part     | What it is                                                                              |
| -------- | --------------------------------------------------------------------------------------- |
| CASES    | the written test cases, each with a result box; two already ticked, the run under way   |
| BUILD    | the build under test, a screen of rows; one of its values is wrong from the first frame |
| EXPECTED | what the case says should be there, under the build, in the build's own columns         |
| TICKETS  | the tracker: two tickets already filed, and a dashed place for the next                 |

**Story (K-18):**

1. A case runs on the build. What's there matches what's expected (green), and the case is ticked.
2. The next case runs. The value doesn't match (amber): the build shows less than expected.
3. A screenshot of that row is filed as a ticket, with expected and actual, and the case is marked.
4. The run goes on: the next case matches and is ticked. The contrast with step 2 is the point.

**Forms per hop (K-23):**

- A case running is a packet, from its row in the list to the value it reads.
- The checked row is a highlight that steps down the build; the list's cursor steps down with it, as Ledger's read cursor does.
- The expected value is written into its card, left to right, and cut and rewritten for each case.
- A match lights the card green; a mismatch lights the card and the build's row amber, with a dashed outline where the value should reach.
- The screenshot travels as the thing itself, from the row to the ticket.

**State changes (K-24):** a tick pops in from 0.4; the ticket rises 4 units into its place with the case's mark; the expected value writes from the left; the highlights fade.

**Labels (4):** `CASES`, `BUILD`, `EXPECTED`, `TICKETS`. **Packets (3):** one per case run. **Animated nodes (12):** the cursor, three packets, the row highlight, the expected value, the match, the mismatch, the screenshot, the ticket with the failed case's mark, two ticks.

**Tint, frame, clock:** as the agent version: violet (`SCENE_TINT`), the Experience `Frame`, a 6 s loop.

## Storyboard (6 s loop)

| Beat   | Loop fraction | What happens                                                                     |
| ------ | ------------- | -------------------------------------------------------------------------------- |
| Rest   | 0             | two cases ticked, four open; the build; the empty expected card; two tickets     |
| Case 3 | 0.05–0.27     | the case runs (0.05–0.13), the value is written (0.16), green, ticked (0.23)     |
| Case 4 | 0.32–0.47     | the case runs (0.32–0.40), the value is written (0.43), amber (0.47)             |
| Filed  | 0.50–0.62     | the screenshot leaves the row and lands; the ticket rises in, the case is marked |
| Case 5 | 0.69–0.85     | the next case runs, matches, is ticked (0.85)                                    |
| Clear  | to 0.9, 0.94  | everything holds, then fades together                                            |
