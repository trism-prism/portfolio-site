import type { ComponentType } from "react";

// ===== Achievements =====
export interface Certification {
   id: number;
   name: string;
   type: string;
   issuer: string;
   issueDate: string;
   badgeId: string;
   badgeUrl: string;
   level?: string;
   expiryDate?: string;
   imageUrl: string;
}

export interface LearningBadge {
   id: number;
   name: string;
   type: string;
   issuer: string;
   issueDate: string;
   badgeId: string;
   badgeUrl: string;
   imageUrl: string;
   level?: string;
   expiryDate?: string;
}

export interface Achievement {
   id: number;
   title: string;
   organizer: string;
   date: string;
   type: string;
}

export interface CodingPlatformStat {
   username: string;
   url: string;
   problems_solved?: string;
   hard_solved?: string;
   contests?: string;
   best_rating?: string;
   best_contest_rank?: string;
   badge?: string;
   top_percentage?: string;
   problem_solving?: string;
   cpp?: string;
   /** LeetCode: exact accepted counts per difficulty. */
   solved_by_difficulty?: { easy: number; medium: number; hard: number };
   /** LeetCode: [contest date YYYY-MM-DD, rating after it], oldest first, attended contests only. */
   rating_history?: [string, number][];
   /** GitHub, over the last year of the contribution calendar. */
   contributions?: number;
   pull_requests?: number;
   longest_streak?: number;
   /** GitHub: share of code size across owned public non-fork repos, largest
    *  first; `color` is GitHub's own for the language (linguist). */
   languages?: { name: string; percent: number; color?: string }[];
   /** GitHub: day the numbers above were last refreshed (YYYY-MM-DD). */
   fetched?: string;
}

export type CodingPlatformStats = Record<string, CodingPlatformStat>;

// ===== Contact =====
export interface ContactOption {
   id: number;
   icon: string;
   title: string;
   value: string;
   link: string;
   message: string;
}

export interface EmailConfig {
   /** EmailJS IDs: public browser configuration, empty until set up. */
   public_key: string;
   service_id: string;
   template_id: string;
   validation_pattern: string;
}

// ===== Education =====
export interface Education {
   id: number;
   date: string;
   title: string;
   institution: string;
   department?: string;
   board?: string;
   field?: string;
   location: string;
   cgpa: string;
   achievements?: string[];
   skills: string[];
}

/** Scannable engineering brief shown at the top of a project or engagement. */
export interface CaseStudy {
   problem: string;
   built: string;
   decisions: string[];
   outcome: string;
}

// ===== Experience =====
/** Animated scene keys, one per entry in pages/experience/scenes/sceneRegistry.ts. */
export type EngagementSceneKey = "agent-gateway" | "qa-run";

export interface ExperienceProject {
   name: string;
   date?: string;
   description: Record<string, string>;
   skills: string[];
   /** Public artifact of this work, when one exists (e.g. a published sample repo). */
   link?: string;
   /** Short label for the link, defaults to "Source" when omitted. */
   linkLabel?: string;
   case_study?: CaseStudy;
   /** Animated scene of what was built, as a banner on its details card. A
    *  role's only engagement shows the role's scene when it names none. */
   scene?: EngagementSceneKey;
}

export interface InternalContribution {
   title: string;
   type: "talk" | "publication" | "program";
   year?: string;
   /** How many talks or publications one generic line stands for
    *  (default 1). */
   count?: number;
}

export interface ProfessionalExperience {
   id: number;
   date: string;
   title: string;
   position: string;
   company: string;
   location: string;
   summary: string;
   projects?: ExperienceProject[];
   /** Animated scene of the role as a whole, on its collapsed timeline card. */
   scene?: EngagementSceneKey;
   internal_contributions?: InternalContribution[];
   internal_achievements?: InternalContribution[];
}

export interface PositionOfResponsibility {
   id: number;
   date: string;
   title: string;
   position: string;
   company: string;
   location: string;
   summary: string;
   description: Record<string, string>;
   skills: string[];
}

// ===== Personal =====
export interface SocialProfile {
   id: number;
   name: string;
   link: string;
   icon: string;
}

/** A headline result for the Stats band. `derived_from` names a count kept
 *  elsewhere in data/ that validate-data.js checks `value` against. */
