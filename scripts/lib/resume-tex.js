// Parse Tristan's resume source (C:\Studio\career\resumes\Morton_Tristan_Resume_2026_SWE.tex,
// the file its PDF is compiled from) into the JSON tree the viewer renders
// as HTML (src/components/ui/CvViewerModal/cvTypes.ts). Only the macros the resume
// uses are understood: \header{name}{contact line}, \sect{title},
// \entryf{left}{right} and \entry{left}{right}, the bul list, and the inline
// \textbf, \textit, \href, \textbar and \textasciitilde. Layout commands
// (\fontsize, \selectfont, \vspace, \newpage, \noindent, \par) are dropped.
//
// The inline reader follows upstream's scripts/resume-tex.js (portfolio-react,
// GPL-3.0), rewritten for this resume's macros.
//
// Inline node:  string | { t: "b"|"i"|"code", c } | { t: "a", href, c } | { t: "br" }
// Block node:   { t: "entry", title, subtitle, date, meta, items: Bullet[] }
//               | { t: "rows", rows: Inline[][] }

/** Index of the first "%" not escaped as "\%", or -1. */
const commentStart = (line) => {
   let at = line.indexOf("%");
   while (at > 0 && line[at - 1] === "\\") at = line.indexOf("%", at + 1);
   return at;
};

const stripComments = (src) =>
   src
      .replaceAll("\r\n", "\n")
      .split("\n")
      .map((line) => {
         const at = commentStart(line);
         return at === -1 ? line : line.slice(0, at);
      })
      .join("\n");

/* TeX escapes and quote ligatures; the source's own en dashes stay as they
   are, so the web view reads as the PDF does. */
