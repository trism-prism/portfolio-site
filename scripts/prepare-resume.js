#!/usr/bin/env node
// Generate the placeholder resume the CV viewer shows. Nothing is fetched:
// the PDF is written by hand (one page of Helvetica text), then each page is
// rendered to a lossless WebP, exactly as the viewer expects them.
// Outputs (committed, so the site works straight after a clone):
//   public/resume.pdf              -- for the open-in-new-tab action
//   public/resume-pages/page-N.webp
//   public/resume-pages/manifest.json  { pages, width, height, version }
//   public/resume-pages/cv.json        { version, header, sections }
// Run `pnpm resume:placeholder` to regenerate them. Replace this script with
// the real resume pipeline once there is a resume (docs/redesign/
// REPLACE-BEFORE-PUBLIC.md).

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pdf } from "pdf-to-img";
import sharp from "sharp";
import { writeJson } from "./lib/write-json.js";

const VERSION = "placeholder";
const PUBLIC_DIR = path.resolve(import.meta.dirname, "../public");
const PDF_OUT = path.join(PUBLIC_DIR, "resume.pdf");
const PAGES_DIR = path.join(PUBLIC_DIR, "resume-pages");
const RENDER_SCALE = 4;

// [font, size, x, y, text]; y counts up from the bottom of an A4 page.
// \351 is e-acute in WinAnsiEncoding.
const LINES = [
   ["F2", 28, 56, 760, "[Name]"],
   ["F1", 12, 56, 738, "[Role]  |  [City, Country]  |  example.com"],
   ["F2", 20, 56, 640, "Placeholder r\\351sum\\351"],
   [
      "F1",
      12,
      56,
      610,
      "This page stands in for the real r\\351sum\\351 and carries no information.",
   ],
   ["F2", 13, 56, 560, "[Experience]"],
   ["F1", 11, 56, 540, "[Role], [Company]  -  [2025 - Present]"],
   ["F1", 11, 70, 522, "- [Line 1 about what was built and its result]"],
   ["F1", 11, 70, 506, "- [Line 2 about what was built and its result]"],
   ["F2", 13, 56, 470, "[Education]"],
   ["F1", 11, 56, 450, "[Degree], [School]  -  [2021 - 2024]"],
   ["F2", 13, 56, 414, "[Skills]"],
   ["F1", 11, 56, 394, "[Skill], [Skill], [Skill], [Skill]"],
];

const buildPdf = () => {
   const content = LINES.map(
      ([font, size, x, y, text]) =>
         `BT /${font} ${size} Tf ${x} ${y} Td (${text}) Tj ET`,
   ).join("\n");
   const objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
   ];
   let out = "%PDF-1.4\n";
   const offsets = [];
   objects.forEach((body, index) => {
      offsets.push(out.length);
      out += `${index + 1} 0 obj\n${body}\nendobj\n`;
   });
   const xref = out.length;
   out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
   for (const offset of offsets) {
      out += `${String(offset).padStart(10, "0")} 00000 n \n`;
   }
   out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
   return Buffer.from(out, "latin1");
};

// The structure the viewer's web view reads (src/components/ui/CvViewerModal/
// cvTypes.ts), all placeholder text.
const CV = {
   version: VERSION,
   header: {
      name: "[Name]",
      tagline: ["[Role]", "[City, Country]"],
      links: [[{ t: "a", href: "https://example.com", c: ["example.com"] }]],
   },
   sections: [
      {
         title: "Summary",
         blocks: [
            {
               t: "para",
               c: ["[Two sentences about the work and what it is aimed at.]"],
            },
         ],
      },
      {
         title: "Experience",
         blocks: [
            {
               t: "entry",
               title: ["[Company]"],
               subtitle: ["[Role]"],
               date: ["[2025 - Present]"],
               meta: ["[City, Country]"],
               items: [
                  {
                     text: ["[Line 3 about what was built and its result]"],
                     sub: [],
                  },
                  {
                     text: ["[Line 4 about what was built and its result]"],
                     sub: [["[A supporting detail]"]],
                  },
               ],
            },
         ],
      },
      {
         title: "Education",
         blocks: [
            {
               t: "entry",
               title: ["[School]"],
               subtitle: ["[Degree]"],
               date: ["[2021 - 2024]"],
               meta: [],
               items: [],
            },
         ],
      },
      {
         title: "Skills",
         blocks: [
            {
               t: "rows",
               rows: [
                  [
                     { t: "b", c: ["[Category]:"] },
                     " [Skill], [Skill], [Skill]",
                  ],
                  [{ t: "b", c: ["[Category]:"] }, " [Skill], [Skill]"],
               ],
            },
         ],
      },
   ],
};

await mkdir(PAGES_DIR, { recursive: true });
await writeFile(PDF_OUT, buildPdf());

console.log("Rendering pages...");
const document = await pdf(await readFile(PDF_OUT), { scale: RENDER_SCALE });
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
if (pageNum === 0 || width === 0 || height === 0) {
   throw new Error("Resume renderer produced no valid pages");
}

// Prettier-formatted, so the generated files pass the formatting gate as is.
await writeJson(path.join(PAGES_DIR, "manifest.json"), {
   pages: pageNum,
   width,
   height,
   version: VERSION,
});
await writeJson(path.join(PAGES_DIR, "cv.json"), CV);
console.log(`Done: ${pageNum} page(s), ${width}x${height}`);
