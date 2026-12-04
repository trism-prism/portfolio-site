import { describe, expect, it } from "vitest";
import { LANTERN } from "@/constants/lantern";

/* Keeps "Stone and brass" (D-27), lit by Facet's magic (D-28), from
   drifting, as Tristan asked when he chose it: one primitive, the approved
   colours, no rounded corners, one prismatic action, and the restyled parts
   never slide back to upstream's look. */

// The sources themselves, as text (Vite's raw import).
const SOURCES = import.meta.glob<string>(
   [
      "/src/styles/lantern.css",
      "/src/components/layout/Header/*.tsx",
      "/src/components/world/World.tsx",
      "/src/components/layout/Navigation/*.tsx",
      "/src/components/ui/MotionPreferenceControl.tsx",
      "/src/components/ui/SectionHeader.tsx",
      "/src/pages/about/*.tsx",
      "/src/pages/experience/Experience.tsx",
      "/src/pages/experience/TimelineCardContent.tsx",
      "/src/pages/experience/ExperienceModal.tsx",
      "/src/pages/experience/Modal*.tsx",
      "/src/pages/experience/ProjectSourceLink.tsx",
      "/src/pages/education/*.tsx",
      "/src/pages/skill/*.tsx",
      "/src/pages/projects/*.tsx",
      "/src/pages/projects/projectConstants.ts",
      "/src/pages/achievement/*.tsx",
      "/src/pages/services/*.tsx",
      "/src/pages/services/servicesConstants.ts",
      "/src/pages/stats/*.tsx",
      "/src/pages/stats/statsTokens.ts",
      "/src/pages/news/*.tsx",
      "/src/pages/news/newsTypes.ts",
      "/src/pages/contact/*.tsx",
      "/src/pages/contact/contactConstants.ts",
      "/src/components/ui/Toast.tsx",
      "/src/components/ui/CommandPalette/CommandPalette.tsx",
      "/src/components/ui/CvViewerModal/CvViewerModal.tsx",
      "/src/components/ui/CvViewerModal/CvDocument.tsx",
      "/src/components/layout/Footer/Footer.tsx",
      "/src/components/layout/Footer/FooterSocial.tsx",
      "/src/components/layout/Footer/CopyEmail.tsx",
      "/src/components/layout/Footer/FooterStage.tsx",
      "/src/components/ui/BackToTop.tsx",
      "/src/components/ui/ScrollProgress.tsx",
      "/src/components/ui/Gloss.tsx",
      "/src/components/ui/Annotations/AnnotationsLayer.tsx",
      "/src/components/ui/SectionLoader.tsx",
      "/src/components/layout/DeferredSection.tsx",
      "/src/components/common/ErrorBoundary.tsx",
   ],
   { query: "?raw", import: "default", eager: true },
);
const read = (path: string) => {
   const src = SOURCES[`/${path}`];
   if (src === undefined) throw new Error(`not loaded: ${path}`);
   return src;
};
// The layer's rules, without its comments (which name what they forbid).
const css = read("src/styles/lantern.css").replace(/\/\*[\s\S]*?\*\//g, "");
const hex = (h: string) => {
   const v = h.replace("#", "").toLowerCase();
   return v.length === 3
      ? v
           .split("")
           .map((c) => c + c)
           .join("")
      : v;
};
const tokenHex = new Set(Object.values(LANTERN).map(hex));

/** The parts of the site already on the Lantern layer. */
const ON_LAYER = [
   "src/components/layout/Header/Hero.tsx",
   "src/components/layout/Header/HeroContent.tsx",
   "src/components/layout/Header/HeroTagline.tsx",
   "src/components/layout/Header/HeroSocial.tsx",
   "src/components/layout/Navigation/NavBar.tsx",
   "src/components/layout/Navigation/DesktopNav.tsx",
   "src/components/layout/Navigation/NavMoreMenu.tsx",
   "src/components/layout/Navigation/MobileMenu.tsx",
   "src/components/ui/CommandPalette/CommandPalette.tsx",
   "src/components/ui/MotionPreferenceControl.tsx",
   "src/components/world/World.tsx",
   // About, the first section on the layer (D-29).
   "src/pages/about/About.tsx",
   "src/pages/about/HighlightCard.tsx",
   "src/pages/about/QuickFacts.tsx",
   // Experience's timeline (D-29). The shared timeline parts opt in by prop,
   // so they still hold upstream's look for Education until it moves.
   "src/pages/experience/Experience.tsx",
   "src/pages/experience/TimelineCardContent.tsx",
   // Its details window (D-29, round 3). ModalShell, ModalHeaderShell and
   // CaseStudyBrief opt in by prop, so Projects and the CV viewer keep
   // upstream's look until they move.
   "src/pages/experience/ExperienceModal.tsx",
   "src/pages/experience/ModalHeader.tsx",
   "src/pages/experience/ModalContent.tsx",
   "src/pages/experience/ModalProjectCard.tsx",
   "src/pages/experience/ModalContributions.tsx",
   "src/pages/experience/ProjectSourceLink.tsx",
   // Education (D-29, round 4), on the same timeline parts.
   "src/pages/education/Education.tsx",
   "src/pages/education/EducationCardContent.tsx",
   "src/pages/education/ExpandableExtras.tsx",
   // Skills (D-29, round 5): still, wrapped rows; no rails or breathing (M-4).
   "src/pages/skill/Skill.tsx",
   "src/pages/skill/SkillCategory.tsx",
   "src/pages/skill/SkillTagGroup.tsx",
   "src/pages/skill/SkillChip.tsx",
   // Projects (D-29, round 6); the covers and the demos keep their own art.
   "src/pages/projects/Projects.tsx",
   "src/pages/projects/ProjectGrid.tsx",
   "src/pages/projects/ProjectCard.tsx",
   "src/pages/projects/ProjectCardHeader.tsx",
   "src/pages/projects/ProjectLink.tsx",
   "src/pages/projects/ProjectModal.tsx",
   "src/pages/projects/ProjectModalHeader.tsx",
   "src/pages/projects/ProjectModalBody.tsx",
   "src/pages/projects/OpenSourceBanner.tsx",
   "src/pages/projects/ContribSection.tsx",
   "src/pages/projects/ContribCard.tsx",
   "src/pages/projects/DiscussionCard.tsx",
   "src/pages/projects/projectConstants.ts",
   // Achievements (D-29, round 8): still badges, no rail, float or springs (M-4).
   "src/pages/achievement/Achievement.tsx",
   "src/pages/achievement/CertBadgeShowcase.tsx",
   "src/pages/achievement/CertBadge.tsx",
   "src/pages/achievement/BadgesSection.tsx",
   "src/pages/achievement/RailBadge.tsx",
   "src/pages/achievement/CompetitionsSection.tsx",
   "src/pages/achievement/CompetitionResult.tsx",
   "src/pages/services/Services.tsx",
   "src/pages/services/ServiceCard.tsx",
   "src/pages/services/servicesConstants.ts",
   "src/pages/stats/Stats.tsx",
   "src/pages/stats/StatsBand.tsx",
   "src/pages/stats/StatFigure.tsx",
   "src/pages/stats/CodingProfiles.tsx",
   "src/pages/stats/WideProfileCard.tsx",
   "src/pages/stats/GitHubCard.tsx",
   "src/pages/stats/LeetCodeCard.tsx",
   "src/pages/stats/SplitBar.tsx",
   "src/pages/stats/RatingCurve.tsx",
   "src/pages/stats/statsTokens.ts",
   "src/pages/news/News.tsx",
   "src/pages/news/NewsFilters.tsx",
   "src/pages/news/NewsRow.tsx",
   "src/pages/news/newsTypes.ts",
   "src/pages/contact/Contact.tsx",
   "src/pages/contact/ContactCard.tsx",
   "src/pages/contact/ContactForm.tsx",
   "src/pages/contact/SendConfirmation.tsx",
   "src/pages/contact/contactConstants.ts",
   "src/components/ui/Toast.tsx",
   // The CV viewer (round 20), the footer (rounds 21 and 22) and the small
   // pieces: Back to top, the progress bar, the jargon cards, the build
   // notes, the loading and error fallbacks.
   "src/components/ui/CvViewerModal/CvViewerModal.tsx",
   "src/components/ui/CvViewerModal/CvDocument.tsx",
   "src/components/layout/Footer/Footer.tsx",
   "src/components/layout/Footer/FooterSocial.tsx",
   "src/components/layout/Footer/CopyEmail.tsx",
   "src/components/layout/Footer/FooterStage.tsx",
   "src/components/ui/BackToTop.tsx",
   "src/components/ui/ScrollProgress.tsx",
   "src/components/ui/Gloss.tsx",
   "src/components/ui/Annotations/AnnotationsLayer.tsx",
   "src/components/ui/SectionLoader.tsx",
   "src/components/layout/DeferredSection.tsx",
   "src/components/common/ErrorBoundary.tsx",
];

describe("the Lantern layer (D-27)", () => {
   it("defines each chrome colour once, the same in CSS and in code", () => {
      const tokens = [
         ...css.matchAll(/--lh-([a-z0-9-]+):\s*(#[0-9a-f]{3,8})/gi),
      ];
      expect(tokens.length).toBe(Object.keys(LANTERN).length);
      for (const [, , value] of tokens)
         expect(tokenHex.has(hex(value))).toBe(true);
   });

   it("uses only its tokens: no other colour anywhere in the layer", () => {
      // Outside the token block, every hex is either a token or the mask's black.
      const start = css.indexOf(".lh-plate,");
      expect(start).toBeGreaterThan(0);
      const body = css.slice(start);
      for (const [h] of body.matchAll(/#[0-9a-f]{3,8}\b/gi)) {
         expect(
            tokenHex.has(hex(h)) || hex(h) === "000000",
            `${h} is not a Lantern token`,
         ).toBe(true);
      }
      for (const [, r, g, b] of body.matchAll(
         /rgb\(\s*(\d+)\s+(\d+)\s+(\d+)/g,
      )) {
         const v = [r, g, b]
            .map((n) => Number(n).toString(16).padStart(2, "0"))
            .join("");
         expect(
            tokenHex.has(v) || v === "000000",
            `rgb(${r} ${g} ${b}) is not a Lantern token`,
         ).toBe(true);
      }
   });

   it("never rounds a corner: plates are stepped on the pixel grid", () => {
      for (const [, value] of css.matchAll(/border-radius:\s*([^;]+);/g))
         expect(value.trim()).toBe("0");
      expect(css).toMatch(/--lh-step:\s*4px/);
      expect(css).toMatch(/clip-path:\s*polygon\(/);
   });

   it("keeps the restyled hero and nav off upstream's look", () => {
      for (const file of ON_LAYER) {
         const src = read(file);
         for (const banned of [
            "btn-primary",
            "btn-outline",
            "btn-pill",
            "accent-blue",
            "GREEN",
            "animate-glow-pulse",
            "GLASS_BORDER",
            "--ch-blue",
            "--ch-sky",
            "lh-brass",
         ]) {
            expect(src.includes(banned), `${file} uses ${banned}`).toBe(false);
         }
      }
   });

   /* Spec 5.1 and answer 8.1 (Gemini, 2026-11-30): the primary action is a
      solid cream plate with a 1.5 px prism edge, never a drifting field;
      the secondary action is the panel with a lavender edge. */
   it("draws the primary action as cream with a prism edge, no field", () => {
      expect(css).toMatch(
         /\.lh-prism \{[^}]*--face: var\(--lh-text\);[^}]*--edge: var\(--lh-prism-edge\);/,
      );
      expect(css).not.toMatch(/lh-prism-field|lh-prism-drift/);
      const hero = read("src/components/layout/Header/HeroContent.tsx");
      expect(hero.match(/lh-prism(?![-\w])/g)?.length).toBe(1);
      expect(read("src/components/layout/Navigation/NavBar.tsx")).not.toMatch(
         /lh-prism/,
      );
      expect(read("src/components/layout/Footer/CopyEmail.tsx")).toMatch(
         /lh-prism lh-btn footer-copy/,
      );
      for (const [path, src] of Object.entries(SOURCES))
         expect(src.includes("PrismField"), `${path} paints a field`).toBe(
            false,
         );
   });

   it("has one focus ring that follows the chamfer", () => {
      expect(css).toMatch(
         /:focus-visible \{\s*outline: none;\s*border-image: var\(--focus-ring, var\(--ring-xs\)\);/,
      );
      for (const size of ["xs", "sm", "md", "lg"])
         expect(css.includes(`--ring-${size}: url("data:image/svg`)).toBe(true);
      expect(css).not.toMatch(/outline: 2px/);
   });
});

/* Every var(--lh-*) names a token that exists (final review M1): an
   undefined one silently falls back to the inherited colour. */
// Vite lists the files; they're read from disk, since the test runner hands
// most CSS back empty (as colour-lint.test does).
const STYLE_FILES = import.meta.glob(
   ["/src/**/*.{css,ts,tsx}", "!/src/__tests__/**"],
   { query: "?url" },
);
const NODE_FS = "node:fs";
const { readFileSync } = (await import(/* @vite-ignore */ NODE_FS)) as {
   readFileSync: (path: string, encoding: "utf8") => string;
};
const ALL_STYLES: Record<string, string> = Object.fromEntries(
   Object.keys(STYLE_FILES).map((key) => {
      const file = key.replace(/^\//, "");
      return [file, readFileSync(file, "utf8")];
   }),
);

describe("Lantern custom properties", () => {
   it("uses no --lh-* property that nothing defines", () => {
      const defined = new Set<string>();
      const used = new Map<string, string>();
      for (const [path, src] of Object.entries(ALL_STYLES)) {
         for (const [, name] of src.matchAll(/(--lh-[a-z0-9-]+)\s*["']?\s*:/gi))
            defined.add(name);
         for (const [, name] of src.matchAll(
            /setProperty\(\s*["'](--lh-[a-z0-9-]+)/gi,
         ))
            defined.add(name);
         for (const [, name] of src.matchAll(/var\(\s*(--lh-[a-z0-9-]+)/gi))
            if (!used.has(name)) used.set(name, path);
      }
      expect(Object.keys(ALL_STYLES).length).toBeGreaterThan(100);
      const missing = [...used].filter(([name]) => !defined.has(name));
      expect(missing).toEqual([]);
   });
});
