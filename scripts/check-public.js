#!/usr/bin/env node
/*
 * The public gate (PLAN-growth §4.4, docs/redesign/GATES.md): what must be
 * true before feat/redesign can be pushed to the public remote or deployed.
 * It turns docs/redesign/REPLACE-BEFORE-PUBLIC.md into a check. Not part of
 * the quick gate until launch, since the site is still placeholder.
 *
 *   pnpm check:public
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DATA_FILES } from "./lib/data-files.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(ROOT, path), "utf8");
const tracked = execFileSync("git", ["ls-files"], {
   cwd: ROOT,
   encoding: "utf8",
})
   .split("\n")
   .filter(Boolean);
const findings = [];
const finding = (rule, detail) => findings.push(`${rule}: ${detail}`);

/* 1. No bracketed placeholder left in the content. A pattern's character
   classes are brackets too, so regex fields are not read as copy. */
const REGEX_FIELDS = new Set(["validation_pattern"]);
const strings = (value) =>
   typeof value === "string"
      ? [value]
      : Array.isArray(value)
        ? value.flatMap(strings)
        : value && typeof value === "object"
          ? Object.entries(value)
               .filter(([key]) => !REGEX_FIELDS.has(key))
               .flatMap(([, field]) => strings(field))
          : [];
for (const name of DATA_FILES) {
   const text = strings(JSON.parse(read(`data/${name}.json`)));
   const placeholders = text.filter((s) => /\[[^\]\n]{2,}\]/.test(s)).length;
   if (placeholders)
      finding(
         "placeholder",
         `data/${name}.json has ${placeholders} bracketed placeholder string(s)`,
      );
}

/* 2. No example.com link in what ships. */
for (const file of tracked.filter(
   (f) => /^(data|src|public)\//.test(f) && !f.includes("__tests__"),
)) {
   if (/\.(png|jpe?g|webp|gif|ico|pdf|woff2?)$/.test(file)) continue;
   const hits = read(file).split("example.com").length - 1;
   if (hits) finding("example.com", `${file} (${hits})`);
}

/* 3. No upstream identity outside the licence and the credit (AGENTS.md). */
const IDENTITY =
   /sagar|nitw|kalchar|kinfolk|gitscope|selfhub|placemento|latex-resume|credly\.com/i;
const CREDIT = new Set([
   "LICENSE",
   "NOTICE.md",
   "README.md",
   "public/LICENSE.txt",
   "src/components/layout/Footer/FooterCredit.tsx",
]);
const KIT = "scripts/lib/kit-constants.json";
/* Upstream's cover scenes stay in the repo as the reference new covers are
   drawn from (K-16; Tristan, 2026-11-29: they may be pushed, a visitor to the
   site must not see them). Nothing the site builds imports them (rule 4), so
   the project names in them are allowed, and in the list of them (KIT). */
const REFERENCE = new Set(Object.keys(JSON.parse(read(KIT)).reference));
for (const file of tracked) {
   if (
      CREDIT.has(file) ||
      REFERENCE.has(file) ||
      file === KIT ||
      file.startsWith("docs/") ||
      file === "scripts/check-public.js"
   )
      continue;
   if (/\.(png|jpe?g|webp|gif|ico|pdf|woff2?)$/.test(file)) continue;
   const line = read(file)
      .split("\n")
      .findIndex((l) => IDENTITY.test(l));
   if (line >= 0) finding("upstream identity", `${file}:${line + 1}`);
}

/* 4. No upstream reference cover still registered (they never ship, K-16). */
const registry = read("src/pages/projects/covers/coverRegistry.ts");
const reference = [
   ...registry.matchAll(
      /lazy\(\(\) => import\("\.\/(?!scenes\/|kit\/)([^"]+)"\)\)/g,
   ),
].map((m) => m[1]);
if (reference.length)
   finding(
      "reference covers",
      `${reference.length} registered (${reference.slice(0, 4).join(", ")}${reference.length > 4 ? ", ..." : ""})`,
   );
/* 4b. No project still on the stand-in cover (content work, 2026-11-25). */
const standIns = [
   ...registry.matchAll(/^\s+"?([\w-]+)"?: \{ Scene: StandIn\b/gm),
].map((m) => m[1]);
if (standIns.length)
   finding(
      "stand-in covers",
      `${standIns.length} projects still on the stand-in (${standIns.slice(0, 4).join(", ")}${standIns.length > 4 ? ", ..." : ""})`,
   );

/* 4c. The contact form can send: its EmailJS IDs are filled in (round 38). */
const emailConfig = JSON.parse(read("data/contact.json")).email_config ?? {};
const missingIds = ["public_key", "service_id", "template_id"].filter(
   (key) => !emailConfig[key],
);
if (missingIds.length)
   finding(
      "contact form",
      `data/contact.json email_config is missing ${missingIds.join(", ")}`,
   );

/* 4d. The resume is built from Tristan's .tex and follows its latest commit
   (PLAN-growth item 4, scripts/build-resume.js). The source check needs the
   career repo, so it runs only where that is on disk. */
const cvVersion = JSON.parse(read("public/resume-pages/cv.json")).version;
if (!cvVersion || cvVersion === "placeholder")
   finding("resume", "public/resume-pages is still the placeholder");
else if (cvVersion.endsWith("+local"))
   finding(
      "CV",
      `built from uncommitted changes (${cvVersion}); commit the .tex and run pnpm resume:build`,
   );
else {
   const { RESUME_TEX, sourceVersion } = await import("./build-resume.js");
   let current = null;
   try {
      current = sourceVersion(RESUME_TEX);
   } catch {
      /* the career repo isn't here (CI): nothing to compare */
   }
   if (current && current !== cvVersion)
      finding(
         "CV",
         `built from ${cvVersion}, the .tex is at ${current}; run pnpm resume:build`,
      );
}

/* 5. The page is indexable and named. */
const index = read("index.html");
if (/name="robots"\s+content="noindex/i.test(index))
   finding("robots", "index.html still says noindex");
if (index.includes("[Name]"))
   finding("metadata", "index.html still has [Name] placeholders");

/* 6. Upstream screenshots out of git (README "Waiting on you"). */
const shots = tracked.filter((f) => /upstream\.png$/.test(f));
if (shots.length)
   finding(
      "upstream screenshots",
      `${shots.length} tracked (${shots[0]}, ...); drop them from history before pushing`,
   );

if (findings.length) {
   console.log(`Not ready for public: ${findings.length} finding(s).`);
   for (const f of findings) console.log(`- ${f}`);
   process.exit(1);
}
console.log(
   "Ready for public: no placeholder, example link, upstream identity, reference cover or noindex left.",
);
