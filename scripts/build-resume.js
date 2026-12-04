#!/usr/bin/env node
// Build the resume the site shows from Tristan's own LaTeX source
// (PLAN-growth item 4; his one-page resume, round 46). One source, three outputs, all from the same run:
//   public/resume.pdf                   the PDF, compiled with tectonic as the
//                                       career pipeline compiles it
//   public/resume-pages/page-N.webp     each page, for the viewer's page view
//   public/resume-pages/manifest.json   { pages, width, height, version }
//   public/resume-pages/cv.json         { version, header, sections }, the
//                                       viewer's web view, parsed from the .tex
// The outputs are committed, so the site works straight after a clone and
// the deploy needs no LaTeX. Run `pnpm resume:build` after the .tex changes; the
// public gate (scripts/check-public.js) says when it has.
//
// Paths (override with RESUME_TEX and RESUME_FONTS):
//   the source  C:\Studio\career\resumes\Morton_Tristan_Resume_2026_SWE.tex
//   the fonts   C:\Studio\career\please-hire-me\data\fonts (ResumeSans)
// The URL stays /resume.pdf, never a versioned name, so links already sent
// keep working.

import { execFileSync } from "node:child_process";
import {
   copyFileSync,
   mkdirSync,
   mkdtempSync,
   readFileSync,
   readdirSync,
   rmSync,
   writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { pdf } from "pdf-to-img";
import sharp from "sharp";
import { careerFaults, parseCv } from "./lib/resume-tex.js";
import { writeJson } from "./lib/write-json.js";

export const RESUME_TEX =
   process.env.RESUME_TEX ??
   "C:/Studio/career/resumes/Morton_Tristan_Resume_2026_SWE.tex";
const RESUME_FONTS =
   process.env.RESUME_FONTS ?? "C:/Studio/career/please-hire-me/data/fonts";
const PUBLIC_DIR = path.resolve(import.meta.dirname, "../public");
const PDF_OUT = path.join(PUBLIC_DIR, "resume.pdf");
const PAGES_DIR = path.join(PUBLIC_DIR, "resume-pages");
const RENDER_SCALE = 4;

/* The version is the source's last commit in the career repo, marked when
   the file has changes not yet committed there. */
/* The source's last commit date, YYYY-MM-DD: the web view's "Updated". */
const sourceDate = (tex = RESUME_TEX) =>
   execFileSync(
      "git",
      [
         "-C",
         path.dirname(tex),
         "log",
         "-1",
         "--format=%cs",
         "--",
         path.basename(tex),
      ],
      { encoding: "utf8" },
   ).trim();

export const sourceVersion = (tex = RESUME_TEX) => {
   const dir = path.dirname(tex);
   const file = path.basename(tex);
   const git = (...args) =>
      execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" }).trim();
   const hash = git("log", "-1", "--format=%h", "--", file);
   if (!hash)
      throw new Error(`build-resume: ${file} has no commit in its repo`);
   const dirty = git("status", "--porcelain", "--", file) !== "";
   return dirty ? `${hash}+local` : hash;
};

/* tectonic cannot load fonts by path, so the build runs in a temp folder
   holding the source and the fonts, as the career pipeline's
   build_resume.py does. */
const compile = (tex) => {
   const dir = mkdtempSync(path.join(os.tmpdir(), "cv-"));
   try {
      for (const font of readdirSync(RESUME_FONTS).filter((f) =>
         /^ResumeSans-.*\.ttf$/.test(f),
      ))
         copyFileSync(path.join(RESUME_FONTS, font), path.join(dir, font));
      writeFileSync(path.join(dir, "resume.tex"), tex);
      execFileSync("tectonic", ["resume.tex"], { cwd: dir, stdio: "pipe" });
      return readFileSync(path.join(dir, "resume.pdf"));
   } finally {
      rmSync(dir, { recursive: true, force: true });
   }
};

const main = async () => {
   const tex = readFileSync(RESUME_TEX, "utf8");
   const faults = careerFaults(tex);
   if (faults.length)
      throw new Error(
         `build-resume: the resume source ${faults.join(" and ")}`,
      );
   const version = sourceVersion();
   const cv = { version, updated: sourceDate(), ...parseCv(tex) };

   console.log(`Compiling ${path.basename(RESUME_TEX)} (${version})...`);
   const pdfBytes = compile(tex);
   mkdirSync(PAGES_DIR, { recursive: true });
   for (const old of readdirSync(PAGES_DIR).filter((f) => f.endsWith(".webp")))
      rmSync(path.join(PAGES_DIR, old));
   writeFileSync(PDF_OUT, pdfBytes);

   console.log("Rendering pages...");
   const document = await pdf(pdfBytes, { scale: RENDER_SCALE });
   let pageNum = 0;
   let width = 0;
   let height = 0;
   for await (const pagePng of document) {
      pageNum += 1;
      const img = sharp(pagePng);
      if (pageNum === 1) {
         const meta = await img.metadata();
         width = meta.width ?? 0;
         height = meta.height ?? 0;
      }
      const out = path.join(PAGES_DIR, `page-${pageNum}.webp`);
      await img.webp({ lossless: true, effort: 6 }).toFile(out);
      console.log(`  ${out}`);
   }
   if (pageNum === 0 || width === 0 || height === 0)
      throw new Error("build-resume: the renderer produced no pages");

   // Prettier-formatted, so the generated files pass the formatting gate as is.
   await writeJson(path.join(PAGES_DIR, "manifest.json"), {
      pages: pageNum,
      width,
      height,
      version,
   });
   await writeJson(path.join(PAGES_DIR, "cv.json"), cv);
   console.log(`Done: ${pageNum} page(s), ${width}x${height}, ${version}`);
};

if (process.argv[1] === import.meta.filename) await main();
