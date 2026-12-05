# Change or retire a project

## Change

- **Copy, stack, features, status, version:** edit the record in `data/projects.json`; every new number gets an `evidence` entry. The weekly sync updates `version` itself for active and beta projects.
- **Title:** change `title` only; the `slug` never changes, so old links keep working.
- **Category:** change `category`; the cover's signal colour follows (K-2), nothing else to do.
- **Repo goes public:** `source: "public"`, add `github`.
- **Repo goes private:** `source: "private"`, remove `github`.
- **The mechanism changed:** update the cover's brief and scene ([add-cover.md](add-cover.md)) and review it again.

## Retire

1. Remove the record from `projects.json` `projects[]`.
2. Remove its cover: delete `covers/scenes/<Name>Scene.tsx` and its registry line. If it was one of upstream's reference scenes, move the file to `covers/reference/` (create the folder the first time) instead of deleting it (K-16), keeping its name and fixing its relative imports (`./kit/` becomes `../kit/`); the cover test then checks it there.
3. Remove its demo, if it had one: the `demoRegistry.ts` line, `projects.json` `demos.<slug>` and `sections.json` `projects.modal.demos.<slug>`.
4. If it was the `spotlight`, set another featured slug or `null`.
5. Keep its News items (they're history) unless Tristan says otherwise; drop any `link` to a repo that went private.
6. The three steps from the content guide. The validator lists anything still keyed to the slug.
