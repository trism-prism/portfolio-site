import { describe, expect, it } from "vitest";
import cv from "../../public/resume-pages/cv.json";
import { careerFaults, parseCv } from "../../scripts/lib/resume-tex.js";

/* The resume pipeline (PLAN-growth item 4, scripts/build-resume.js): the parser on
   the macros Tristan's CV uses, and the committed build against his career
   rules. */

const TEX = String.raw`%% a comment line
\newcommand{\sect}[1]{x}
\begin{document}
\header{Ada Example}{\fontsize{9.2}{12}\selectfont Town, VA \textbar{} \href{mailto:ada@example.org}{ada@example.org} \textbar{} \href{https://github.com/ada}{github.com/ada}}
\sect{Education}
\entryf{\textbf{A University} – B.S. in Things}{Expected 2027}
\entryf{Coursework: One, Two}{}
\sect{Skills}
\entryf{\textbf{Languages:} C\#, C/C++}{}
\entryf{\textbf{Tools:} Git}{}
\sect{Experience}
\entryf{\textbf{Intern,} Company – Remote}{Sep 2026 – Present}
\begin{bul}
\item Cut a 50\% wait to \textasciitilde{}10 ms in \textbf{Q\&A}
\item Second
\end{bul}
\newpage
\entry{\textbf{Tool} \textbar{} \href{https://github.com/ada/tool}{github.com/ada/tool}}{Nov 2026}
\begin{bul}
\item Built it
\end{bul}
\sect{Research}
\entryf{\textbf{A Study}}{}
\begin{bul}
\item Found a thing
\end{bul}
\end{document}`;

describe("parseCv", () => {
   const parsed = parseCv(TEX);

   it("reads the header: the town as the tagline, the linked parts as links", () => {
      expect(parsed.header.name).toBe("Ada Example");
      expect(parsed.header.tagline).toEqual(["Town, VA"]);
      expect(parsed.header.links).toEqual([
         [{ t: "a", href: "mailto:ada@example.org", c: ["ada@example.org"] }],
         [{ t: "a", href: "https://github.com/ada", c: ["github.com/ada"] }],
      ]);
   });

   it("starts a new link at a line break in the contact block", () => {
      const twoLines = TEX.replace(
         String.raw`{ada@example.org} \textbar{} \href`,
         // the break (two backslashes), then \href
         String.raw`{ada@example.org}\\\href`,
      );
      expect(twoLines).not.toBe(TEX);
      expect(parseCv(twoLines).header.links).toEqual(parsed.header.links);
   });

   it("makes dated lines entries and undated lines rows", () => {
      expect(parsed.sections.map((s) => s.title)).toEqual([
         "Education",
         "Skills",
         "Experience",
         "Research",
      ]);
      const [school, coursework] = parsed.sections[0].blocks;
      expect(school).toMatchObject({
         t: "entry",
         title: ["A University"],
         subtitle: ["B.S. in Things"],
         date: ["Expected 2027"],
      });
      expect(coursework).toEqual({
         t: "rows",
         rows: [["Coursework: One, Two"]],
      });
      expect(parsed.sections[1].blocks).toEqual([
         {
            t: "rows",
            rows: [
               [{ t: "b", c: ["Languages:"] }, " C#, C/C++"],
               [{ t: "b", c: ["Tools:"] }, " Git"],
            ],
         },
      ]);
   });

   it("gives each entry the bul list after it, escapes undone", () => {
      const [job, tool] = parsed.sections[2].blocks;
      expect(job).toMatchObject({
         title: ["Intern"],
         subtitle: ["Company – Remote"],
         date: ["Sep 2026 – Present"],
      });
      if (job.t !== "entry" || tool.t !== "entry") throw new Error("entries");
      expect(job.items.map((item) => item.text)).toEqual([
         ["Cut a 50% wait to ~10 ms in ", { t: "b", c: ["Q&A"] }],
         ["Second"],
      ]);
      expect(tool.subtitle).toEqual([
         {
            t: "a",
            href: "https://github.com/ada/tool",
            c: ["github.com/ada/tool"],
         },
      ]);
      expect(tool.items).toHaveLength(1);
   });

   it("makes an undated line with bullets an entry, as the resume's research is", () => {
      const [study] = parsed.sections[3].blocks;
      expect(study).toMatchObject({ t: "entry", title: ["A Study"], date: [] });
      if (study.t !== "entry") throw new Error("entry");
      expect(study.items).toHaveLength(1);
   });

   it("names the career rules a source breaks", () => {
      expect(careerFaults("GPA: 4.0")).toEqual(["mentions a GPA"]);
      expect(careerFaults("a project management platform")).toEqual([]);
   });
});

describe("the committed resume", () => {
   it("is a real build, never the placeholder", () => {
      expect(cv.version).toMatch(/^[0-9a-f]{7,}$/);
      /* every string in the tree, so JSON's own brackets don't count */
      const text: string[] = [];
      JSON.stringify(cv, (_key, value: unknown) => {
         if (typeof value === "string") text.push(value);
         return value;
      });
      expect(text.join("\n")).not.toMatch(/\[[^\]\n]{2,}\]/);
   });

   it("keeps Tristan's career rules (no GPA, no platform name)", () => {
      expect(careerFaults(JSON.stringify(cv))).toEqual([]);
   });

   it("has every section with content", () => {
      expect(cv.sections.length).toBeGreaterThan(0);
      for (const section of cv.sections)
         expect(section.blocks.length).toBeGreaterThan(0);
   });
});
