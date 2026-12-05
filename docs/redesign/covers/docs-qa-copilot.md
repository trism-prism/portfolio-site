# Q&A Docs RAG: retrieval with page citations

**Kind:** a pipeline, input transformed step by step. **Copied from:** `LedgerScene` (three panels read left to right, a text chip between the first two where each item holds while it's checked, a 4 px packet into the last panel). **Scene:** `scenes/CitedAnswerScene.tsx`. Round 44 rebuild, on K-17 to K-24.

## Mechanism

From the repository (`docs-qa-copilot`: `lib/retrieve.ts`, `lib/answer.ts`, README):

- Chunks never cross a page, so each chunk carries its page.
- The question is embedded locally with `bge-small-en-v1.5`; pgvector returns the `K = 8` nearest chunks by cosine distance. There is no score cutoff: it always returns the nearest.
- Each retrieved chunk goes to Claude as its own document, titled with its page, so a citation maps to exactly one page.
- When the documents don't answer, Claude replies "Not found in these documents." with no citations. The model decides that, not the scores. Round 42's storyboard had the low scores causing it; this one doesn't.

| Part      | What it is                                                         |
| --------- | ------------------------------------------------------------------ |
| QUESTION  | the chat: two questions asked in turn, the input field             |
| BGE-SMALL | the embedding, a chip between the panels                           |
| PGVECTOR  | the chunks table: each row a page chip, text, and a similarity bar |
| ANSWER    | the streamed answer, then the citations list with pages            |
| NOT FOUND | the reply to the second question                                   |

**Story (K-18):**

1. The first question is embedded at the chip and scored against every chunk; the nearest light.
2. Their passages go to the answer, which streams; the cited line takes its page chip, and the source chunk and its citation light.
3. The contrasting case: the second question is embedded and its nearest chunks still go to Claude, but they don't cover it. The answer is NOT FOUND, with no citation.

**Forms per hop (K-23):** each question is a packet that holds at the chip while it's embedded (the chip lights). A marker steps from the first question to the second. Scoring fills every chunk's bar at once, as the database does. The nearest light as row bands. The passages are smaller packets into the answer. The answer is text written left to right, and the citation is arrival changing the target: the page chip, the source row and the citation row light together. NOT FOUND is a label that appears on its beat.

**Labels:** `QUESTION`, `PGVECTOR` (tint `cc`), `ANSWER`, `NOT FOUND` (on its beat), plus the `BGE-SMALL` chip. **Packets (4):** two questions, two passages. **Animated nodes (12):** the question marker, two question packets, the chip, the scores, the nearest rows, two passage packets, two answer lines, the citation, NOT FOUND.

## Storyboard (6 s loop)

| Beat        | Loop fraction | What happens                                                                       |
| ----------- | ------------- | ---------------------------------------------------------------------------------- |
| Rest        | 0             | both questions, the chip, seven chunks with pages, the empty answer and citations  |
| Ask 1       | 0.03–0.17     | the marker sits on question 1; it rides to the chip, holds (lit), on to PGVECTOR   |
| Score       | 0.17–0.24     | every chunk's bar fills; the nearest light                                         |
| Answer      | 0.24–0.42     | a passage rides over; two lines stream; the citation lights its page and source    |
| Clear       | 0.48–0.53     | the first answer clears; the marker steps to question 2                            |
| Ask 2       | 0.53–0.70     | rides to the chip, holds, on to PGVECTOR; the bars fill shorter, the nearest light |
| Not found   | 0.71–0.81     | a passage rides over; one line; NOT FOUND, no citation                             |
| Hold, clear | to 0.90, 0.94 | everything holds, then fades together                                              |