export interface Highlight {
   value: string;
   label: string;
   note?: string;
   derived_from?: "leetcode_peak";
}

export interface ImpactStats {
   clients_served: string;
   clients_note: string;
   years_in_role: string;
}

/** Stats band groups, each headed by a dashed rule. */
type StatsGroupKey =
   "highlights" | "impact" | "delivery" | "open_source" | "competitive";

/** Derived Stats band tiles; their values are computed from data/. */
export type StatsTileKey =
   | "clients_served"
   | "years_in_role"
   | "speaker_certs"
   | "talks"
   | "projects"
   | "certifications"
   | "badges"
   | "podium"
   | "merged_prs"
   | "repos"
   | "answers"
   | "leetcode_rating"
   | "problems_solved"
   | "contests"
   | "hard_solved";

/** Copy for one derived tile. `{name}` placeholders in a note are filled
 *  from the derived counts (validate-data.js lists the allowed names). */
interface StatTileCopy {
   label: string;
   note?: string;
}

/** The merged-PRs tile swaps its note when some merges are credited commits. */
interface MergedPrsTileCopy extends StatTileCopy {
   note_one?: string;
   note_coauthored_one: string;
   note_coauthored_many: string;
}

/** A platform card's name, which the machine view reuses. */
interface PlatformCopy {
   label: string;
}

/** A compact platform card: its one figure's caption (`{cpp}` on HackerRank). */
interface CompactPlatformCopy extends PlatformCopy {
   caption: string;
}

/** Contribution heatmap copy. `{count}` is a formatted number; the summary
 *  joins the label, the streak label and a filled `days_*` line. */
interface CalendarCopy {
   label: string;
   current: string;
   active_weeks: string;
   less: string;
   more: string;
   loading: string;
   summary: string;
   days_one: string;
   days_many: string;
   tip: string;
   contributions_none: string;
   contributions_one: string;
   contributions_many: string;
   /** The phone view's tiles (round 18, B). */
   active_days: string;
   best_day: string;
   best_day_on: string;
   busiest_month: string;
}

/** GitHub card copy; `{days}` and `{date}` are filled from the weekly sync. */
interface GitHubCardCopy extends PlatformCopy {
   contributions: string;
   pull_requests: string;
   longest_streak: string;
   streak_value: string;
   updated: string;
   languages: string;
   /** Profile link's accessible name; `{username}` is the GitHub handle. */
   profile_label: string;
   calendar: CalendarCopy;
}

/** LeetCode card copy; the rating curve's lines take `{rating}`, `{count}`
 *  and, in the screen-reader summary, the first and last points. */
interface LeetCodeCardCopy extends PlatformCopy {
   profile_label: string;
   /** The meta line's percentile, `{top}` from coding_platform_stats. */
   top: string;
   best_rating: string;
   problems_solved: string;
   contests: string;
   rating_peak: string;
   rating_contests: string;
   rating_summary: string;
   difficulty: string;
   easy: string;
   medium: string;
   hard: string;
}

/** personal.json `stats.platforms`: the coding platform cards' copy. */
interface PlatformsCopy {
   link_label: string;
   github: GitHubCardCopy;
   leetcode: LeetCodeCardCopy;
   geeksforgeeks: CompactPlatformCopy;
   hackerrank: CompactPlatformCopy;
}

/** personal.json `stats`: the Stats band's headings and tile copy, plus the
 *  platform cards below it. */
export interface StatsCopy {
   headings: Record<StatsGroupKey, string>;
   tiles: Record<StatsTileKey, StatTileCopy> & {
      merged_prs: MergedPrsTileCopy;
   };
   platforms: PlatformsCopy;
}

// ===== Projects =====
/** Hand-set: shipping or in production, early or partial, or finished. */
type ProjectStatus = "active" | "beta" | "complete";

/** A project's category: its group on the page and its cover's signal colour. */
export type ProjectCategory = "Featured" | "Community" | "Collab" | "Others";

/** Whether the project's repo is public; a private project links no repo. */
type ProjectSource = "public" | "private";

