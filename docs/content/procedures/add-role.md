# Add or end a role

## Add

1. **Facts** from the CV (`C:\Studio\career\resumes\Morton_Tristan_CV_2026_SWE.tex`) or Tristan: title, organisation, dates, location, what he did. Formwork only in the CV's public wording.
2. **Record** in `data/experience.json` `professional_experience[]`, newest first: `id`, `date` ("September 2026 - Present", full month names as the others), `title`, `position`, `company`, `location`, `summary`; engagements in `projects[]` (`name`, `date`, `description`, `case_study`, `skills`); `internal_contributions` and `internal_achievements` where real; `evidence` for every number.
3. **Scene:** the role's `scene` key picks a kit scene in `src/pages/experience/scenes/sceneRegistry.ts`. A new scene follows the cover standard (STYLE-SPEC §9) and gets a board round; until then use the closest existing generic key and say so in the README entry. A role's only engagement shows the role's scene, so leave its own `scene` out unless it should differ.
   - **Formwork has two, swapped by that one key** (`data/experience.json`, the role's `scene`): `agent-gateway` (the AI agent over MCP, [brief](../../redesign/covers/formwork-agent.md); the default) or `qa-run` (test cases, expected against actual, tickets, [brief](../../redesign/covers/formwork-qa.md); for a role where QA is the better story). Only the scene changes; the summary and the engagement's text stay.
4. **Logo tile:** `src/utils/orgLogos.tsx` (real logo or the plain stone tile, as Tristan decides).
5. **News:** a `work` item for the start (if News is shown).
6. The three steps from the [content guide](../README.md).

## End

Set the end date in `date`. Nothing else moves; the timeline marks only a role with "Present" as current.
