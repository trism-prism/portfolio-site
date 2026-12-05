"""Build the history that can be pushed (docs/redesign/HISTORY-PLAN.md): a one-time cleanup.

    python -I tools/publish/export.py <out-dir> [branch]

Reads the private working repository and never changes it. Writes a bare
repository in <out-dir> (which must not exist yet) holding one branch,
`public`: every commit since the last one that is already public, with the
private paths left out, upstream's verbatim import folded into one clean
commit, commits that only touched private paths dropped, and each message cut
to its first line. The same input gives the same commits, so publishing again
is an ordinary push. Nothing is pushed; check the copy with verify.py first.
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

PUBLIC_BASE = "a9b372f"  # the last commit of this line already on the public remote
IMPORT = "e45cd12"  # upstream, verbatim
CLEAN = "9d26842"  # the first commit with upstream's identity gone
DROP_PREFIXES = ("docs/", "tools/", "src/assets/footer/cast/", "src/assets/footer/scenes/")
DROP_FILES = {"CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md"}  # upstream's
DROP_BLOBS = {"f91aa925759a00fcab87646ac02e4997896f25d5"}  # upstream's README
CLEAN_SUBJECT = "Import portfolio-react 83b9cab (GPL-3.0) without its identity and service connections"
SUBJECT_FIXES = (("Sagar's ", "upstream's "),)

if len(sys.argv) < 2:
    sys.exit(__doc__)
source = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1]).resolve()
branch = sys.argv[2] if len(sys.argv) > 2 else "feat/redesign"
if out.exists():
    sys.exit(f"{out} already exists; give a new folder")


def git(*args, stdin=None, env=None):
    done = subprocess.run(
        ["git", "-C", str(out), *args], input=stdin, capture_output=True, env=env
    )
    if done.returncode:
        sys.exit(f"git {' '.join(args)}: {done.stderr.decode('utf-8', 'replace')}")
    return done.stdout


def text(*args):
    return git(*args).decode("utf-8").strip()


subprocess.run(["git", "clone", "--quiet", "--bare", "--no-local", str(source), str(out)], check=True)
base = text("rev-parse", f"{PUBLIC_BASE}^{{commit}}")
clean = text("rev-parse", f"{CLEAN}^{{commit}}")
# The verbatim import and the commits that only stripped it: folded into CLEAN.
folded = set(text("rev-list", f"{IMPORT}^..{CLEAN}^").split())

index = Path(tempfile.mkdtemp()) / "index"
index_env = {**os.environ, "GIT_INDEX_FILE": str(index)}


def public_tree(commit):
    """The commit's tree without the private and upstream paths."""
    keep = []
    for entry in git("ls-tree", "-r", "-z", "--full-tree", commit).split(b"\0"):
        if not entry:
            continue
        meta, path = entry.split(b"\t", 1)
        mode, _, blob = meta.split()
        name = path.decode("utf-8", "surrogateescape")
        if name.startswith(DROP_PREFIXES) or name in DROP_FILES or blob.decode() in DROP_BLOBS:
            continue
        keep.append(mode + b" " + blob + b"\t" + path + b"\0")
    git("read-tree", "--empty", env=index_env)
    git("update-index", "-z", "--index-info", stdin=b"".join(keep), env=index_env)
    return git("write-tree", env=index_env).decode().strip()


mapped = {base: base}
written = 0
for commit in text("rev-list", "--reverse", "--topo-order", f"{base}..{branch}").split():
    parents = []
    for parent in text("rev-list", "--parents", "-n1", commit).split()[1:]:
        parent = mapped.get(parent, parent)
        if parent not in parents:
            parents.append(parent)
    if commit in folded:
        mapped[commit] = parents[0]
        continue
    tree = public_tree(commit)
    if len(parents) == 1 and tree == text("rev-parse", f"{parents[0]}^{{tree}}"):
        mapped[commit] = parents[0]  # only private paths changed
        continue
    fields = git("log", "-1", "--date=raw", "--format=%an%x00%ae%x00%ad%x00%cn%x00%ce%x00%cd%x00%s", commit)
    an, ae, ad, cn, ce, cd, subject = fields.decode("utf-8").rstrip("\n").split("\0")
    if commit == clean:
        subject = CLEAN_SUBJECT
    for old, new in SUBJECT_FIXES:
        subject = subject.replace(old, new)
    env = {
        **os.environ,
        "GIT_AUTHOR_NAME": an, "GIT_AUTHOR_EMAIL": ae, "GIT_AUTHOR_DATE": ad,
        "GIT_COMMITTER_NAME": cn, "GIT_COMMITTER_EMAIL": ce, "GIT_COMMITTER_DATE": cd,
    }
    args = ["commit-tree", "--no-gpg-sign", tree]
    for parent in parents:
        args += ["-p", parent]
    mapped[commit] = git(*args, stdin=(subject + "\n").encode("utf-8"), env=env).decode().strip()
    written += 1

tip = mapped[text("rev-parse", f"{branch}^{{commit}}")]
git("update-ref", "refs/heads/public", tip)
git("symbolic-ref", "HEAD", "refs/heads/public")
# Nothing but `public` is left to push by mistake.
for ref in text("for-each-ref", "--format=%(refname)").split():
    if ref != "refs/heads/public":
        git("update-ref", "-d", ref)
git("remote", "remove", "origin")
print(f"public: {tip[:7]}, {written} commits on top of {PUBLIC_BASE}, in {out}")