export interface Project {
   /** Stable id: covers, demos, the ?project= link and the search key on it. */
   slug: string;
   category: ProjectCategory;
   source: ProjectSource;
   title: string;
   description: string;
   date: string;
   status: ProjectStatus;
   /** Latest release or manifest version, kept current by sync-live-data. */
   version?: string;
   tools_tech: string[];
   features: string[];
   /** The public repo; absent on a private project (source "private"). */
   github?: string;
   live: string;
   /** A URL that wakes a live demo on a free host that sleeps when idle
    *  (its health check): opening the details window requests it once, and
    *  the Live link says the demo may take a moment to wake. */
   live_wake?: string;
   team?: string;
   contributors?: string[];
   case_study?: CaseStudy;
   /** Where each number in the copy comes from (a command, a CV line); not
    *  shown on the site. validate-data.js fails a number without one. */
   evidence?: Record<string, string>;
}

export interface OpenSourceContribution {
   repo: string;
   /** Upstream repo star count at last sync: the "Projects contributed to"
    *  tile counts the 10k+ repos from it ({big}). */
   stars: number;
   title: string;
   url: string;
   status: "merged" | "open" | "closed";
   /** ISO date the PR merged: dates its News item (sync-live-data) and its
    *  llms.txt line. Absent on commit credits. */
   merged_at?: string;
   note?: string;
}

export interface CommunityDiscussion {
   repo: string;
   title: string;
   url: string;
   status: "accepted" | "helpful";
}

/** Copy of each case-study demo in pages/projects/demos, under `demos` in
 *  data/projects.json, keyed by the project slugs in demoRegistry.ts. None
 *  since upstream's three went with its projects; a new demo types its copy. */
type ProjectDemosCopy = Record<string, never>;

export type NewsType =
   "launch" | "oss" | "community" | "cert" | "award" | "work" | "education";

/** One dated line in data/news.json, newest first. */
export interface NewsItem {
   /** YYYY-MM-DD when the exact day is known, otherwise YYYY-MM. */
   date: string;
   type: NewsType;
   text: string;
   link?: string;
   /** "major" items are highlighted and lead the collapsed view; "minor" ones are toned down. Default normal. */
   impact?: "major" | "minor";
}

/** Editable project content and showcase settings in data/projects.json. */
export interface ProjectsFile {
   /** Slug of the Featured project to spotlight above the grid; it wins over
    *  the newest Featured project, which is the spotlight when this is null
    *  or absent (getSpotlightSlug). */
   spotlight?: string | null;
   /** Every project, each with its category; "All" lists them in this order
    *  where dates tie. */
   projects: Project[];
   open_source_contributions?: OpenSourceContribution[];
   /** Pull request URLs the weekly sync must not add back after removal. */
   ignored_prs?: string[];
   community_discussions?: CommunityDiscussion[];
   demos: ProjectDemosCopy;
}

// ===== Skills =====
/** The CV's five Technical Skills groups, in the CV's order (round 33). */
export interface SkillsData {
   languages: string[];
   databases: string[];
   frameworks: string[];
   libraries: string[];
   developer_tools: string[];
}

export type SkillCategoryKey = keyof SkillsData;

/** Display copy for one skills.json category. */
interface SkillCategoryCopy {
   label: string;
}

/** data/skills.json: the category map plus the hero field's ranked picks. */
export interface SkillsFile extends SkillsData {
   /**
    * Ranked names for the floating field behind the hero: 10 to 14 entries,
    * each also listed in a primary category (validate-data.js enforces both).
    * Not a category, so it stays off SkillsData and out of the Skills section.
    */
   hero_stack?: string[];
   /** Display label per category, shared by the Skills section and the
    *  machine view. Not a category itself, so it stays off SkillsData. */
   categories: Record<SkillCategoryKey, SkillCategoryCopy>;
}

// ===== Services =====
/** Stable service id: picks the card's icon and canvas, so the title stays
 *  free to change. validate-data.js checks it against ServiceAnimation. */
export type ServiceKey = "agent-tooling" | "full-stack" | "data-analysis";

export interface Service {
   id: number;
   key: ServiceKey;
   title: string;
   list: string[];
}

// ===== Sections =====
/** data/sections.json entry: the heading copy of one page section. */
interface SectionCopy {
   /** The section's label in the nav, the footer and the command palette. */
   nav: string;
   /** May mark ONE word as *accent* (AccentText; plain ink on the layer). */
   title: string;
   /** Every section that shows has one (validate-data.js). */
   subtitle?: string;
   /** One line under the section's entry in the desktop "More" menu. */
   blurb?: string;
}

