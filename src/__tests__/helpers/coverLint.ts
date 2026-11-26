import constants from "../../../docs/redesign/covers/kit-constants.json";

/* The static half of the cover standard (STYLE-SPEC §9, K-1 to K-14): what a
   cover's source may contain, from the values measured on upstream's kit
   (docs/redesign/covers/kit-constants.json). The cover lab checks the
   rendered half (tools/review/covers.cjs). Returns one line per fault. */

const { allowed } = constants;

const IMPORTS = new Set(["motion/react", "react", "@/constants/theme"]);
const KIT_IMPORT = /^(\.\.?\/)+kit\/(primitives|sceneTokens|beats)$/;
const THEME_NAMES = new Set(["GREEN", "AMBER"]);
const FORBIDDEN: [RegExp, string][] = [
   [/#[0-9a-fA-F]{3,8}\b/, "a colour literal (K-7)"],
   [/\b(?:rgba?|hsla?|oklch|oklab)\(/, "a colour function (K-7)"],
   [
      /\b(?:fontSize|fontFamily|fontWeight|letterSpacing|lineHeight)\b/,
      "its own type (K-14)",
   ],
   [
      /\bfilter\b\s*[:=]|\bblur\(|drop-shadow|\bboxShadow\b|textShadow/,
      "a filter, blur or shadow (K-13)",
   ],
   [/@keyframes|\banimation\s*:/, "a CSS animation (K-13)"],
   [
      /\bsetTimeout\b|\bsetInterval\b|\brequestAnimationFrame\b/,
      "a timer of its own (K-13)",
   ],
];

const between = (value: number, [lo, hi]: number[]) =>
   value >= lo && value <= hi;

/* `<Tag ...>children</Tag>` or `<Tag ... />` blocks. */
const tags = (src: string, tag: string) =>
   [
      ...src.matchAll(
         new RegExp(`<${tag}\\b([\\s\\S]*?)(/>|>([\\s\\S]*?)</${tag}>)`, "g"),
      ),
   ].map((m) => ({ attrs: m[1], children: (m[3] ?? "").trim() }));
const attr = (attrs: string, name: string) =>
   attrs
      .match(new RegExp(`\\b${name}=(?:\\{([^}]*)\\}|"([^"]*)")`))
      ?.slice(1)
      .find(Boolean) ?? null;

export const lintCover = (src: string): string[] => {
   const faults: string[] = [];
   const code = src
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");

   /* K-1: the kit, Motion, React and the two status colours only */
   for (const m of code.matchAll(
      /import\s+(?:type\s+)?\{?([^}"]*)\}?\s*from\s*"([^"]+)"/g,
   )) {
      const [, names, from] = m;
      if (!IMPORTS.has(from) && !KIT_IMPORT.test(from))
         faults.push(`imports "${from}" (K-1: kit only)`);
      if (from === "@/constants/theme") {
         for (const name of names
            .split(",")
            .map((n) => n.trim().replace(/^type\s+/, ""))
            .filter(Boolean))
            if (!THEME_NAMES.has(name))
               faults.push(
                  `imports ${name} from the theme (K-2: green and amber only)`,
               );
      }
   }

   for (const [pattern, what] of FORBIDDEN)
      if (pattern.test(code)) faults.push(`has ${what}`);

   /* K-7: tint strengths are the measured steps */
   for (const m of code.matchAll(/\$\{tint\}([0-9a-fA-F]{2})/g))
      if (!allowed.tintAlphas.includes(m[1].toLowerCase()))
         faults.push(`uses tint step ${m[1]} (K-7)`);

   /* K-6: the Shell, one texture, the wash's focus in the measured range */
   const shells = tags(code, "Shell");
   if (shells.length !== 1)
      faults.push(`has ${shells.length} Shells (K-6: exactly one)`);
   for (const { attrs } of shells) {
      const texture = attr(attrs, "texture");
      if (!texture || !allowed.textures.includes(texture))
         faults.push(`uses texture ${texture} (K-6)`);
      const focus = attrs.match(/focus="([\d.]+)% ([\d.]+)%"/);
      if (!focus) faults.push("gives the Shell no literal focus (K-6)");
      else if (
         !between(Number(focus[1]), allowed.focusX) ||
         !between(Number(focus[2]), allowed.focusY)
      )
         faults.push(
            `focuses the wash at ${focus[1]}% ${focus[2]}% (K-6: x ${allowed.focusX.join("–")}, y ${allowed.focusY.join("–")})`,
         );
   }

   /* K-9: one loop of an allowed length; the hold and the fade */
   const clocks = [
      ...[...code.matchAll(/\bclock\(([\d.]+)\)/g)].map((m) => Number(m[1])),
      ...[...code.matchAll(/\bCYCLE = ([\d.]+)/g)].map((m) => Number(m[1])),
   ];
   if (!clocks.length) faults.push("binds no clock (K-9)");
   for (const c of clocks)
      if (!allowed.clocks.includes(c))
         faults.push(
            `loops every ${c} s (K-9: ${allowed.clocks.join(" or ")} s)`,
         );
   const hold = code.match(/\bHOLD = ([\d.]+)/)?.[1];
   const gone = code.match(/\bGONE = ([\d.]+)/)?.[1];
   if (hold && !allowed.hold.includes(Number(hold)))
      faults.push(`holds to ${hold} (K-9)`);
   if (gone && !allowed.gone.includes(Number(gone)))
      faults.push(`is gone by ${gone} (K-9)`);
   if (/\bduration:\s*[\d.]+/.test(code))
      faults.push("sets a duration of its own (K-9: the clock only)");

   /* K-10, K-11: packets */
   const packets = tags(code, "Packet");
   if (!between(packets.length, allowed.packetsPerScene))
      faults.push(
         `has ${packets.length} packets (K-11: at most ${allowed.packetsPerScene[1]})`,
      );
   for (const { attrs } of packets) {
      const size = attr(attrs, "size");
      if (size && !allowed.packetSizes.includes(Number(size)))
         faults.push(`draws a ${size} px packet (K-10)`);
   }
   for (const { attrs } of tags(code, "Pip")) {
      const size = attr(attrs, "size");
      if (size && !allowed.pipSizes.includes(Number(size)))
         faults.push(`draws a ${size} px pip (K-10)`);
   }

   /* K-8: strokes and corners */
   for (const { attrs } of tags(code, "Trace")) {
      const width = Number(attr(attrs, "width"));
      if (Number.isFinite(width) && !between(width, allowed.traceWidths))
         faults.push(`draws a ${width}-unit trace (K-8)`);
   }
   for (const { attrs } of tags(code, "Panel")) {
      const rx = Number(attr(attrs, "rx"));
      if (
         Number.isFinite(rx) &&
         attr(attrs, "rx") !== null &&
         !between(rx, allowed.panelRx)
      )
         faults.push(`rounds a panel to ${rx} (K-8)`);
   }

   /* K-11, K-14: labels */
   const labels = tags(code, "Label");
   if (!between(labels.length, allowed.labelsPerScene))
      faults.push(
         `has ${labels.length} labels (K-11: at most ${allowed.labelsPerScene[1]})`,
      );
   for (const { children } of labels) {
      /* words from a constant ({name}) are checked rendered, in the cover lab */
      if (/^\{[\w.[\]]+\}$/.test(children)) continue;
      if (!/^[A-Z0-9_ ./:#+-]+$/.test(children))
         faults.push(
            `labels "${children}" (K-14: the project's words in capitals)`,
         );
      else if (!between(children.length, allowed.labelChars))
         faults.push(
            `labels "${children}" (K-14: ${allowed.labelChars.join("–")} characters)`,
         );
   }
   return faults;
};