const cleanText = (text) =>
   text
      .replaceAll(/\\([%&#_$])/g, "$1")
      .replaceAll("---", "\u2014")
      .replaceAll("--", "\u2013")
      .replaceAll("``", "\u201c")
      .replaceAll("''", "\u201d")
      .replaceAll(String.raw`\ `, " ")
      .replaceAll(/\s+/g, " ");

/** Read a balanced {...} group starting at src[i] === "{". */
const readGroup = (src, i) => {
   let depth = 0;
   for (let j = i; j < src.length; j++) {
      const ch = src[j];
      if (ch === "\\") {
         j++;
         continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") {
         depth--;
         if (depth === 0) return { body: src.slice(i + 1, j), end: j + 1 };
      }
   }
   throw new Error(
      `resume-tex: unbalanced braces near: ${src.slice(i, i + 60)}`,
   );
};

const skipSpace = (src, i) => {
   let pos = i;
   while (pos < src.length && /\s/.test(src[pos])) pos++;
   return pos;
};

/** Read n consecutive {..} arguments after position i. */
const readArgs = (src, i, n) => {
   const args = [];
   let pos = i;
   for (let k = 0; k < n; k++) {
      pos = skipSpace(src, pos);
      if (src[pos] !== "{")
         throw new Error(
            `resume-tex: expected { at ${src.slice(pos, pos + 40)}`,
         );
      const { body, end } = readGroup(src, pos);
      args.push(body);
      pos = end;
   }
   return { args, end: pos };
};

const STYLE = { textbf: "b", textit: "i", texttt: "code" };
/* layout commands and how many {..} arguments each takes */
const DROP = new Map([
   ["fontsize", 2],
   ["selectfont", 0],
   ["vspace", 1],
   ["hspace", 1],
   ["newpage", 0],
   ["noindent", 0],
   ["par", 0],
   ["nointerlineskip", 0],
]);
/* text commands that stand for one character */
const CHARS = { textbar: "|", textasciitilde: "~", textbullet: "\u2022" };

const pushText = (out, text) => {
   const clean = cleanText(text);
   if (!clean) return;
   const last = out.at(-1);
   if (typeof last === "string") out[out.length - 1] = last + clean;
   else out.push(clean);
};

const trimRun = (nodes) => {
   const out = [...nodes];
   if (typeof out[0] === "string") out[0] = out[0].trimStart();
   if (typeof out.at(-1) === "string")
      out[out.length - 1] = out.at(-1).trimEnd();
   return out.filter((node) => node !== "");
};

/** Push the nodes of command `name`, whose arguments start at pos; returns the end. */
const emitCommand = (src, pos, name, run) => {
   if (name === "href") {
      const { args, end } = readArgs(src, pos, 2);
      const c = parseInline(args[1]);
      // Only https and mailto links survive; any other scheme keeps its text.
      if (/^(https:|mailto:)/i.test(args[0].trim()))
         run.out.push({ t: "a", href: args[0].trim(), c });
      else run.out.push(...c);
      return end;
   }
   if (STYLE[name]) {
      const { args, end } = readArgs(src, pos, 1);
      run.out.push({ t: STYLE[name], c: parseInline(args[0]) });
      return end;
   }
   if (DROP.has(name)) return readArgs(src, pos, DROP.get(name)).end;
   // \small{..} and anything else unknown: keep the content.
   const open = skipSpace(src, pos);
   if (src[open] !== "{") return open;
   const { body, end } = readGroup(src, open);
   run.out.push(...parseInline(body));
   return end;
};

/** Read the control sequence at src[i] === "\\"; returns the next index. */
const readCommand = (src, i, run) => {
   if (src[i + 1] === "\\") {
      run.flush();
      run.out.push({ t: "br" });
      // \\[5.5pt]: the spacing option is layout
      const opt = /^\s*\[[^\]]*\]/.exec(src.slice(i + 2));
      return i + 2 + (opt ? opt[0].length : 0);
   }
   const match = /^\\([A-Za-z]+)\*?/.exec(src.slice(i));
   if (!match) {
      run.buf += src.slice(i, i + 2);
      return i + 2;
   }
   const name = match[1];
   let pos = i + match[0].length;
   if (CHARS[name]) {
      run.buf += CHARS[name];
      // \textbar{}: the empty group only ends the command name
      if (src.startsWith("{}", pos)) pos += 2;
      return pos;
   }
   run.flush();
   return emitCommand(src, pos, name, run);
};

export function parseInline(src) {
   const run = {
      out: [],
      buf: "",
      flush() {
         pushText(this.out, this.buf);
         this.buf = "";
      },
   };
   let i = 0;
   while (i < src.length) {
      const ch = src[i];
      if (ch === "\\") i = readCommand(src, i, run);
      else if (ch === "{" || ch === "}") i++;
      else {
         run.buf += ch === "~" ? " " : ch;
         i++;
      }
   }
   run.flush();
   return trimRun(run.out);
}

const plain = (nodes) =>
   nodes.map((n) => (typeof n === "string" ? n : plain(n.c ?? []))).join("");

/* Drop separators ("|", "-", en dash, ",") and spaces at the ends of a run. */
const SEP = /^[\s|,\u2013\u2014-]+|[\s|,\u2013\u2014-]+$/g;
const trimSeparators = (nodes) => {
   const out = [...nodes];
   if (typeof out[0] === "string") out[0] = out[0].replace(SEP, "");
   if (typeof out.at(-1) === "string")
      out[out.length - 1] = out.at(-1).replace(SEP, "");
   return out.filter((n) => n !== "");
};

/* "\textbf{Title} – rest": the bold run is the title, the rest the subtitle.
   A trailing comma inside the bold ("Intern,") is the PDF's punctuation. */
const splitTitle = (nodes) => {
   const at = nodes.findIndex((n) => typeof n !== "string" && n.t === "b");
   if (at === -1) return { title: trimSeparators(nodes), subtitle: [] };
   return {
      title: trimSeparators(nodes[at].c),
      subtitle: trimSeparators(nodes.slice(at + 1)),
   };
};

/** The \item texts of one bul list. */
const parseBullets = (body) =>
   body
      .split(/\\item\b/)
      .slice(1)
      .map((text) => ({ text: parseInline(text), sub: [] }))
      .filter((bullet) => bullet.text.length > 0);

const BLOCK = /\\entryf?(?=\s*\{)|\\begin\{bul\}/g;

/**
 * One section body into blocks. \entryf{left}{right} with a right side (a
 * date, or on the resume a project's repo link) or with a bul list straight
 * after it is an entry, and that list is its bullets; any other is a row
 * (skills, coursework), and rows next to each other share a block.
 */
const parseBlocks = (src) => {
   const blocks = [];
   for (let m = BLOCK.exec(src); m; m = BLOCK.exec(src)) {
      if (m[0].startsWith("\\begin")) {
         const close = src.indexOf("\\end{bul}", m.index);
         if (close === -1)
            throw new Error("resume-tex: \\begin{bul} has no end");
         const items = parseBullets(src.slice(m.index + m[0].length, close));
         const last = blocks.at(-1);
         if (last?.t !== "entry" || last.items.length)
            throw new Error("resume-tex: a bul list with no entry before it");
         last.items = items;
         BLOCK.lastIndex = close + "\\end{bul}".length;
         continue;
      }
      const { args, end } = readArgs(src, m.index + m[0].length, 2);
      BLOCK.lastIndex = end;
      const left = parseInline(args[0]);
      const date = parseInline(args[1]);
      const hasBullets = src.startsWith(
         String.raw`\begin{bul}`,
         skipSpace(src, end),
      );
      if (date.length || hasBullets) {
         blocks.push({
            t: "entry",
            ...splitTitle(left),
            date,
            meta: [],
            items: [],
         });
      } else {
         const last = blocks.at(-1);
         if (last?.t === "rows") last.rows.push(left);
         else blocks.push({ t: "rows", rows: [left] });
      }
   }
   return blocks;
};

/* \header{name}{contact line}: the plain parts of the contact line are the
   tagline (the town), the linked ones the links. */
const parseHeader = (src) => {
   const at = src.indexOf("\\header");
   if (at === -1) throw new Error("resume-tex: no \\header");
   const { args, end } = readArgs(src, at + "\\header".length, 2);
   const parts = [[]];
   for (const node of parseInline(args[1])) {
      /* a line break in the contact block separates entries too */
      if (node.t === "br") {
         parts.push([]);
         continue;
      }
      if (typeof node !== "string" || !node.includes("|")) {
         parts.at(-1).push(node);
         continue;
      }
      node.split("|").forEach((piece, k) => {
         if (k > 0) parts.push([]);
         if (piece.trim()) parts.at(-1).push(piece.trim());
      });
   }
   const groups = parts.map(trimSeparators).filter((g) => g.length);
   const linked = (g) => g.some((n) => typeof n !== "string" && n.t === "a");
   return {
      header: {
         name: plain(parseInline(args[0])).trim(),
         tagline: groups.filter((g) => !linked(g)).map((g) => plain(g)),
         links: groups.filter(linked),
      },
      end,
   };
};

/** The resume .tex source into { header, sections: [{ title, blocks }] }. */
export function parseCv(tex) {
   const src = stripComments(tex);
   const begin = src.indexOf("\\begin{document}");
   const finish = src.indexOf("\\end{document}");
   if (begin === -1 || finish === -1)
      throw new Error("resume-tex: no document body");
   const body = src.slice(begin + "\\begin{document}".length, finish);
   const { header, end } = parseHeader(body);
   const sections = [];
   for (const part of body
      .slice(end)
      .split(/\\sect(?=\s*\{)/)
      .slice(1)) {
      const { body: titleSrc, end: titleEnd } = readGroup(
         part,
         part.indexOf("{"),
      );
      BLOCK.lastIndex = 0;
      sections.push({
         title: plain(parseInline(titleSrc)).trim(),
         blocks: parseBlocks(part.slice(titleEnd)),
      });
   }
   return { header, sections };
}

/* Career rules (C:\Studio\career\AGENTS.md): no GPA anywhere, and the Formwork
   platform's name never appears. Returns the rule each text breaks. */
export function careerFaults(text) {
   const faults = [];
   if (/\bGPA\b/i.test(text)) faults.push("mentions a GPA");
   if (/\bMatter\b/.test(text)) faults.push("names the Formwork platform");
   return faults;
}
