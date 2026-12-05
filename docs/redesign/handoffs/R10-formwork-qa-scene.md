# R10: a QA version of the Formwork scene

Written 2026-11-29. Done the same day (round 91); Tristan approved the motion.

## What Tristan asked for

A second version of the Formwork scene that shows the QA work, which he can swap with the current agent scene. For some roles, showing his attention to detail through QA testing is the better choice.

## The task

Make a second animated scene for the Formwork role, swappable with the agent scene (`agent-gateway`) by one setting. Keep the agent scene.

**Read first:** `AGENTS.md`; [add-cover.md](../../content/procedures/add-cover.md), with the `portfolio-cover` skill; [STYLE-SPEC §9](../STYLE-SPEC.md); [covers/README.md](../covers/README.md); the agent scene's brief, [formwork-agent.md](../covers/formwork-agent.md), which shows how the platform was read and what may never appear.

**Facts:** the Formwork entry in `data/experience.json`: a QA pass of 500+ test cases, 100+ Linear tickets, and a JWT auth-caching bug diagnosed in the Next.js frontend that unblocked a Financials release test run of about 490 cases. Check them against the CV it cites. Read how the QA was actually done from the platform's repository and Tristan's answers; ask him rather than assume.

**Rules:** the résumé's public wording only; never name the platform or its client; no file names, endpoints or code from the private repository. Formwork has confirmed what the site shows today; QA content is new, so keep it as generic as the agent scene. A cover shows what the work is and does, not a one-off story: settle with him what it shows.

**Code:** `src/pages/experience/scenes/FormworkScene.tsx`, `sceneRegistry.ts`, `src/pages/projects/covers/scenes/AgentGatewayScene.tsx`, the `scene` keys in `data/experience.json` (role and engagement) and their check in `scripts/validate-data.js`. The swap is one edit to `data/experience.json`, documented in `docs/content/procedures/`.

**Process:** he approves concept stills on a board before any animation, then reviews the motion.

## Done means

Either scene can be selected; the new one passes `cover-standard.test.ts` and `tools/review/covers.cjs`; `pwsh -NoProfile -File scripts/check.ps1 -Tier full` passes; captures looked at; records updated. Commit only when he asks; never push, merge or deploy.

## Watch out

The launch-preparation changes of 2026-11-28 and 29 may still be uncommitted in the main folder. They touch `scripts/validate-data.js` and `docs/redesign/README.md`, among others: check they are committed before editing those files, and before working in a separate worktree, which would not have them.
