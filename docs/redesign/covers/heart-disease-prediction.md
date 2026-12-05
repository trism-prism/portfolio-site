# Heart Disease Prediction: a patient, checked and scored

**Kind:** a request through a gate, allowed or denied. **Copied from:** `AgentCoreScene` (a caller on the left, a gateway that permits in green or denies with an amber wall, and what lies beyond it). **Scene:** `scenes/RiskCheckScene.tsx`. Story approved in round 71, from the repository alone.

## What it does

The README: "A binary classifier on the UCI Heart Disease (Cleveland) data, tuned for recall first: a missed sick patient costs far more than a false alarm". It's served in a form, and is an educational demo, not a diagnostic tool.

From the code (`vercel_app/`):

- `app.py` takes the patient's measurements on `POST /api/predict`.
- `scoring.py` `validate_inputs` checks every field and answers 400 with the field's error if a value is out of range.
- `predict` turns the measurements into a risk and flags it as `elevated` at the threshold (`meta["threshold"]`, 0.311).

No evaluation result is on the cover.

| Part      | What it is                                                                   |
| --------- | ---------------------------------------------------------------------------- |
| PATIENT   | the form, a field per measurement                                            |
| API       | the server-side check: green when every field passes, amber when one doesn't |
| MODEL     | the logistic regression, drawn as its curve                                  |
| THRESHOLD | the tick on the risk bar, set low for recall                                 |

**Story (K-18):**

1. The measurements are typed into the form.
2. The API checks them on the server: they pass (green).
3. The model turns them into a risk, which fills its bar past the threshold, and the elevated flag pops.

The contrast, something the app does: a second entry with a value out of range (its field amber) is rejected at the API with an amber wall, before the model ever sees it.

**Status colour:** on the site the cover's tint is the Others brick (`#c87d5c`), and the amber reject reads apart from it, as checked in brick in round 72. The elevated flag is the tint, since it's the model's answer, not a pass or a deny.

**Forms per hop (K-23):** the typing is a text stand-in written left to right. The entry is a packet that holds at the API while it's checked; the permit is the gate's green flash, as in AgentCore. It then goes through the model, with a pulse as it passes. The risk is a bar that fills, and the flag pops. The rejected entry is a packet that stops at the API's wall.

**Labels (4):** `PATIENT`, `API` (tint `cc`), `MODEL` (tint `cc`), `THRESHOLD`. **Packets (2):** the entry, the rejected entry. **Animated nodes (9):** the typing, the entry, the permit, the model's pulse, the risk fill, the flag, the bad value, the rejected entry, the deny.

## Storyboard (6 s loop)

| Beat     | Loop fraction | What happens                                              |
| -------- | ------------- | --------------------------------------------------------- |
| Rest     | 0             | the empty form, the API, the model, the empty risk bar    |
| Typed    | 0.04–0.16     | the measurements are typed in                             |
| Checked  | 0.18–0.31     | the entry holds at the API, which passes it (green)       |
| Scored   | 0.31–0.58     | through the model; the risk fills past the threshold      |
| Flagged  | 0.6–0.63      | the elevated flag pops                                    |
| Rejected | 0.66–0.88     | a value out of range; the entry stops at the API in amber |
| Hold     | to 0.9, 0.94  | everything holds, then fades together                     |
