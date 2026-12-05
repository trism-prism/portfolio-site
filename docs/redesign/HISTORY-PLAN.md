# Publishing: one public repository

**Status (2026-11-29): done.** The history was cleaned, and `feat/redesign` was pushed to the public `portfolio-site` repository on Tristan's "Yes, push it" (`914c745`). `main` is unchanged.

Tristan chose upstream's configuration: one public repository holding what the site needs to build and run, with working material ignored by git. This replaces the private-repository and public-copy design of earlier the same day.

## Docs and tools are local now

- The files stay where they are. Git no longer tracks them, so **they have no history from here on and no copy on GitHub.** Back them up with the rest of the machine.
- Checking out a commit or branch that still tracks them, then coming back, **deletes them from disk.** Their state up to 2026-11-29 comes back from the full history (`local/full-history` after the cleanup, or the bundle): `git restore --source=local/full-history --worktree docs tools`. Later edits do not.
- `.worktreeinclude` lists them for new worktrees, without `tools/facet/.env`.
- A bundle of every branch, taken before this change: `C:\Studio\_inbox\portfolio-history-backup\full-history-20261129-0953.bundle`.

## The cleanup, as run (2026-11-29, on Tristan's "Yes, clean it")

- The change that ignores the folders was committed first (`cdd33c6`, in the old history).
- Backups in `C:\Studio\_inbox\portfolio-history-backup`: `before-cleanup.bundle` (every branch), `refs-before.txt`, and `docs-and-tools-before-cleanup.tar.gz` (the two folders, without the `.env`).
- `export.py` rebuilt the history from `a9b372f`: no `docs/` or `tools/`, no verbatim import, first lines of messages only. `verify.py` passed, and the cleaned tip had the same files as the old one.
- The clean history is now `feat/redesign` (`914c745`); the old one is `local/full-history`. No file in the working folder changed.
- `.git/hooks/pre-push` refuses any ref that holds the upstream import. It exists on this machine only: a fresh clone needs it again if the old history is ever restored there.
- Commit hashes quoted elsewhere in `docs/` are those of `local/full-history`.

`export.py` has done its job; it is kept with `verify.py` as the record of what was removed.

## After the cleanup

Ordinary git, as upstream works: push `feat/redesign`, merge to `main`, Vercel deploys `main`, and the weekly sync opens its pull requests. No export step. Pushing waits for Tristan's word:

```powershell
git push -u origin feat/redesign
```

`local/full-history` and `fix/reveal-fast-scroll` hold the old history: keep them local, and never push with `--all` or `--mirror`. A pushed branch gets a Vercel preview deployment; the page stays `noindex` until launch.