/** Projects toolbar and empty state. `{shown}`, `{total}` and `{count}` are
 *  counts; `{filter}` is a chip label. */
interface ProjectSearchCopy {
   placeholder: string;
   label: string;
   clear: string;
   summary: string;
   empty_title: string;
   empty_body: string;
   /** The skill picked in search ("Projects using {skill}"), and its clear. */
   tech: string;
   tech_clear: string;
}

/** Project modal labels. `demos` titles each case-study demo, keyed by the
 *  project slugs in pages/projects/demos/demoRegistry.ts. */
interface ProjectModalCopy {
   close: string;
   glance: string;
   tech: string;
   features: string;
   contributors: string;
   copy_link: string;
   link_copied: string;
   copy_failed: string;
   demos: Record<string, string>;
}

/** One news type's chip label (shown with its count) and the row icon's
 *  screen-reader label. */
interface NewsTypeCopy {
   chip: string;
   label: string;
}

/** Per-section extras beyond the heading: subsection titles, link labels.
 *  Templates take the `{name}` placeholders validate-data.js lists. */
export interface SectionCopyMap extends Record<string, SectionCopy> {
   about: SectionCopy & {
      facts: {
         based_in: string;
         role: string;
         role_value: string;
         education: string;
         education_value: string;
         languages: string;
      };
   };
   experience: SectionCopy & {
      subsections: { positions: string };
      links: {
         source: string;
         source_label: string;
         details: string;
         details_label: string;
      };
      card: {
         responsibilities: string;
         skills: string;
         present: string;
         active_role: string;
      };
      modal: {
         close: string;
         contributions: string;
         achievements: string;
         skills: string;
         full_details: string;
      };
   };
   education: SectionCopy & {
      card: { cgpa: string; coursework: string };
      extras: { achievements_one: string; achievements_many: string };
   };
   projects: SectionCopy & {
      subsections: { open_source: string };
      links: {
         details: string;
         source: string;
         live: string;
         live_waking: string;
         view_source: string;
         details_label: string;
         source_label: string;
         live_label: string;
      };
      search: ProjectSearchCopy;
      filters: Record<ProjectCategory, string>;
      card: { spotlight: string };
      /** Open source banner group labels, by PR or discussion status. */
      open_source: Record<
         OpenSourceContribution["status"] | CommunityDiscussion["status"],
         string
      >;
      contribution_status: Record<OpenSourceContribution["status"], string>;
      discussion_status: Record<CommunityDiscussion["status"], string>;
      modal: ProjectModalCopy;
   };
   achievements: SectionCopy & {
      subsections: {
         certifications: string;
         badges: string;
         competitions: string;
      };
      badges: { show_all: string; show_less: string };
      certifications: {
         active_count: string;
         credential: string;
         level: string;
         expired: string;
         expires: string;
      };
      competitions: {
         podium: string;
         other: string;
         rank: string;
         place: string;
      };
   };
   services: SectionCopy & {
      cta: string;
      cta_label: string;
      projects_label: string;
      projects_group: string;
   };
   stats: SectionCopy & { subsections: { platforms: string } };
   news: SectionCopy & {
      filters: {
         all: string;
         group_label: string;
         show_all: string;
         show_less: string;
      };
      types: Record<NewsType, NewsTypeCopy>;
   };
   contact: SectionCopy & {
      card_label: string;
      form: {
         name: string;
         name_placeholder: string;
         email: string;
         email_placeholder: string;
         message: string;
         message_placeholder: string;
         send: string;
         send_label: string;
         sending_label: string;
         invalid_email: string;
         /** A name of only spaces. */
         name_required: string;
         /** A message under 10 characters once trimmed. */
         message_short: string;
         send_failed: string;
         /** EmailJS's own resend throttle (429). */
         send_throttled: string;
         send_timeout: string;
      };
      sent: {
         /** The confirmation's field row, in the search window's look. */
         field: string;
         /** The key chip beside it. */
         status: string;
         title: string;
         thanks: string;
         again: string;
      };
   };
}

