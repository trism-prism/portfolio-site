// Count fixtures (PLAN-growth §3.3, §4.4): the site's content cut down to `n`
// items of every kind, to check that every section looks intended at 0, 1, 2
// and 3 items and hides at 0. counts.test.tsx renders them in memory;
// tools/review/fixtures/make.mjs writes them to a folder for CONTENT_DIR, so
// the dev server and the review captures can show them.

const take = (list, n) => (Array.isArray(list) ? list.slice(0, n) : list);

/* News and Achievements are empty at launch, and their sections still have to
   be checked with items, so these stand in. Fixtures only: nothing ships. */
const SAMPLES = {
   news: [
      {
         date: "2026-11-13",
         type: "community",
         text: "[News line 1 417: One sentence of detail goes here. Another sentence of detail goes here.]",
         link: "https://example.com/news/1",
         impact: "minor",
      },
      {
         date: "2026-11-10",
         type: "community",
         text: "[News line 2 418: One sentence of detail goes here. Another sentence of detail goes here.]",
         link: "https://example.com/news/2",
         impact: "minor",
      },
      {
         date: "2026-11-07",
         type: "community",
         text: "[News line 3 419: a short line]",
         link: "https://example.com/news/3",
         impact: "minor",
      },
   ],
   certifications: [
      {
         id: 1,
         name: "[Certification name 1]",
         type: "[Type]",
         issuer: "[Issuer]",
         issueDate: "2026-09-20",
         badgeId: "placeholder-badge-1",
         badgeUrl: "https://example.com/badges/placeholder-badge-1",
         level: "Intermediate",
         expiryDate: "2029-09-19",
         imageUrl: "/badge-placeholder.svg",
      },
      {
         id: 2,
         name: "[Certification name 2]",
         type: "[Type]",
         issuer: "[Issuer]",
         issueDate: "2026-08-10",
         badgeId: "placeholder-badge-2",
         badgeUrl: "https://example.com/badges/placeholder-badge-2",
         level: "Foundational",
         expiryDate: "2029-08-09",
         imageUrl: "/badge-placeholder.svg",
      },
      {
         id: 3,
         name: "[Certification name 3]",
         type: "[Type]",
         issuer: "[Issuer]",
         issueDate: "2026-06-30",
         badgeId: "placeholder-badge-3",
         badgeUrl: "https://example.com/badges/placeholder-badge-3",
         level: "Intermediate",
         expiryDate: "2029-06-29",
         imageUrl: "/badge-placeholder.svg",
      },
   ],
   learning_badges: [
      {
         id: 1,
         name: "[Badge name 7]",
         type: "[Type]",
         issuer: "[Issuer]",
         issueDate: "2026-01-17",
         badgeId: "placeholder-badge-7",
         badgeUrl: "https://example.com/badges/placeholder-badge-7",
         expiryDate: "2026-07-16",
         imageUrl: "/badge-placeholder.svg",
      },
      {
         id: 2,
         name: "[Badge name 8]",
         type: "[Type]",
         issuer: "[Issuer]",
         issueDate: "2025-12-07",
         badgeId: "placeholder-badge-8",
         badgeUrl: "https://example.com/badges/placeholder-badge-8",
         level: "Foundational",
         imageUrl: "/badge-placeholder.svg",
      },
      {
         id: 3,
         name: "[Badge name 9]",
         type: "[Type]",
         issuer: "[Issuer]",
         issueDate: "2025-10-27",
         badgeId: "placeholder-badge-9",
         badgeUrl: "https://example.com/badges/placeholder-badge-9",
         imageUrl: "/badge-placeholder.svg",
      },
   ],
   achievements: [
      {
         id: 1,
         title: "1st Place - [Event name 1]",
         organizer: "[Organizer]",
         date: "June 2026",
         type: "Competition",
      },
      {
         id: 2,
         title: "1st Place - [Event name 2]",
         organizer: "[Organizer]",
         date: "March 2026",
         type: "Competition",
      },
      {
         id: 3,
         title: "2nd Place - [Event name 3]",
         organizer: "[Organizer]",
         date: "December 2025",
         type: "Competition",
      },
   ],
};
const orSample = (list, name) => (list?.length === 0 ? SAMPLES[name] : list);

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
   copy.news = take(orSample(copy.news, "news"), n);
   copy.services = take(copy.services, n);

   achievements.certifications = take(
      orSample(achievements.certifications, "certifications"),
      n,
   );
   achievements.learning_badges = take(
      orSample(achievements.learning_badges, "learning_badges"),
      n,
   );
   achievements.achievements = take(
      orSample(achievements.achievements, "achievements"),
      n,
   );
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
