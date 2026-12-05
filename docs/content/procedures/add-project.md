# Add a project

For "I just did this project: inspect it, add it to the portfolio, give it an animated cover, update everything." Read [../README.md](../README.md) first.

## 1. Inspect the project (read only)

Collect the facts before writing anything; keep them in the session or a scratch note.

- **Repo and visibility:** `gh repo view <owner>/<repo> --json visibility,isFork,description,pushedAt,languages`. Public: link it. Private: no repo link anywhere. A fork: say exactly what was Tristan's part.
- **The code:** Tristan's clones mostly live under `C:\Studio\code\<area>\<repo>` (find one with `ls -d C:/Studio/code/*/<repo>`); without one, `gh repo clone <owner>/<repo>` into a scratch folder. Read only.
- **What it does and how:** the README, then the code. Find the mechanism: its 3 to 6 parts and what moves between them (the cover is drawn from this).
- **Date:** when it shipped, as a month and year ("September 2026"): the CV's date if the project is on the CV, otherwise the month its main work finished (from `git log`), not the first commit. Unsure: ask.
- **Numbers, each with its evidence:** tests (the command that counts them, run it), benchmarks (the file or command), users or traffic only if Tristan states them. Every standalone number in the copy needs evidence, versions and key sizes included ("React 19": `package.json`); only numbers glued to letters (S3, x86) and years are exempt.
- **The vault note:** `C:\Studio\vault\project-deep-dives\<slug>.md` lists verified numbers and "claims not to make". Read it first, but it's a dated snapshot (its date is at the top): re-check every number and path against the repo today.
- **Stack:** languages and frameworks actually used (package files, imports).
- **Team:** alone, or with others (then it's `Collab`, and his part is named).
- **Live site:** a deployed site or a playable build, checked with `curl -sIL <url>` (HTTP 200). It becomes the Live link (and feeds the hero's LATEST line). No live site: no Live link.

Anything unclear (the category, which numbers to show, wording he'd want): ask Tristan one short question rather than guess.

## 2. Write the record

Add one entry to `data/projects.json` `projects[]`. The site sorts by date; the file order only breaks ties, so put it before an older project of the same category, and before a same-month one that should show second.

- `slug`: short, lowercase, hyphenated, stable forever (it's the link and every registry key), usually the repo name.
- `category`, by upstream's method (Tristan, round 26): **Featured** for the flagship work, the most substantial projects with a measured outcome or real users, each with a case study; **Community** for things made for other people to use or build on (a mod, a library, an action, a tool, a guide); **Collab** for team work, his part named; **Others** for everything else (personal apps, studies, games, smaller or older work).
- `source`: public or private; `github` only when public. The site shows only a GitHub link when public and a Live link when there's a live site; no visibility, status or "open source" tags (round 26).
- `status`: always `complete` (not shown on the site; Tristan, round 26).
- `title` (its own name), `date`, `tools_tech`, `live` (`""` for none), and the copy, in upstream's project style:
   - `description`: two or three sentences. Open with a noun phrase naming what it is ("Offline-first study-planner PWA that…"), then how it works, with the named technology and the specific mechanism; no "I", no adjectives standing in for facts.
   - `features`: four or five short capabilities, what it does or has, not what was achieved ("Refresh tokens that rotate and end the session if one is reused"). A number only as scale, never a result; results go in the case study's outcome (round 28).
   - `case_study` on Featured projects only, as upstream (Tristan, round 29): `problem` (one sentence, the need), `built` (a noun phrase, "A KVM monitor in C that…", never "Built…", since its label reads "What I built"), `decisions` (four short lines, each a choice and why), `outcome` (the measured result). Where the repo doesn't say, reason the most likely answer from it and mark it for Tristan to confirm on the board. A non-featured project has none; its headline result, if it has one, goes in the description. The validator holds both ways.
- `evidence`: one entry per number in the copy, `{ "322": "xUnit count, dotnet test, 2026-11-24" }`.
- `organization`: leave it out unless the project is published under an organisation.
- First-person wording (only in About and intros, not here): draft with the `my-voice` skill; Tristan approves the copy.

## 3. Give it a cover

Follow [add-cover.md](add-cover.md). Every project has exactly one cover; the validator fails until the cover is registered under the project's slug.

## 4. Update everything it touches

- **News:** a `launch` item in `data/news.json` for the month it shipped, unless `data/sections.json` `news.hidden` is true (Tristan's round 24 cut hides News for now).
- **Skills:** any new tool in `tools_tech` that belongs in `data/skills.json` (in a category; in `hero_stack` only if it ranks among the top glyphs). Until the content cut replaces upstream's list, add nothing there and note the tools for the cut.
- **Spotlight:** `projects.json` `spotlight` only if Tristan wants this one pinned.
- **About numbers:** if a highlight in `personal.json` derives from counts (`derived_from`), the validator says whether it still agrees.
- **Résumé:** not from here. The site's CV comes from the career repo's pipeline; tell Tristan if the project isn't on his CV yet.

## 5. The three steps

Check (`scripts/check.ps1 -Tier quick`); capture (`tools/review/section.cjs <out> projects <tag>` for the cards at 1280 and 400, `tools/review/modal.cjs <out> <tag> <card index> projects` for its details window, plus the cover sheet from `covers.cjs`); record (README entry; REPLACE-BEFORE-PUBLIC if a placeholder project was replaced). The new card and cover go on a review board before they're done.

## Edge cases

| Case                                | Do                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------ |
| Private repo                        | `source: "private"`, no `github`; everything else written in full        |
| Repo made public later              | `source: "public"`, add `github`; nothing else changes                   |
| A fork                              | description says what Tristan added; link his fork                       |
| Team project                        | `Collab`; name his part in the description                               |
| No live site                        | `live: ""`; no Live link shows                                           |
| A number without evidence           | leave it out                                                             |
| Not on the CV                       | fine on the site; mention it to Tristan                                  |
| The section was empty               | Projects appears by itself once it has a project (presence)              |
| The content cut hasn't happened yet | ask Tristan whether to add it among the placeholders or wait for the cut |
