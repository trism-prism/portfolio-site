import { describe, expect, it } from "vitest";
import constants from "../../docs/redesign/covers/kit-constants.json";
import { lintCover } from "./helpers/coverLint";

/* The cover standard (STYLE-SPEC §9). New covers live in covers/scenes/ and
   pass the static rules measured from upstream's kit; upstream's own files
   stay untouched as the reference set (K-16). The rendered half of the
   standard is the cover lab (tools/review/covers.cjs, K-15). */

const COVERS = import.meta.glob<string>(
   [
      "/src/pages/projects/covers/**/*.ts",
      "/src/pages/projects/covers/**/*.tsx",
   ],
   { query: "?raw", import: "default", eager: true },
);
const path = (key: string) => key.replace(/^\//, "");
const OWN = Object.entries(COVERS).filter(([key]) =>
   key.includes("/covers/scenes/"),
);
const KIT_SCENES = constants.scenes.map((s) => s.file);
const source = (file: string) => COVERS[`/${file}`];

const sha256 = async (text: string) => {
   const bytes = new TextEncoder().encode(text.replace(/\r\n/g, "\n"));
   const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
   return [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
};

/* Kit scenes that break a rule the standard keeps, each with its reason.
   A new cover gets no such exception. */
const KIT_EXCEPTIONS: Record<string, RegExp[]> = {
   /* one 7 px label set by hand */
   "src/pages/projects/covers/DiagramScene.tsx": [/its own type/],
   /* a local 2 % white, outside the kit's eight steps */
   "src/pages/projects/covers/gate/MiddlewareVariant.tsx": [
      /a colour function/,
   ],
   /* its bars run their own loop on the scene driver */
   "src/pages/projects/covers/CostScene.tsx": [
      /imports "@utils\/sceneClock"/,
      /a duration of its own/,
   ],
   /* blinking carets (1 s, 1.2 s): M-4 rules them out of new covers */
   "src/pages/projects/covers/ArenaScene.tsx": [/a duration of its own/],
   "src/pages/projects/covers/ForgeScene.tsx": [/a duration of its own/],
};

describe("the cover standard (STYLE-SPEC §9)", () => {
   it("finds upstream's kit scenes", () => {
      expect(KIT_SCENES).toHaveLength(21);
      for (const file of KIT_SCENES)
         expect(source(file), file).toBeTypeOf("string");
   });

   it("passes every kit scene, apart from the recorded exceptions", () => {
      for (const file of KIT_SCENES) {
         const allowed = KIT_EXCEPTIONS[file] ?? [];
         const faults = lintCover(source(file)).filter(
            (f) => !allowed.some((r) => r.test(f)),
         );
         expect(faults, file).toEqual([]);
      }
   });

   it("catches each seeded fault in a copy of a kit cover", () => {
      const clean = source("src/pages/projects/covers/AgentCoreScene.tsx");
      expect(lintCover(clean)).toEqual([]);
      const seeded: [string, (s: string) => string, RegExp][] = [
         [
            "a hex colour",
            (s) => s.replace("fill={INK}", 'fill="#ff0000"'),
            /colour literal/,
         ],
         [
            "an rgba colour",
            (s) => s.replace("fill={INK}", 'fill="rgba(1,2,3,0.5)"'),
            /colour function/,
         ],
         [
            "a font size",
            (s) =>
               s.replace(
                  "const DASH",
                  "const BIG = { fontSize: 11 };\nconst DASH",
               ),
            /its own type/,
         ],
         [
            "a fifth label",
            (s) =>
               s.replace(
                  "<Packet color",
                  "<Label at={[30, 30]}>EXTRA</Label>\n<Packet color",
               ),
            /5 labels/,
         ],
         [
            "a lowercase label",
            (s) => s.replace(">\n            S3\n", ">\n            s3\n"),
            /capitals/,
         ],
         ["a 4 s loop", (s) => s.replace("clock(6)", "clock(4)"), /every 4 s/],
         [
            "a family import",
            (s) =>
               s.replace(
                  'from "./kit/primitives"',
                  'from "./infra/primitives"',
               ),
            /kit only/,
         ],
         [
            "another theme colour",
            (s) =>
               s.replace(
                  "import { AMBER, GREEN }",
                  "import { AMBER, BLUE, GREEN }",
               ),
            /BLUE/,
         ],
         [
            "a blur",
            (s) =>
               s.replace(
                  "const DASH",
                  'const SOFT = { filter: "blur(2px)" };\nconst DASH',
               ),
            /filter, blur/,
         ],
         [
            "an off-step tint",
            (s) => s.replace("`${tint}80`", "`${tint}81`"),
            /tint step 81/,
         ],
         [
            "a stray texture",
            (s) => s.replace("texture={COLUMNS}", "texture={STRIPES}"),
            /texture STRIPES/,
         ],
         [
            "an off-range focus",
            (s) => s.replace('focus="40% 45%"', 'focus="5% 45%"'),
            /focuses the wash/,
         ],
         [
            "a fifth packet",
            (s) =>
               s.replace(
                  "<Pip at",
                  "<Packet color={tint} loop={ASK_PACKET} />\n<Packet color={tint} loop={ASK_PACKET} />\n<Pip at",
               ),
            /5 packets/,
         ],
         [
            "a timer",
            (s) =>
               s.replace("const DASH", "setTimeout(() => {}, 10);\nconst DASH"),
            /timer of its own/,
         ],
         [
            "a late hold",
            (s) => s.replace("HOLD = 0.9", "HOLD = 0.8"),
            /holds to 0.8/,
         ],
      ];
      for (const [what, seed, expected] of seeded) {
         const changed = seed(clean);
         expect(changed, `${what}: the seed applied`).not.toBe(clean);
         expect(lintCover(changed).join("\n"), what).toMatch(expected);
      }
   });

   it("holds every new cover to the standard", () => {
      for (const [key, src] of OWN)
         expect(lintCover(src), path(key)).toEqual([]);
   });

   it("keeps upstream's reference covers untouched, and nothing new outside covers/scenes/", async () => {
      const reference = constants.reference as Record<string, string>;
      for (const [key, src] of Object.entries(COVERS)) {
         let file = path(key);
         let text = src;
         if (/\/covers\/(kit|scenes)\//.test(file)) continue;
         if (/\/(coverRegistry\.ts|ProjectCover\.tsx)$/.test(file)) continue;
         /* a reference scene moved to covers/reference/ when its project was
            cut: the same file one level down, its imports one level up */
         if (file.includes("/covers/reference/")) {
            file = file.replace("/covers/reference/", "/covers/");
            text = src.replaceAll('from "../', 'from "./');
         }
         expect(
            reference[file],
            `${file} is not in the reference set: new covers go in covers/scenes/`,
         ).toBeDefined();
         expect(await sha256(text), `${file} changed`).toBe(reference[file]);
      }
   });
});
