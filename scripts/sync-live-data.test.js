import { appendFileSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { writeJson } from "./lib/write-json.js";

vi.mock("node:fs", async (original) => ({
   ...(await original()),
   readFileSync: vi.fn(),
   appendFileSync: vi.fn(),
}));
vi.mock("./lib/write-json.js", () => ({ writeJson: vi.fn() }));

const peakHighlight = { derived_from: "leetcode_peak", value: "2166" };
const otherHighlight = { value: "3" };
const repoApi = "https://api.github.com/repos/fixture/versionless";

const runSync = async ({
   leetcodeWorks = true,
   discussionsWork = true,
   repoStatus = 200,
   github = null,
   stored = {},
} = {}) => {
   vi.resetModules();
   writeJson.mockClear();
   appendFileSync.mockClear();
   const files = {
      "news.json": [],
      "projects.json": {},
      "achievements.json": {
         coding_platform_stats: { leetcode: { best_rating: "2166" } },
      },
      "personal.json": { highlights: [otherHighlight, peakHighlight] },
      ...stored,
   };
   readFileSync.mockImplementation((file) =>
      JSON.stringify(files[basename(file)]),
   );
   vi.stubGlobal("fetch", async (url, init) => {
      if (
         url === "https://api.github.com/graphql" &&
         String(init?.body).includes("contributionsCollection")
      ) {
         if (github) return Response.json({ data: { user: github } });
         throw new Error("GitHub unavailable");
      }
      if (url === repoApi || url.startsWith(`${repoApi}/`)) {
         return Response.json(
            {},
            { status: url === repoApi ? repoStatus : 404 },
         );
      }
      if (url === "https://api.github.com/graphql" && discussionsWork) {
         return Response.json({
            data: { search: { nodes: [], pageInfo: { hasNextPage: false } } },
         });
      }
      if (url === "https://leetcode.com/graphql" && leetcodeWorks) {
         return Response.json({
            data: {
               matchedUser: {
                  submitStatsGlobal: {
                     acSubmissionNum: [
                        { difficulty: "All", count: 100 },
                        { difficulty: "Easy", count: 30 },
                        { difficulty: "Medium", count: 50 },
                        { difficulty: "Hard", count: 20 },
                     ],
                  },
               },
               userContestRanking: {
                  attendedContestsCount: 1,
                  topPercentage: 2.5,
                  badge: { name: "Guardian" },
               },
               userContestRankingHistory: [
                  {
                     attended: true,
                     rating: 2166.7,
                     ranking: 100,
                     contest: { startTime: 1_780_000_000 },
                  },
               ],
            },
         });
      }
      throw new Error("upstream unavailable");
   });
   await import("./sync-live-data.js");
   return Object.fromEntries(
      writeJson.mock.calls.map(([file, data]) => [basename(file), data]),
   );
};

// One user answer: four days (a three-day run), 7 contributions, 2 PRs, and
// an owned repo's languages, one with GitHub's colour and one without.
const githubUser = {
   repositories: {
      pageInfo: { hasNextPage: false, endCursor: null },
      nodes: [
         {
            languages: {
               edges: [
                  {
                     size: 300,
                     node: { name: "TypeScript", color: "#3178c6" },
                  },
                  { size: 100, node: { name: "Python", color: null } },
               ],
            },
         },
      ],
   },
   contributionsCollection: {
      totalPullRequestContributions: 2,
      contributionCalendar: {
         totalContributions: 7,
         weeks: [
            {
               contributionDays: [
                  { contributionCount: 0 },
                  { contributionCount: 4 },
               ],
            },
            {
               contributionDays: [
                  { contributionCount: 1 },
                  { contributionCount: 2 },
               ],
            },
         ],
      },
   },
};

beforeEach(() => {
   vi.stubEnv("GITHUB_TOKEN", "fixture");
   vi.stubEnv("GITHUB_OUTPUT", "action-output");
   // A fixture account: LeetCode is refreshed only when one is configured.
   vi.stubEnv("LEETCODE_USER", "fixture-user");
   vi.spyOn(console, "log").mockImplementation(() => {});
   vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
   vi.unstubAllEnvs();
   vi.unstubAllGlobals();
   vi.restoreAllMocks();
});

it("writes a new rounded peak to both the stats and its public highlight", async () => {
   const written = await runSync();
   expect(
      written["achievements.json"].coding_platform_stats.leetcode.best_rating,
   ).toBe("2167");
   expect(written["personal.json"].highlights).toEqual([
      otherHighlight,
      { ...peakHighlight, value: "2167" },
   ]);
   expect(appendFileSync).toHaveBeenCalledWith(
      "action-output",
      "complete=true\n",
   );
   expect(await runSync({ stored: written })).toEqual({});
   expect(appendFileSync).toHaveBeenCalledWith(
      "action-output",
      "complete=true\n",
   );
});

it("marks changes from a partial refresh before they reach an existing PR", async () => {
   const written = await runSync({ discussionsWork: false });
   expect(written["personal.json"].highlights[1].value).toBe("2167");
   expect(appendFileSync).toHaveBeenCalledWith(
      "action-output",
      "complete=false\n",
   );
});

it("distinguishes an outage with no changes from a complete refresh", async () => {
   const written = await runSync({
      leetcodeWorks: false,
      discussionsWork: false,
   });
   expect(written).toEqual({});
   expect(appendFileSync).toHaveBeenCalledWith(
      "action-output",
      "complete=false\n",
   );
});

it.each([
   [200, true],
   [404, true],
])(
   "treats a repo returning %i with no release or manifest as a no-op",
   async (repoStatus, complete) => {
      const written = await runSync({
         repoStatus,
         stored: {
            "projects.json": {
               projects: [
                  {
                     github: "https://github.com/fixture/versionless",
                     status: "active",
                  },
               ],
            },
            "achievements.json": { coding_platform_stats: {} },
         },
      });
      expect(written).toEqual({});
      expect(appendFileSync).toHaveBeenCalledWith(
         "action-output",
         `complete=${complete}\n`,
      );
   },
);

it("leaves the LeetCode stats alone when no LeetCode account is configured", async () => {
   vi.stubEnv("LEETCODE_USER", "");
   const written = await runSync();
   // The fixture's LeetCode answer would raise the peak (as in the first
   // test); without an account nothing changes and the refresh is complete.
   expect(written).toEqual({});
   expect(appendFileSync).toHaveBeenCalledWith(
      "action-output",
      "complete=true\n",
   );
});

it("writes the GitHub numbers that moved, with GitHub's language colours", async () => {
   const stored = {
      "achievements.json": {
         coding_platform_stats: {
            github: { contributions: 1, pull_requests: 1, longest_streak: 1 },
         },
      },
   };
   const written = await runSync({ github: githubUser, stored });
   const gh = written["achievements.json"].coding_platform_stats.github;
   expect(gh).toMatchObject({
      contributions: 7,
      pull_requests: 2,
      longest_streak: 3,
   });
   // A language GitHub gives no colour carries none.
   expect(gh.languages).toEqual([
      { name: "TypeScript", percent: 75, color: "#3178c6" },
      { name: "Python", percent: 25 },
   ]);
   expect(gh.fetched).toMatch(/^\d{4}-\d{2}-\d{2}$/);
   // The same answer again changes nothing.
   expect(await runSync({ github: githubUser, stored: written })).toEqual({});
});

it("keeps the GitHub card as it is when GitHub fails", async () => {
   const stored = {
      "achievements.json": {
         coding_platform_stats: {
            github: { contributions: 1, pull_requests: 1, longest_streak: 1 },
         },
      },
   };
   expect(await runSync({ stored })).toEqual({});
   expect(appendFileSync).toHaveBeenCalledWith(
      "action-output",
      "complete=false\n",
   );
});

it("refreshes only the GitHub card with --only=github", async () => {
   const argv = process.argv;
   process.argv = [...argv, "--only=github"];
   try {
      const written = await runSync({
         github: githubUser,
         stored: {
            "achievements.json": {
               coding_platform_stats: {
                  leetcode: { best_rating: "2166" },
                  github: { contributions: 1 },
               },
            },
         },
      });
      const stats = written["achievements.json"].coding_platform_stats;
      // LeetCode would raise the peak in a full run (the first test).
      expect(stats.leetcode.best_rating).toBe("2166");
      expect(stats.github.contributions).toBe(7);
   } finally {
      process.argv = argv;
   }
});

it("discovers newly merged external PRs and skips self-owned repos", async () => {
   vi.stubEnv("LEETCODE_USER", "");
   vi.resetModules();
   writeJson.mockClear();
   appendFileSync.mockClear();
   const files = {
      "news.json": [],
      "projects.json": { open_source_contributions: [] },
      "achievements.json": { coding_platform_stats: {} },
      "personal.json": {},
   };
   readFileSync.mockImplementation((file) =>
      JSON.stringify(files[basename(file)]),
   );
   vi.stubGlobal("fetch", async (url, init) => {
      const body = String(init?.body ?? "");
      if (
         url === "https://api.github.com/graphql" &&
         body.includes("PullRequest")
      ) {
         return Response.json({
            data: {
               search: {
                  pageInfo: { hasNextPage: false, endCursor: null },
                  nodes: [
                     {
                        number: 42,
                        title: "fix: auto-discovered upstream fix",
                        url: "https://github.com/upstream/lib/pull/42",
                        mergedAt: "2026-12-01T12:00:00Z",
                        repository: {
                           nameWithOwner: "upstream/lib",
                           stargazerCount: 15000,
                           isPrivate: false,
                        },
                     },
                     {
                        number: 7,
                        title: "chore: own repo PR should be ignored",
                        url: "https://github.com/trism-prism/own/pull/7",
                        mergedAt: "2026-12-01T12:00:00Z",
                        repository: {
                           nameWithOwner: "trism-prism/own",
                           stargazerCount: 99,
                           isPrivate: false,
                        },
                     },
                  ],
               },
            },
         });
      }
      if (url === "https://api.github.com/graphql") {
         return Response.json({
            data: { search: { nodes: [], pageInfo: { hasNextPage: false } } },
         });
      }
      if (url === "https://api.github.com/repos/upstream/lib/pulls/42") {
         return Response.json({
            state: "closed",
            merged_at: "2026-12-01T12:00:00Z",
            title: "fix: auto-discovered upstream fix",
            base: { repo: { stargazers_count: 15000 } },
         });
      }
      throw new Error(`unexpected fetch ${url}`);
   });
   await import("./sync-live-data.js");
   const written = Object.fromEntries(
      writeJson.mock.calls.map(([file, data]) => [basename(file), data]),
   );
   expect(written["projects.json"].open_source_contributions).toEqual([
      {
         repo: "upstream/lib",
         stars: 15000,
         title: "fix: auto-discovered upstream fix",
         url: "https://github.com/upstream/lib/pull/42",
         status: "merged",
         merged_at: "2026-12-01",
      },
   ]);
});

/* Discovery against one search answer (final review M9): a fixture PR per
   case, each repo's REST answer mirroring the search. */
const discover = async (nodes, projects = {}) => {
   vi.stubEnv("LEETCODE_USER", "");
   vi.resetModules();
   writeJson.mockClear();
   const files = {
      "news.json": [],
      "projects.json": { open_source_contributions: [], ...projects },
      "achievements.json": { coding_platform_stats: {} },
      "personal.json": {},
   };
   readFileSync.mockImplementation((file) =>
      JSON.stringify(files[basename(file)]),
   );
   vi.stubGlobal("fetch", async (url, init) => {
      const body = String(init?.body ?? "");
      if (url === "https://api.github.com/graphql") {
         return Response.json({
            data: {
               search: {
                  pageInfo: { hasNextPage: false, endCursor: null },
                  nodes: body.includes("PullRequest") ? nodes : [],
               },
            },
         });
      }
      const node = nodes.find(
         (n) =>
            url ===
            `https://api.github.com/repos/${n.repository.nameWithOwner}/pulls/${n.number}`,
      );
      if (node) {
         return Response.json({
            state: "closed",
            merged_at: node.mergedAt,
            title: node.title,
            base: {
               repo: { stargazers_count: node.repository.stargazerCount },
            },
         });
      }
      throw new Error(`unexpected fetch ${url}`);
   });
   await import("./sync-live-data.js");
   const written = Object.fromEntries(
      writeJson.mock.calls.map(([file, data]) => [basename(file), data]),
   );
   return written["projects.json"]?.open_source_contributions ?? null;
};

const pr = (repo, number, stars, title = "fix: a real fix") => ({
   number,
   title,
   url: `https://github.com/${repo}/pull/${number}`,
   mergedAt: "2026-12-01T12:00:00Z",
   repository: { nameWithOwner: repo, stargazerCount: stars, isPrivate: false },
});

it("never re-adds a PR listed in ignored_prs", async () => {
   const ignored = pr("upstream/lib", 9, 5000);
   const listed = await discover([ignored], { ignored_prs: [ignored.url] });
   // Nothing changed, so nothing was written.
   expect(listed).toBeNull();
});

it("skips PRs to repos under the star floor", async () => {
   const listed = await discover([
      pr("small/toy", 1, 24),
      pr("enough/lib", 2, 25),
   ]);
   expect(listed.map((entry) => entry.repo)).toEqual(["enough/lib"]);
});

it("names a PR whose title is only brackets by its number", async () => {
   const listed = await discover([pr("upstream/lib", 77, 500, "[] ()")]);
   expect(listed[0].title).toBe("upstream/lib#77");
});
