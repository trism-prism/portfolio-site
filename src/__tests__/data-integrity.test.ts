import { describe, expect, it } from "vitest";
import { getCertifications, getLearningBadges } from "@data/achievements";
import { getContactOptions, getEmailConfig } from "@data/contact";
import {
   getAllProjects,
   getCommunityDiscussions,
   getOpenSourceContributions,
} from "@data/projects";
import { getProjectCover } from "@pages/projects/covers/coverRegistry";
import { getHeroStack, getSkills } from "@data/skills";
import { getSkillIcon } from "@utils/skillIcons";
import { FOCUS_PROJECTS } from "@pages/services/servicesConstants";
import { getServices } from "@data/services";
import projectsData from "../../data/projects.json";
import achievementsData from "../../data/achievements.json";
import educationData from "../../data/education.json";
import experienceData from "../../data/experience.json";
import newsData from "../../data/news.json";
import sectionsData from "../../data/sections.json";
import servicesData from "../../data/services.json";
import skillsData from "../../data/skills.json";
import type { CommunityDiscussion } from "@/types";
import { countFixture } from "../../scripts/lib/count-fixtures.js";

const allProjects = getAllProjects();

type Badge = ReturnType<typeof getCertifications>[number];

const FIXTURE_DATA = {
   achievements: achievementsData,
   education: educationData,
   experience: experienceData,
   news: newsData,
   projects: projectsData,
   sections: sectionsData,
   services: servicesData,
   skills: skillsData,
};

const SAMPLE_DISCUSSIONS: CommunityDiscussion[] = [
   {
      repo: "[owner/repo]",
      title: "[Discussion 1]",
      url: "https://example.com/discussions/1",
      status: "accepted",
   },
   {
      repo: "[owner/repo]",
      title: "[Discussion 2]",
      url: "https://example.com/discussions/2",
      status: "helpful",
   },
];

const checkDiscussions = (discussions: CommunityDiscussion[]) => {
   expect(new Set(discussions.map((item) => item.url)).size).toBe(
      discussions.length,
   );
   for (const discussion of discussions) {
      expect(["accepted", "helpful"]).toContain(discussion.status);
   }
};

const checkBadges = (badges: Badge[]) => {
   expect(new Set(badges.map((badge) => badge.badgeId)).size).toBe(
      badges.length,
   );
   for (const badge of badges) {
      expect(badge.imageUrl).toMatch(/^\/[\w./-]+\.(svg|png|webp)$/);
      expect(badge.badgeUrl).toMatch(/^https:\/\//);
   }
};

// Every project array in projects.json carries `github`; contributions and
// discussions do not. Counting structurally keeps this a rule about coverage
// (no project array is left out of the checks below), not a snapshot of
// today's content that every routine update would have to bump.
const jsonProjectCount = Object.values(projectsData)
   .filter(Array.isArray)
   .flat()
   .filter((entry) => "slug" in entry).length;

describe("portfolio data invariants", () => {
   it("keeps project slugs unique and every project mapped to a cover", () => {
      expect(allProjects.length).toBeGreaterThan(0);
      expect(allProjects).toHaveLength(jsonProjectCount);
      expect(new Set(allProjects.map((project) => project.slug)).size).toBe(
         allProjects.length,
      );
      for (const project of allProjects) {
         expect(getProjectCover(project.slug)).toBeDefined();
      }
   });

   // A Focus Area names its projects by slug in code (servicesConstants), so
   // a renamed or removed project would drop its chip without a word.
   it("names only real projects under each Focus Area", () => {
      const slugs = new Set(allProjects.map((project) => project.slug));
      for (const service of getServices()) {
         const picks = FOCUS_PROJECTS[service.key];
         expect(picks.length).toBeGreaterThan(0);
         for (const slug of picks) expect(slugs).toContain(slug);
      }
   });

   // A name skillIcons doesn't know renders bare on Skills and drops out of the
   // hero's field, so every skill and hero_stack pick must resolve (round 33).
   it("gives every skill and hero pick a glyph", () => {
      const lists = Object.values(getSkills()).filter(Array.isArray);
      const names = [...lists.flat(), ...getHeroStack()] as string[];
      const missing = names.filter((name) => !getSkillIcon(name));
      expect(missing).toEqual([]);
   });

   it("uses valid project and contact URLs", () => {
      for (const project of allProjects) {
         if (project.source === "private")
            expect(project.github).toBeUndefined();
         else expect(() => new URL(project.github ?? "")).not.toThrow();
         if (project.live && project.live !== "#") {
            expect(() => new URL(project.live)).not.toThrow();
         }
      }
      for (const option of getContactOptions()) {
         expect(() => new URL(option.link)).not.toThrow();
      }
   });

   it("keeps contribution statuses, merge dates, and stars coherent", () => {
      const starsByRepo = new Map<string, number>();
      for (const contribution of getOpenSourceContributions()) {
         expect(["merged", "open", "closed"]).toContain(contribution.status);
         expect(contribution.stars).toBeGreaterThanOrEqual(0);
         if (starsByRepo.has(contribution.repo)) {
            expect(contribution.stars).toBe(starsByRepo.get(contribution.repo));
         } else {
            starsByRepo.set(contribution.repo, contribution.stars);
         }
         if (
            contribution.status === "merged" &&
            contribution.url.includes("/pull/")
         ) {
            expect(contribution.merged_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
         }
      }
   });

   // Today's data has no discussions or credentials, so the same checks run
   // on the count fixtures' samples too, and must fail on a bad list.
   it("keeps discussion and credential identifiers unique", () => {
      checkDiscussions(getCommunityDiscussions());
      checkBadges([...getCertifications(), ...getLearningBadges()]);

      checkDiscussions(SAMPLE_DISCUSSIONS);
      const sample = countFixture(FIXTURE_DATA, 3).achievements;
      const sampleBadges = [
         ...sample.certifications,
         ...sample.learning_badges,
      ] as Badge[];
      expect(sampleBadges.length).toBeGreaterThan(1);
      checkBadges(sampleBadges);

      expect(() =>
         checkDiscussions([SAMPLE_DISCUSSIONS[0], SAMPLE_DISCUSSIONS[0]]),
      ).toThrow();
      expect(() => checkBadges([sampleBadges[0], sampleBadges[0]])).toThrow();
      expect(() =>
         checkBadges([{ ...sampleBadges[0], badgeUrl: "http://x.test" }]),
      ).toThrow();
   });

   it("ships a compilable contact validation pattern", () => {
      const config = getEmailConfig();
      expect(() => new RegExp(config.validation_pattern)).not.toThrow();
   });
});
