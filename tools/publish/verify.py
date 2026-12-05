"""Read-only check of the public copy export.py writes (docs/redesign/HISTORY-PLAN.md).

    python -I tools/publish/verify.py <public-copy> <working-repo> [ref]

The working repository has the verbatim import (e45cd12); upstream's art blobs
and personal values are read from it, so none of them is written here. Looks at
what the ref adds on top of the last commit already public. Exits 1 if it holds
upstream art or personal values, a private path, or a message longer than one
line. Upstream names left in code are listed, not failed.
"""
import re
import subprocess
import sys

IMPORT = "e45cd12"
PUBLIC_BASE = "a9b372f"
REMOVED = (
    "docs/",
    "tools/",
    "src/assets/footer/cast/",
    "src/assets/footer/scenes/",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
)
NAMES = re.compile(r"sagar|nitw|nit warangal|kalchar|kinfolk|gitscope|selfhub|placemento|latex-resume|credly\.com|davv", re.I)
BINARY = re.compile(r"\.(png|jpe?g|webp|gif|avif|ico|pdf|woff2?)$", re.I)

target, reference = sys.argv[1], sys.argv[2]
ref = sys.argv[3] if len(sys.argv) > 3 else "public"


def git(repo, *args):
    return subprocess.run(["git", "-C", repo, *args], capture_output=True, check=True).stdout.decode("utf-8", "replace")


contact = git(reference, "show", f"{IMPORT}:data/contact.json")
values = re.findall(r'"(?:value|link|service_id|template_id|public_key)":\s*"([^"]+)"', contact)
# The GitHub profile is part of the footer credit, which stays.
values = [v.replace("mailto:", "") for v in values if not v.startswith("https://github.com/")]
values = [v for v in values if len(v) > 8 and "{" not in v and "^" not in v and v.lower() != "sagargupta16"]
assert values, "no personal values read from the import"
personal = re.compile("|".join(re.escape(v) for v in values), re.I)

art = set()
for line in git(reference, "ls-tree", "-r", IMPORT).splitlines():
    meta, path = line.split("\t", 1)
    if BINARY.search(path) or path.endswith(".svg"):
        art.add(meta.split()[2])

blobs = {}
for line in git(target, "rev-list", "--objects", ref, f"^{PUBLIC_BASE}").splitlines():
    sha, _, path = line.partition(" ")
    if path:
        blobs[sha] = path

cat = subprocess.Popen(["git", "-C", target, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
art_left, personal_left, removed_left, names_left = set(), set(), set(), set()
for sha, path in blobs.items():
    cat.stdin.write((sha + "\n").encode())
    cat.stdin.flush()
    head = cat.stdout.readline().split()
    data = cat.stdout.read(int(head[2]))
    cat.stdout.read(1)
    if head[1] != b"blob":
        continue
    if sha in art:
        art_left.add(path)
    if path.startswith(REMOVED):
        removed_left.add(path)
    if BINARY.search(path):
        continue
    text = data.decode("utf-8", "replace")
    if personal.search(text):
        personal_left.add(path)
    if NAMES.search(text):
        names_left.add(path)
cat.stdin.close()

# The tip tree itself, and the messages.
tip_private = [p for p in git(target, "ls-tree", "-r", "--name-only", ref).splitlines() if p.startswith(REMOVED)]
removed_left.update(tip_private)
long_messages = []
for record in git(target, "log", "--format=%h%x00%B%x01", f"{PUBLIC_BASE}..{ref}").split("\x01"):
    if not record.strip():
        continue
    sha, message = record.strip().split("\x00", 1)
    message = message.strip()
    if "\n" in message or personal.search(message):
        long_messages.append(sha)

for title, found in (
    ("upstream art", art_left),
    ("upstream personal values", personal_left),
    ("paths that should be gone", removed_left),
    ("messages longer than a line or with personal values", long_messages),
):
    print(f"{title}: {len(found)}")
    for path in sorted(found):
        print(f"   {path}")
code = sorted(names_left)
print(f"files naming upstream (for reading, not a failure): {len(code)}")
for path in code:
    print(f"   {path}")
sys.exit(1 if art_left or personal_left or removed_left or long_messages else 0)
