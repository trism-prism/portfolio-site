# Other content

Each ends with the three steps from the [content guide](../README.md).

## Education

`data/education.json`, newest first. Honours go in `achievements`, coursework in `skills`. Never a GPA.

## A credential

`data/achievements.json`: `certifications[]` (with `expiryDate` if it expires), `learning_badges[]`, or `achievements[]` for a competition result. Badge art is a local file in `public/` (never a hot link), its height in `src/pages/achievement/badgeArt.json`. With Credly badges, restore the Credly sync from upstream (GATES.md) pointed at Tristan's account. Add a `cert` or `award` News item if News is shown.

## News

`data/news.json`: `date` (YYYY-MM-DD), `type` (launch, oss, community, cert, award, work, education), `text` in one line, `link` (a public page or nothing), `impact` (`major` or `minor`; leave it out for an ordinary item). Hidden while `sections.json` `news.hidden` is true.

## Skills

`data/skills.json`: add the name to its category, spelled the way `src/utils/skillIcons` knows it (that picks the icon; check the hero and the Skills section show it). `hero_stack` only for the top glyphs.

## Focus areas

`data/services.json`: `key` picks the art (`src/pages/services/ServiceAnimation.tsx`); a new key needs a new scene in the kit grammar and a board round.

## Portrait

The About porthole shows `src/assets/portrait/portrait.webp`: for now Tristan's GitHub picture (2026-11-29). To swap in a photo, replace that file with a square one, 400 px or more, as WebP under the same name. The porthole cuts the corners and about 5% off each side, so keep the face centred. Capture About afterwards.

## Contact

`data/contact.json` `contact_options[]`: email always; networks with their real handles.

## Copy (About, hero, headings, interface words)

`data/personal.json`, `data/sections.json`, `data/ui.json`. First-person copy with the `my-voice` skill, approved by Tristan. Names stay one or two words or their on-site name (T-4). The validator knows every field each component reads, with its `{placeholders}`.

## Showing or hiding a section

A section with nothing to show hides by itself (`scripts/lib/presence.js`). To hide one that has content: `"hidden": true` on its entry in `data/sections.json`; remove it (or set false) to show it again. The nav, search, numbering and feeds follow.

## Stats and platform numbers

Stats shows only sourced numbers (round 47). Today it's the GitHub card alone: the year's contributions, pull requests, longest streak, top languages and the contribution heatmap.

- **GitHub** refreshes itself, as upstream's does (round 48). The weekly sync (`scripts/sync-live-data.js`, once the branch is on GitHub) writes the card's headline to `achievements.json` `coding_platform_stats.github`: contributions, pull requests and the longest streak when one moves by more than 5%, and the top languages with GitHub's own colour for each when they reorder, recolour or shift. By hand: `pnpm sync:github` (it uses the `gh` CLI's login), then commit the file. The heatmap and its current streak need nothing: the visitor's browser reads them live from the public contributions API (`github-contributions-api.jogruber.de`, allowed in the CSP), and on any failure the heatmap stays out of the card.
- **Adding a platform later** (Tristan has profiles he isn't showing yet): add its record to `achievements.json` `coding_platform_stats`, `username` and `url` at least.
   - `leetcode`: set `LEETCODE_USER` (the repository variable for the weekly sync; in the environment for a local `node scripts/sync-live-data.js`) and run the sync, which fills in the solved counts, rating history, badge and contests.
   - `geeksforgeeks` (`problems_solved`) and `hackerrank` (`problem_solving`, `cpp`) are entered by hand.
   - The card, its band group (competitive programming) and the "Coding Platform Profiles" heading come back by themselves; `stats-section.test.tsx` proves it. Names and captions are in `personal.json` `stats.platforms`.
- **The number band** above the cards shows a group only with two or more tiles that have a number (`src/pages/stats/statsGroups.ts`). A tile without one hides, and the credential tiles hide while Achievements is hidden. Highlights are `personal.json` `highlights` (empty for now); impact is `personal.json` `impact` (absent for now). Every number needs its evidence, as everywhere else.

## The résumé

The resume viewer shows Tristan's one-page resume (round 46: his choice over the 2-page CV), built from his LaTeX source by `pnpm resume:build` (`scripts/build-resume.js`, PLAN-growth item 4): `C:\Studio\career\resumes\Morton_Tristan_Resume_2026_SWE.tex`, compiled with tectonic and the ResumeSans fonts as the career pipeline compiles it. One run writes `public/resume.pdf` (the URL never changes), the page images and `cv.json` for the web view (`scripts/lib/resume-tex.js` parses the .tex).

1. Change the resume in its `.tex` in the career repo, under the career rules (`C:\Studio\career\AGENTS.md`: no GPA, no platform name, public repo links only), and commit it there.
2. That's all: the career repo's post-commit hook (round 46) sees the commit changed the resume, runs the build here in the background and commits the rebuilt files as "Resume: rebuilt from career <hash>" on this repo's current branch. It logs to `.git/resume-hook.log` here. It never commits on `main` (it rebuilds and leaves the files), never pushes, and never blocks the career commit; publishing still waits for Tristan's go-ahead to push.
3. Look at both views in the resume viewer before the next push.

By hand, any time: `pnpm resume:build`, then commit `public/resume.pdf` and `public/resume-pages/`.

The hook's source is `scripts/hooks/career-post-commit.sh`; it's installed as `C:\Studio\career\.git\hooks\post-commit`. Git doesn't copy hooks with a repo, so after cloning the career repo again, or after changing the script, reinstall it by copying the file there.

The build refuses a source that mentions a GPA or names the Formwork platform. `pnpm check:public` flags a resume built from uncommitted changes, or older than the .tex's last commit.
