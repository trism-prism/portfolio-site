# Internship Scout Agent: postings scored against a resume, ranked into a digest

**Kind:** a pipeline: input transformed step by step. **Copied from:** `mcp/BedrockVariant` (a prompt panel, a hub, three lanes whose bars fill, and a result panel where the answers land). **Scene:** `scenes/RankedDigestScene.tsx`. Story approved in round 71, from the repository alone.

## What it does

The README puts it this way: "A weekly agent that pulls new internship postings from a public feed, scores each one against your resume using Claude with tool calling, explains every match, and emails a digest of the best ones."

From the code (`app/run.py`, `app/agent.py`, `app/digest.py`):

- New postings go to the model with the resume, 25 at a time.
- The model calls `get_posting_details` when it needs a posting's description.
- `record_match` saves a score from 0 to 100 with reasons.
- Matches at `MIN_SCORE = 70` or more go into one digest email.

| Part     | What it is                                                                                     |
| -------- | ---------------------------------------------------------------------------------------------- |
| POSTINGS | the new postings from the feed                                                                 |
| RESUME   | the resume, wired into the model: every posting is read beside it                              |
| (model)  | the hub the postings pass through                                                              |
| SCORE    | three postings, each a lane whose track fills to its score, with the digest's 70 cut-off on it |
| DIGEST   | the email: the matches land in it, ranked, and it is sent                                      |

**Story (K-18):**

1. The postings go to the model, which reads them beside the resume, and split into their lanes.
2. For one posting, the model asks for the full description, and a page drops in beside it.
3. Each score fills to its value.
4. The two past the cut-off light their way to the digest, land in it ranked, and it's sent (green).

The contrast, something the product does: the low score is passed over. Its lane goes dark, and it never reaches the digest.

**Forms per hop (K-23):** the postings are packets that leave together and split at the hub, as Bedrock's prompt does. Each score is a bar that fills, as Bedrock's latency does. The description is the thing itself, dropping in. Each match is a route that lights to the digest. The matches land 4 units, and the sent pip pops.

**Labels (4):** `POSTINGS`, `RESUME` (tint `cc`), `SCORE`, `DIGEST`. **Packets (3):** one per posting. **Animated nodes (12):** three postings, three scores, the description, two lit routes, the passed-over lane, the ranked matches, the sent pip.

## Storyboard (6 s loop)

| Beat        | Loop fraction | What happens                                           |
| ----------- | ------------- | ------------------------------------------------------ |
| Rest        | 0             | postings, resume, model, three lanes, the empty digest |
| Read        | 0.06–0.26     | the postings pass the model and split into their lanes |
| Description | 0.3–0.34      | a page drops in beside the second posting              |
| Scores      | 0.28–0.6      | each score fills to its value (0.86, 0.74, 0.41)       |
| Matches     | 0.44–0.66     | the two past 70 light their way to the digest          |
| Passed over | 0.6–0.64      | the low score's lane goes dark                         |
| Digest      | 0.66–0.78     | the matches land, ranked; the sent pip pops green      |
| Hold, clear | to 0.9, 0.94  | everything holds, then fades together                  |
