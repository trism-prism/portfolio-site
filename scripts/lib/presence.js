// Which content sections have something to show (PLAN-growth §3.3: 0 hides a
// section). One rule per section id in src/constants/sections.ts; a section
// whose sections.json entry says `"hidden": true` stays hidden even with
// content (Tristan's "hidden for now"). The page, the nav, the search, the
// section numbers and the machine views all follow presentSectionIds, at
// build time through virtual:section-presence (sectionPresencePlugin.js).

const count = (value) => (Array.isArray(value) ? value.length : 0);

// Keys of skills.json that are not skill categories.
const SKILL_META = new Set(["categories", "hero_stack"]);

/** @type {Record<string, (data: Record<string, any>) => boolean>} */
export const SECTION_CONTENT = {
   about: () => true,
   experience: ({ experience }) =>
      count(experience?.professional_experience) +
         count(experience?.positions_of_responsibility) >
      0,
   education: ({ education }) => count(education) > 0,
   skills: ({ skills }) =>
      Object.entries(skills ?? {}).some(
         ([key, value]) => !SKILL_META.has(key) && count(value) > 0,
      ),
   projects: ({ projects }) =>
      count(projects?.projects) +
         count(projects?.open_source_contributions) +
         count(projects?.community_discussions) >
      0,
   achievements: ({ achievements }) =>
      count(achievements?.certifications) +
         count(achievements?.learning_badges) +
         count(achievements?.achievements) >
      0,
   services: ({ services }) => count(services) > 0,
   stats: ({ achievements }) =>
      Object.keys(achievements?.coding_platform_stats ?? {}).length > 0,
   news: ({ news }) => count(news) > 0,
   contact: () => true,
};

/** "How it's built" shows its button only when there are notes to pin. */
export const hasBuildNotes = (annotations) =>
   Object.keys(annotations ?? {}).length > 0;

/** The section ids, in page order, that show: content and not hidden. */
export const presentSectionIds = (ids, data) =>
   ids.filter(
      (id) =>
         data.sections?.[id]?.hidden !== true &&
         (SECTION_CONTENT[id]?.(data) ?? true),
   );
