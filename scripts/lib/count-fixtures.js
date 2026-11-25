// Count fixtures (PLAN-growth §3.3, §4.4): the site's content cut down to `n`
// items of every kind, to check that every section looks intended at 0, 1, 2
// and 3 items and hides at 0. counts.test.tsx renders them in memory;
// tools/review/fixtures/make.mjs writes them to a folder for CONTENT_DIR, so
// the dev server and the review captures can show them.

const take = (list, n) => (Array.isArray(list) ? list.slice(0, n) : list);

/** A copy of `data` (every content file by name) with `n` items of each kind. */
export const countFixture = (data, n) => {
   const copy = structuredClone(data);
   const { projects, experience, achievements, skills } = copy;

   projects.projects = take(projects.projects, n);
   projects.open_source_contributions = take(
      projects.open_source_contributions,
      n,
   );
   projects.community_discussions = take(projects.community_discussions, n);
   const kept = new Set(projects.projects.map((project) => project.slug));
   if (!kept.has(projects.spotlight)) projects.spotlight = null;
   projects.demos = Object.fromEntries(
      Object.entries(projects.demos ?? {}).filter(([slug]) => kept.has(slug)),
   );

   experience.professional_experience = take(
      experience.professional_experience,
      n,
   );
   experience.positions_of_responsibility = take(
      experience.positions_of_responsibility,
      n,
   );
   copy.education = take(copy.education, n);
   copy.news = take(copy.news, n);
   copy.services = take(copy.services, n);

   achievements.certifications = take(achievements.certifications, n);
   achievements.learning_badges = take(achievements.learning_badges, n);
   achievements.achievements = take(achievements.achievements, n);
   if (n === 0) achievements.coding_platform_stats = {};

   for (const [key, value] of Object.entries(skills)) {
      if (key !== "categories" && Array.isArray(value))
         skills[key] = take(value, n);
   }

   // A fixture shows every section at its count, so the cut's `"hidden": true`
   // (round 24) doesn't carry over; the hidden rule has its own test.
   for (const section of Object.values(copy.sections ?? {})) {
      if (section && typeof section === "object") delete section.hidden;
   }
   return copy;
};
