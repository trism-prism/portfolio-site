#!/bin/sh
# post-commit hook for the career repo (C:\Studio\career): when a commit
# changes Tristan's resume .tex, rebuild the portfolio site's resume from it
# and commit the rebuilt files in the site repo (round 46, his choice).
#
# Installed as C:\Studio\career\.git\hooks\post-commit (git runs it after
# every commit there, from any terminal or app; no Claude session needed).
# Its source is this file, scripts/hooks/career-post-commit.sh in the
# portfolio-site repo; reinstall by copying it again (docs/content/procedures/
# other-content.md, "The résumé").
#
# It never blocks or undoes the career commit (git ignores a post-commit
# hook's exit status). It runs in the background so the commit returns at
# once, and logs to the site repo's .git/resume-hook.log. It commits only the
# resume files, only on a feature branch, never on main, and never pushes.

RESUME="resumes/Morton_Tristan_Resume_2026_SWE.tex"
# PORTFOLIO_SITE overrides the site repo (the hook test uses a scratch copy)
SITE="${PORTFOLIO_SITE:-/c/Studio/code/web/portfolio-site}"
LOG="$SITE/.git/resume-hook.log"

git diff-tree --no-commit-id --name-only -r HEAD | grep -qx "$RESUME" || exit 0
CAREER_COMMIT=$(git rev-parse --short HEAD)

(
   # A hook can run with a shorter PATH than a terminal (from an editor or a
   # Git GUI), so add the places Node, pnpm and tectonic live on this machine.
   PATH="/c/Program Files/nodejs:$HOME/AppData/Roaming/npm:$HOME/.local/bin:$PATH"
   export PATH
   echo "$(date '+%Y-%m-%d %H:%M:%S') career $CAREER_COMMIT changed the resume"
   cd "$SITE" || { echo "  site repo not found at $SITE"; exit 1; }

   if ! node scripts/build-resume.js; then
      echo "  build failed; the site keeps its last resume (check:public flags it)"
      exit 1
   fi

   BRANCH=$(git symbolic-ref --quiet --short HEAD)
   case "$BRANCH" in
      "" | main | master)
         echo "  rebuilt but not committed: the site is on '${BRANCH:-a detached HEAD}', not a feature branch"
         exit 0
         ;;
   esac
   if [ -e .git/MERGE_HEAD ] || [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ]; then
      echo "  rebuilt but not committed: the site repo is mid-merge or mid-rebase"
      exit 0
   fi

   OUT="public/resume.pdf public/resume-pages"
   git add -A -- $OUT
   if git diff --cached --quiet -- $OUT; then
      echo "  rebuilt, nothing changed"
      exit 0
   fi

   # --only with the paths: other staged work in the site repo stays staged
   if git commit --quiet --only -m "Resume: rebuilt from career $CAREER_COMMIT" -- $OUT; then
      echo "  committed on $BRANCH: $(git log -1 --format='%h %s')"
   else
      echo "  rebuilt but the commit failed"
   fi
) >>"$LOG" 2>&1 &

echo "Resume changed: rebuilding the portfolio site's copy in the background (log: $LOG)"
exit 0
