# Plan: growing the site without drift

**Status:** reviewed on the plan board, round 24 (2026-11-24): 11 of 12 parts approved as written; the content facts came back with one change, now folded in (private repos are projects too, without a source link; see §1.2, §3.1, §3.2). Built in round 25 (2026-11-25): B1 to B7, recorded in the README; one change from §3.3, the spotlight shows from 4 featured projects, approved with the rest of round 25 (all six items). Now: the content work (§6 item 2), approved in round 25.

**Tristan's answers (round 24):** the kit is the standard; covers keep upstream's ground and status colours exactly, amber deny on Featured included; cover labels stay 8 px Geist Mono (O-04 settled); News, Achievements, Focus areas and Stats are hidden for now; the open-source block shows PRs still in review (Lucid Blocks #16 and the REA PR opened 2026-11-24); private repos become projects with full write-ups and no repo link, gaining one if they go public; the order of §6 stands.

**What it answers** (Tristan, handoff R3): adding, removing and changing things must stay simple and consistent forever; the animated project covers must match upstream's "down to the most minute of details", measured, not eyeballed; every later design round must fit the site; and everything deferred after the first design pass needs an order.

**Sources read:** the R3 handoff, `AGENTS.md`, `STYLE-SPEC.md`, this folder's `README.md` and `REPLACE-BEFORE-PUBLIC.md`, `tools/review/README.md`; upstream's source at `C:\Studio\_inbox\sagar-site-analysis\source` with `report.md`, `technical-catalog.md` and the REA export's verification; every file under `src/pages/projects/covers/`; the data files, loaders and `scripts/validate-data.js`; Tristan's CV (`C:\Studio\career\resumes\Morton_Tristan_CV_2026_SWE.tex`), the vault's project notes (`vault/project-deep-dives/`) and his GitHub repo list (visibility checked 2026-11-24).

---

## 1. What the research found

### 1.1 The covers

- **The reference set is intact.** Our 30 scene files (covering 49 project ids) are upstream's, byte for byte, apart from three comment lines that named upstream's owner and school. Two things on our site already differ from upstream's covers: the category tints are the Lantern set (K-2, C-5), and the card around the cover is a stone plate.
- **Upstream has seven cover families, not one kit.** They grew over time and disagree with each other:

   | Family                                     | Stage units                           | Label                                | Files                                                                                |
   | ------------------------------------------ | ------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------ |
   | **The kit** (`kit/`)                       | 320 × 200 SVG                         | Geist Mono 8 px, 700, 0.9 px spacing | 21 scenes (17 top-level, 2 `gate/`, 2 `mcp/`), the newest (AgentCore, id 61, is one) |
   | Infra (`infra/`): Infra, Mlops, Governance | 160 × 100                             | 8 px, own white ramp                 | 3                                                                                    |
   | Docs (`docs/`): Docs, Guide, Tax           | 160 × 100                             | 8 px, **600**, 0.08 em               | 6                                                                                    |
   | Automation (`automation/`)                 | 1600 × 1000                           | own tokens                           | 6 pipelines                                                                          |
   | Web app (`webapp/`)                        | percent of the slot + 160 × 100 wires | 8 px, 700, 0.8 px                    | 7 panels                                                                             |
   | Game (`game/`)                             | 160 × 100                             | **7 px**                             | 4 games                                                                              |
   | Graph, ML                                  | kit tokens, own layout                | kit                                  | 2                                                                                    |

   The kit's own header says it is "shared by the project cover families, the experience scenes and the service animations", and it is what the newest scenes use. So **the standard is the kit**; the older families are reference drawings, never templates. Copying a family file is the most likely way a new cover would drift.

- **The kit's grammar, measured** (from `kit/sceneTokens.ts`, `kit/primitives.tsx` and the 21 kit scenes; the full extraction is build step B1):

   | What                       | Value                                                                                                                                                                                                                         | Source                                                                      |
   | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
   | Stage                      | 320 × 200 viewBox, the slot's 16:10, about 1.1 px per unit on a 343–370 px card                                                                                                                                               | `sceneTokens.ts` STAGE_W/H                                                  |
   | Composition box            | x 26–294, y 16–170 (the card's fade starts at 72 % of the height)                                                                                                                                                             | `sceneTokens.ts` header                                                     |
   | Ground                     | `linear-gradient(160deg, #0e1a24 0%, #0b1012 60%)`; ink `#0b1012`; solid panel `#10181c`                                                                                                                                      | BASE_GRADIENT, INK, PANEL_SOLID                                             |
   | Whites                     | eight steps: 3, 6, 10, 16, 25, 40, 55, 70 %                                                                                                                                                                                   | W03 … W70                                                                   |
   | Back texture               | one of DOTS (6 % dots on 16 px), GRID (20 px), RAILS (18 px), COLUMNS (22 px), hairlines at 4.5 %                                                                                                                             | DOTS, GRID, RAILS, COLUMNS; used 9 / 4 / 4 / 4 times                        |
   | The one light              | `radial-gradient(circle at focus, tint 12 %, transparent 60 %)`; focus x 22–76 %, y 20–60 %, usually right of centre                                                                                                          | `Shell`; every scene's `focus`                                              |
   | Panel                      | 1 px non-scaling hairline, white 10 %, fill white 3 %, corner 7 (seen 2–9)                                                                                                                                                    | `Panel`                                                                     |
   | Wire                       | static 1 px non-scaling, white 10–16 %                                                                                                                                                                                        | `Wire`                                                                      |
   | Bar (text stand-in)        | fully rounded, 2–3 units tall                                                                                                                                                                                                 | `Bar`                                                                       |
   | Trace (an animated stroke) | scales with the stage; widths 1.2–2.6, 1.5 most often                                                                                                                                                                         | `Trace`, 21 scenes                                                          |
   | Packet (data in flight)    | a 5 px dot (4 px where set), in the tint, riding a route of cubic curves; eased in-out between stops, sampled 6 times per leg so it holds the curve; fades in and out over 2.5 % of the loop                                  | `Packet`, `ride`, FADE                                                      |
   | Trail and lit route        | a comet dash up to 10 % of the route behind the packet; a route that lights up behind it and holds                                                                                                                            | `comet`, `lit`                                                              |
   | Pip (status dot)           | 4 px                                                                                                                                                                                                                          | `Pip`                                                                       |
   | Label                      | Geist Mono 8 px, 700, 0.9 px spacing, line height 1, capitals, one line; white 55 % (27 of 52 uses), 70 % (11) or the tint at 80 % (8); hangs right of its point or centred on it, 7 units above a panel or 6 inside its edge | `label`, `Label`                                                            |
   | Words                      | 0–4 labels a scene (3 typical), each a real noun from the project: a file, a service, a state (`CEDAR`, `HARNESS`, `S3`, `PROD`, `INDEX.MD`, `PRE COMMIT`)                                                                    | 21 scenes                                                                   |
   | Packets a scene            | 0–4                                                                                                                                                                                                                           | 21 scenes                                                                   |
   | Clock                      | one loop a scene: 6 s (17 of 20) or 5.6 s; the older families 4.5–6 s                                                                                                                                                         | `clock(…)`, `CYCLE`                                                         |
   | Phases                     | the story plays, everything holds until 90 % of the loop and is gone by 94 %, then resets while hidden                                                                                                                        | HOLD 0.9, GONE 0.94                                                         |
   | Status colours             | pass `#22c55e`, deny or warning `#f59e0b`; everything else is the tint or white                                                                                                                                               | GREEN, AMBER                                                                |
   | Tint strengths             | a fixed set of alpha steps on the tint (99, b3, 66, 80, cc, 40, 1f, 88, 14, 55 most used)                                                                                                                                     | 37 distinct steps across all covers; B1 narrows this to the kit scenes' set |
   | Motion                     | Motion loops on the shared 60 Hz scene clock (`sceneDriver`), one ease per segment, packets linear on sampled stops                                                                                                           | `loopProps`, `sceneClock.ts`                                                |
   | Reduced                    | every loop paused at time 0, animated strokes drawn still, so **the first frame must be the whole diagram** (scenes that clear at the top of the loop use `backAtFor`)                                                        | `useFreezeAnimations`, `Trace`                                              |
   | Off screen                 | mounts within 300 px of the viewport; loops pause off screen and resume in phase                                                                                                                                              | `ProjectCover`, `usePauseOffscreen`, `useSceneClock`                        |

- **Two collisions to know about.** Upstream's semantic green was also its Community tint, and its amber its Others tint; ours collide the same way for Featured (amber tint, amber deny). Fidelity keeps them; the board asks.
- **The live evidence can't be the reference.** The REA captures are stills of the deployed site, not recordings. The reference is the code itself, which runs unchanged in our repo, so a new cover and the reference covers can be rendered by the same harness at the same clock times. That is what makes a measured comparison possible.

### 1.2 Tristan's real content (versus the layouts, tuned to upstream's volume)

| Content                         | Upstream's count (in `data/`)                                   | Tristan has                                                                                                                                                                                                                                                                                                                                                                 | Source                                    |
| ------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Projects                        | 49, plus 30 open-source PRs, 40 discussions, 3 case-study demos | 9 in the CV: minivmm, 2D Visibility & Lighting Engine, Lucid Blocks Co-op Mod, Kiln, GengaRate, Internship Scout Agent, Q&A Docs RAG, the CFB upset study, Tripwire; the vault adds Heart Disease Prediction                                                                                                                                                                | CV; vault notes                           |
| Public repos (linkable)         |                                                                 | all of those except the CFB study (private, never linked)                                                                                                                                                                                                                                                                                                                   | GitHub, 2026-11-24: minivmm is public now |
| Private repos                   |                                                                 | also projects (round 24): written up in full, no repo link until made public. Candidates to inspect in the content work: the CFB study, syncboard, crumble-rumble, the-last-signal, hatsu, personal-finance-suite, enterprise-operations-intel, aws-securecloud-architecture, and others in the list; tooling repos (vault, career, please-hire-me, prism) are not projects | GitHub, 2026-11-24                        |
| Open source                     | 30 PRs                                                          | two PRs in review: Lucid Blocks co-op #16 (2026-11-12) and REA #14386 (2026-11-24)                                                                                                                                                                                                                                                                                          | GitHub                                    |
| Roles                           | 3 plus 2 positions                                              | 1: Software Engineering & AI Systems Intern, Formwork, Sep 2026 to now (in the CV's public wording only)                                                                                                                                                                                                                                                                    | CV                                        |
| Education                       | 4                                                               | 2: James Madison University (B.B.A. CIS, expected Dec 2027), NOVA (Aug 2023 to May 2024, Dean's List, Scholar Honoree)                                                                                                                                                                                                                                                      | CV                                        |
| Skills                          | upstream's list, about 200 names                                | the CV's five groups, about 45 names                                                                                                                                                                                                                                                                                                                                        | CV                                        |
| Certifications, badges, results | 6, 16, 9                                                        | none known                                                                                                                                                                                                                                                                                                                                                                  | to ask                                    |
| Focus areas                     | 7                                                               | none written                                                                                                                                                                                                                                                                                                                                                                | to ask                                    |
| Stats                           | GitHub, LeetCode and platform numbers                           | GitHub (public profile); nothing else known                                                                                                                                                                                                                                                                                                                                 | to ask                                    |
| News                            | 83                                                              | none, but the CV dates give real events (each project shipped, the internship started)                                                                                                                                                                                                                                                                                      | CV                                        |
| Contact                         | 5 options                                                       | email, LinkedIn, GitHub                                                                                                                                                                                                                                                                                                                                                     | CV                                        |

### 1.3 How the site consumes content

- One JSON file per type in `data/`, read through one loader each in `src/data/`. `scripts/validate-data.js` (1,632 lines) already ties data to code both ways: cover, demo, engagement-scene and service keys, section ids and copy, annotation pins, glossary terms, dates, URLs and derived numbers.
- **Weak spots for growth:**
   - A project's category is which of four arrays it sits in, and its id is a number picked by hand; covers and demos are keyed by those numbers; its link (`?project=`) is made from its title, so renaming a project breaks old links.
   - **No section can be hidden.** All ten always render; an empty one shows an empty frame. Section numbers already follow the order (`sectionIndex + 1`), so hiding can renumber for free if the order comes from the present sections.
   - Count assumptions: Projects opens on the Featured chip even when Featured is empty; search and spotlight show at any count; News always shows its type chips; Services' lead card plus rows of two leaves a lone card at an even count; the hero stack field has fixed slots; Achievements, Stats and the open-source block hide some groups at zero but never themselves; the search's Go to list, the nav, the machine views (llms.txt, Markdown) and the RSS feed list every section; the hero's LATEST line needs a merged PR or a project with a live link (Tristan has neither yet, so it hides).

---

## 2. The cover standard

**Goal:** a new cover is indistinguishable in craft from upstream's, and that is checked by numbers, by tests and by Tristan's eye, in that order.

### 2.1 The spec (STYLE-SPEC §9 rewritten)

§9 becomes a measured section, K-1 to about K-20, one rule per line of the table in §1.1, each with its value and the upstream file it comes from. Highlights:

- **K-1** New covers use the kit only (`covers/kit/`): `Shell`, `Panel`, `Wire`, `Bar`, `Trace`, `Packet`, `Pip`, `Label`, the route helpers and the tokens. No family kit, no new primitive without a spec entry.
- **K-2** Signal colour is the category's (C-5); status is pass green and deny amber, as upstream (pending the board).
- **K-3** One mechanism per cover: the project's own, drawn as its parts and the data that moves between them. Its labels are the project's real nouns.
- **K-4** Counts: 0–4 labels, 0–4 packets, one light, one texture.
- **K-5** Inside the composition box.
- **K-6** One loop of 6 s (5.6 s allowed), the story, a hold to 90 %, gone by 94 %.
- **K-7** The first frame is the whole diagram (Reduced shows it).
- **K-8** Vector, not pixel art (confirms the open K-3 proposal; pixel art stays the character's world).
- **K-9** Labels stay the kit's 8 px Geist Mono (settles O-04, pending the board): they are part of the drawing, hidden from screen readers, so T-1's interface sizes don't apply; the card's own text carries the meaning.
- The measured constants also live as data, `docs/redesign/covers/kit-constants.json`, generated from the reference set by a script, so the tests and the spec read the same numbers.

### 2.2 Authoring a cover (the workflow)

1. **Mechanism brief** (`docs/redesign/covers/<slug>.md`): from the project's repo, what moves where. Name the parts (3–6), the one flow, the decision points (pass or deny), the words (0–4 labels), and the nearest reference covers by kind: flow through a gate, a pipeline, a grid of states, a graph, a list being worked through. A table in the cover doc sorts the 21 kit covers by kind.
2. **Storyboard:** the beats as fractions of the loop (like AgentCore's 0.04 → 0.31 ask, 0.32 → 0.44 deny, 0.5 → 0.77 callback, hold, gone), written in the brief before any drawing.
3. **Layout:** boxes and points on the 320 × 200 stage, inside the composition box, as named constants (the kit scenes' style).
4. **Build** from the nearest kit cover's structure (`Stage`, then the HTML front: labels, packets, pips), registered to the project's slug.
5. **Self-check:** the cover tests (§2.4), then the cover lab's sheet and numbers (§2.3).
6. **Review:** a board round with the sheet, a clip, and the reference covers beside it (W-1).

### 2.3 The fidelity check

- **A cover lab** (dev only, never in the build): a page that draws any cover in a real card slot at the card's width, the new ones and the reference set alike, and can **hold every loop at a chosen time** (both kinds: Motion's loops through the scene driver, Web Animations through `currentTime`). Build step B2 starts with a short spike to prove the seek holds the same frame twice.
- **A sheet** (`tools/review/covers.cjs`): the new cover and its three nearest reference covers, frames at t = 0 (the Reduced still) and every 10 % of the loop, at 1× and 2×.
- **Numbers per frame, compared with the reference set's range** (min to max over the 21 kit covers): how much of the stage is drawn, how bright the brightest part is, how much of it is tint, the colours used (each must be a token or a tint step), label count and size, every label and packet inside the composition box, packets' speed along their routes. A cover outside the range fails before Tristan sees it. The ranges are computed once from the reference set and kept with the constants.
- **The eye last:** Tristan judges the sheet and a clip on the board. Numbers catch drift; only he decides "same craft".

### 2.4 Anti-drift tests (`cover-standard.test.ts`, in the quick check)

For every cover that isn't in the reference set:

- imports only from `kit/`, `motion/react`, React and the two status colours;
- no colour literal: tokens, `${tint}` with an allowed alpha step, green or amber;
- no font, size or spacing of its own; text only through `Label`, capitals, at most 4 labels of at most 14 characters, none naming upstream's owner or projects;
- one clock of 6 or 5.6 s; no other duration;
- a `Shell` root with one of the four textures and a focus inside the measured range;
- no CSS animation, filter, blur, shadow or glow;
- registered to an existing project slug, and every project has a cover (the validator, both ways).

### 2.5 The reference set

Upstream's 30 scenes stay untouched as the reference. When their projects are cut, they move to `covers/reference/`, imported only by the cover lab, so they never ship. The kit stays where it is. Before the branch goes public, Tristan decides whether the reference set stays in the repo (it's GPL code, but its labels name upstream's projects) or leaves with a note of the commit to restore it from.

---

## 3. The content model and the cut

### 3.1 What changes in the model

- **Projects:** one list with a `category` field (Featured, Community, Collab, Others, as built) instead of four arrays, and a stable `slug` as the id. Covers, demos, the `?project=` link and the search key on the slug, so renaming a project breaks nothing. The spotlight names a slug.
- **Section presence in one place:** each section declares when it has content (`hasContent` in `src/constants/sections.ts`, reading the loaders). The page, the nav, More, the search's Go to list, the section numbers, the machine views and the RSS link all follow that one list.
- **Source visibility:** each project records `source: public | private`. A public project links its repo; a private one has no repo link anywhere (card, window, search, machine views) and is otherwise written up in full. Making a repo public later is one field change plus the link (Tristan, round 24).
- **Evidence for numbers:** a project or role whose copy contains a number carries an `evidence` note per number (the repo command or the CV line); not rendered; the validator fails a number without one (AGENTS.md copy rule).
- **Content directory alias:** loaders import `@content/*.json` instead of `../../data`, so tests and review captures can swap in fixture sets (`tools/review/fixtures/counts-0`, `-1`, `-2`, `-3`, `-many`) without touching the real data.

### 3.2 The cut (proposed; the board asks)

| Section      | At launch                                                                                                                                                     | Why                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| About        | shown, real copy written with Tristan                                                                                                                         |                                     |
| Experience   | 1 role (Formwork), no positions subheading                                                                                                                    |                                     |
| Education    | 2 records; the NOVA honours go here                                                                                                                           | no achievements data otherwise      |
| Skills       | the CV's groups                                                                                                                                               | upstream's list goes                |
| Projects     | the CV's 9, Heart Disease, and the private repos chosen in the content work (no repo link); the open-source block shows the PRs in review (Lucid Blocks, REA) | round 24                            |
| Achievements | **hidden**                                                                                                                                                    | no certifications or results known  |
| Focus areas  | **hidden** until he writes them                                                                                                                               | opinion copy is his                 |
| Stats        | **hidden** until real numbers come from a build-time export                                                                                                   | made-up numbers are worse than none |
| News         | **hidden** for now                                                                                                                                            | round 24                            |
| Contact      | email, LinkedIn, GitHub                                                                                                                                       |                                     |

Retiring upstream's content also retires its covers (to the reference set), the three case-study demos, the eight Experience scenes and the seven Focus-area scene keys, each row closed in REPLACE-BEFORE-PUBLIC.

### 3.3 Every section at small counts

The rule: **0 hides the section; 1, 2 and 3 must look intended, not empty.** Proposed per section (checked by fixture tests and captures in B4 and B5):

| Section      | 0            | 1                                      | 2–3                                                | Thresholds                                                                                                                                              |
| ------------ | ------------ | -------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projects     | hidden       | one card, no chips, no search          | chips only when 2 or more categories have projects | search from 7 projects; spotlight only with 4 or more featured (planned as 2; 4 approved in round 25); opens on Featured, or All when Featured is empty |
| Open source  | hidden       | the row it has                         |                                                    | groups hide at 0 (already)                                                                                                                              |
| Experience   | hidden       | one entry, the rail ending at its node |                                                    | positions subheading at 0 hidden (already)                                                                                                              |
| Education    | hidden       | one entry                              |                                                    |                                                                                                                                                         |
| Skills       | hidden       |                                        |                                                    | a category at 0 hides; the hero stack field fills its slots in rank order and leaves the rest empty                                                     |
| Achievements | hidden       |                                        |                                                    | each group at 0 hides (two already do)                                                                                                                  |
| Focus areas  | hidden       | the lead card alone                    | the last card spans the row when it would be alone |                                                                                                                                                         |
| Stats        | hidden       |                                        |                                                    | a tile group or platform card without data hides                                                                                                        |
| News         | hidden       |                                        | chips only when 2 or more types are present        | "Show all" above 6 (already)                                                                                                                            |
| Contact      | always shown |                                        |                                                    | email is required                                                                                                                                       |
| Nav          |              |                                        |                                                    | a hidden section leaves the links and More; More hides when empty (already)                                                                             |

---

## 4. Adding, removing and changing things

### 4.1 One source of truth per kind of content

A content guide, `docs/content/README.md`, lists every kind: its file, its fields, what else keys on it (registries, scenes, demos), and everywhere it shows up (section, search, nav, hero LATEST, machine views, RSS). A future session reads that one page first.

### 4.2 Procedures (tracked docs, used from a cold start)

`docs/content/procedures/`, one page each, every page ending in the same three steps: the checks (`scripts/check.ps1 -Tier quick`), a review capture (`section.cjs`, and `covers.cjs` for a cover), and the record (a README entry, REPLACE-BEFORE-PUBLIC updated).

- **Add a project** ("I just did this, add it with an animated cover"): inspect the repo (visibility with `gh`, README, languages, first and last commit dates, tests and the command that counts them, deployments); write the record with evidence for every number; pick the category; then the cover procedure; then news ("shipped"), skills (new tools), the hero stack if it ranks.
- **Add a cover** (§2.2 as steps).
- **Change a project**, **retire a project** (record, cover to the reference set or deleted, news kept, links checked).
- **Add or end a role**, **add education**, **add news**, **add a credential**, **update skills**, **update the résumé** (the pipeline, once built), **change copy** (first-person copy drafted with the `my-voice` skill, Tristan approves).
- Each names its edge cases: a private repo (a full write-up, `source: private`, no repo link), a fork (say what was his), a team project (Collab, his part named), no live site (no Live link), a number without evidence (leave it out).

### 4.3 Skills that point at the procedures

Two project skills in `.claude/skills/`, `portfolio-content` and `portfolio-cover`, each a short trigger and a pointer to the tracked procedure, so the procedure stays the single truth. `.claude/` is git-ignored here (and keeps AI tooling out of a public repo), so they're added to `.worktreeinclude` like `AGENTS.md`, and `AGENTS.md` gets one line pointing at `docs/content/`.

### 4.4 Checks that catch every broken reference

- Every new check also lands in [GATES.md](GATES.md) and, if it is a gate, in both `ci.yml` and `check.ps1` (the parity test enforces it). The ported weekly sync (`scripts/sync-live-data.js`) reads the project lists, so B4 updates it and its test with the model.
- The validator gains: slugs unique and linked both ways (covers, demos, spotlight, news that names a project); every project has a cover; numbers have evidence; a repo link only on a `source: public` project and never on a private one (visibility checked by the procedure with `gh`, not by the check, which stays offline).
- **Count fixtures** (`counts.test.tsx`): the page renders with 0, 1, 2, 3 and many of each kind with no error, and the hide rules of §3.3 hold.
- **A public gate**, `pnpm check:public` (not part of `quick` until launch): no `[bracket]` placeholder, no `example.com`, no upstream identity words outside the licence and credit files, no reference covers in the build, `robots` not `noindex`. It turns REPLACE-BEFORE-PUBLIC into a check.

---

## 5. Design consistency in every later round

- **Every visual change is a round**, however small (W-1, W-2 as now): a board, Tristan's verdicts, a spec entry when approved. Local, unreviewed tweaks are where drift comes from.
- **"Does it fit the site", asked of every change** (a new STYLE-SPEC §12; the board shows the answers):
   1. Made only of Lantern parts (`.lh-*`) and tokens? Which existing part is its sibling, and does it match it?
   2. Does anything new glow, move or take the prism (C-1, C-2, M-4)? If so, why, and is it on the board?
   3. Type: the three faces in their roles, at most three sizes in the view (T-1, T-2)?
   4. Names: one or two words, or the thing's on-site name (T-4)?
   5. Holds at 320, 375, 768, 1024, 1280 and 1920, nothing sideways (S-6), no dropdowns (S-7)?
   6. Reduced: one composed still (M-3)?
   7. At 0, 1, 2, 3 and many items?
   8. Backdrop or content (I-1)? The art never competes with the work.
- **New anti-drift checks:**
   - the token lint the spec already lists (any colour outside the tokens, anywhere in `src`, fails);
   - the Lantern layer by default: `lantern-layer.test.ts` covers every component file unless it's on a short allow-list, so a new component can't skip the layer;
   - the cover tests (§2.4) and count fixtures (§4.4);
   - the headless probes the spec lists as manual (the "facet" name check, loops held off screen and in Reduced, frame cadence) as one script in `tools/review/`.

---

## 6. The deferred work, in order

| #   | Item                                          | Needs first            | Notes                                                                                                                                                                                                     |
| --- | --------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **This infrastructure** (§7)                  | the board's approval   |                                                                                                                                                                                                           |
| 2   | **The cut and the real content**              | 1                      | copy drafted with Tristan; first-person copy in his voice                                                                                                                                                 |
| 3   | **Tristan's first three covers**              | 1, 2                   | three projects of different kinds (a flow, a grid, a pipeline), to prove the standard; settles O-04 and K-8 for good                                                                                      |
| 4   | **The résumé and CV pipeline**                | 2                      | builds from his real `.tex` in `C:\Studio\career\resumes`; the CV viewer's web view and PDF from the same source; never prints GPA (his career rule)                                                      |
| 5   | **Brand: the mark, favicons, social image**   | 2                      | replaces the placeholder mark; a design round. Done in rounds 49 to 53 (D-33)                                                                                                                             |
| 6   | **Org logos**                                 | 2                      | JMU, NOVA, Formwork tiles, or the plain stone tile. Done in round 54: the plain stone tile, no logos                                                                                                      |
| 7   | **The contact form's real send**              | 2                      | EmailJS on his own account (his choice, round 38); never upstream's account                                                                                                                               |
| 8   | **The heatmap's real data**                   | 2                      | his public GitHub; Stats comes back with it. Built as an export (round 47), then live as upstream's (round 48, his call)                                                                                  |
| 9   | **Experience scene for Formwork**             | 3                      | a kit scene of the work in the CV's public wording (never naming the platform or client). Done in round 59: built from the platform's code (rounds 56 to 59), `AgentGatewayScene` in the Experience frame |
| 10  | **Focus-area scenes**                         | 2 (his focus areas), 3 | His three areas and their words (rounds 60 to 62); round 64's scenes rejected; each area's core loop approved (65), built and approved (66): done, and the section is shown                               |
| 11  | **The footer figure sitting with the mug**    |                        | PixelLab pose (D-22), a round. Done in rounds 75 to 81: seated on the City of Tears bench with a crystal mug, still at rest, toasting on hover; a lantern on each side of every arch; faster rain         |
| 12  | **The section mascot** (O-10)                 | 11                     | about 3 PixelLab runs a place, so the paid plan. Done in rounds 82 to 90: it travels from the T to Projects, Contact and the footer's bench                                                               |
| 13  | **More footer scenes**                        | 11                     | after launch                                                                                                                                                                                              |
| 14  | **A non-pointer way to read one heatmap day** | 8                      | after launch                                                                                                                                                                                              |
| 15  | **The About portrait**                        |                        | stays a template for now (Tristan)                                                                                                                                                                        |
| 16  | **Before public**                             | 2–8                    | the public gate passes; upstream screenshots dropped from history; push and deploy only on his word                                                                                                       |

---

## 7. Build steps after approval

| Step | What                                                                                                                                | Done when                                                                                                                     |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| B1   | Measure the kit: a script extracts every constant from the 21 kit covers into `kit-constants.json`; STYLE-SPEC §9 rewritten from it | every K rule has a value and a source file                                                                                    |
| B2   | The cover lab, the seek spike, `covers.cjs`, the reference ranges                                                                   | the same time gives the same frame twice; the 21 kit covers all pass their own ranges                                         |
| B3   | `cover-standard.test.ts`                                                                                                            | it passes on a kit cover copied as a fixture and fails on seeded faults (a hex colour, a font size, a 5th label, a 4 s clock) |
| B4   | The content model: slugs and one project list, section presence, the `@content` alias, count fixtures, evidence, validator updates  | the quick check passes; the page is unchanged at the current data (pixel comparison in Reduced, as the cleanup did)           |
| B5   | Layouts at small counts (§3.3): captures at 0–3 per section, fixes, **a board round**                                               | approved                                                                                                                      |
| B6   | The content guide, the procedures, the two skills, the `AGENTS.md` pointer                                                          | a fresh session, given only "add this project", follows them on a fixture project without asking where things go              |
| B7   | Consistency: STYLE-SPEC §12, the token lint, the layer by default, the probes script, `check:public`                                | each check fails on a seeded fault                                                                                            |

Then the content work (deferred item 2) starts, one section a round.

---

## 8. Questions for Tristan (on the board)

1. The standard is the kit; the older families are reference only. Agree?
2. Covers keep upstream's ground and status colours exactly (fidelity), including the amber collision in Featured; or should deny become another colour?
3. Cover labels stay 8 px Geist Mono (O-04)?
4. The cut in §3.2: which sections show at launch; News seeded from the CV, or hidden? (Answered: News hidden with the other three.)
5. Which projects: the CV's nine, plus Heart Disease? Anything else (certifications, awards, other profiles, LeetCode)? (Answered: private repos too, without links.)
6. The model changes in §3.1 (slugs, one list, presence, evidence).
7. Procedures as tracked docs with two local skills pointing at them.
8. The order of §6.