// ===== Site chrome =====
/** One search row (D-29, round 15): its search keywords and, for fixed rows,
 *  the plain label and the line shown in the description box. Rows built per
 *  section, project or profile take that item's name as the label. */
interface PaletteRowCopy {
   keywords: string;
   detail: string;
}

interface SettingsItemCopy {
   label: string;
   detail: string;
}

/** data/ui.json: copy for the parts of the page that are not a content
 *  section (nav, hero actions, footer, modals, palette, error states).
 *  Templates take the `{name}` placeholders validate-data.js lists. */
export interface UiCopy {
   /** Wraps an accessible name for a link that opens a new tab. */
   new_tab: string;
   /** A social icon link's accessible name (hero and footer tiles). */
   profile_label: string;
   skip_link: string;
   error: {
      title: string;
      body: string;
      refresh: string;
      refresh_label: string;
   };
   section: {
      loading: string;
      unavailable: string;
      unavailable_body: string;
      refresh: string;
   };
   nav: {
      label: string;
      top_label: string;
      navigate_label: string;
      palette_label: string;
      settings_label: string;
      contact: string;
      more: string;
      menu_open: string;
      menu_close: string;
      menu_label: string;
   };
   hero: {
      projects_cta: string;
      cv_cta: string;
      scroll: string;
      scroll_label: string;
   };
   footer: {
      copyright: string;
      easter_egg: string;
      /** The "Behind the Walls" card the footer's sigil (or the Konami
       *  code) opens. */
      colophon: {
         title: string;
         notes: string;
         dismiss: string;
         /** The sigil button's accessible name, and its tooltip. */
         sigil: string;
         sigil_title: string;
      };
      /** May mark ONE word as *accent*, like a section title. */
      end_line: string;
      copy_email: string;
      copied: string;
      back_to_top: string;
      /** The scene switcher: its group label, the two arrows and one dot. */
      /** The footer scene described to a screen reader. */
      scene_label: string;
   };
   motion: {
      modes: { full: string; reduced: string };
      label: string;
      title: string;
      chip: string;
   };
   back_to_top: string;
   toast_dismiss: string;
   case_study: {
      problem: string;
      built: string;
      decisions: string;
      outcome: string;
      inspect: string;
   };
   notes: {
      pin_label: string;
      close: string;
      previous: string;
      next: string;
      count_one: string;
      count_many: string;
      start: string;
      turn_off: string;
   };
   palette: {
      label: string;
      placeholder: string;
      empty: string;
      clear: string;
      close: string;
      lead: string;
      /** The desktop field's badge. */
      badge: string;
      /** A section's expand button, read with its aria-expanded state. */
      branch: string;
      /** The detail pane's action for a section, and for an item. */
      go_section: string;
      go_item: string;
      rows: {
         section: PaletteRowCopy;
         project: PaletteRowCopy;
      };
   };
   /** The gear menu beside Contact Me (and the drawer's foot on phones). */
   settings: {
      label: string;
      motion: string;
      watch: string;
      watch_modes: { downpour: string; twilight: string };
      watch_modes_mobile: { downpour: string; twilight: string };
      ambience: string;
      ambience_modes: { off: string; on: string };
      music: string;
      music_modes: { off: string; on: string };
      items: {
         booking: SettingsItemCopy;
         notes: Omit<SettingsItemCopy, "detail"> & {
            detail_show: string;
            detail_hide: string;
         };
         llms: SettingsItemCopy;
         rss: SettingsItemCopy;
         licenses: SettingsItemCopy;
      };
   };
   /** The Licenses window, opened from Settings. */
   licenses: {
      title: string;
      close: string;
      tabs: { license: string; notice: string };
   };
   cv: {
      title: string;
      close: string;
      unavailable: string;
      download_instead: string;
      view_label: string;
      view_web: string;
      view_pages: string;
      pages_one: string;
      pages_many: string;
      loading: string;
      zoom_out: string;
      zoom_in: string;
      open_pdf: string;
      download: string;
      page_alt: string;
      sheet_label: string;
      load_failed: string;
      /* "Updated {date}": when the CV's source last changed */
      updated: string;
   };
   common: {
      reload: string;
   };
   demo: {
      unavailable: string;
   };
}

// ===== Icon Map =====
export type IconMap = Record<string, ComponentType<{ size?: number | string }>>;
