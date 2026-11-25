import {
   getOpenSourceContributions,
   getCommunityDiscussions,
} from "@data/projects";
import { getSectionCopy } from "@data/sections";
import type {
   Project,
   ProjectFilter,
   OpenSourceContribution,
   CommunityDiscussion,
} from "@/types";

/* Chip order. These are ids: each one's on-screen label is
   projects.filters in data/sections.json. */
export const FILTERS = [
   "All",
   "Featured",
   "Community",
   "Collab",
   "Others",
] as const satisfies readonly ProjectFilter[];

const FILTER_LABELS = getSectionCopy("projects").filters;

/** Every filter chip but "All" is also a project category. */
export type { ProjectCategory } from "@/types";

/** The on-screen name of a filter chip or project category. */
export const filterLabel = (filter: ProjectFilter): string =>
   FILTER_LABELS[filter];

export interface CategoryColors {
   /** The category's colour: its label, and its cover's signal (K-2). */
   accent: string;
}

// The Lantern set (style spec C-5, D-15), each 5.8:1 or better on the night.
const CATEGORY_COLORS: Record<string, CategoryColors> = {
   Featured: { accent: "#f0a43a" }, // amber
   Community: { accent: "#93b06c" }, // moss
   Collab: { accent: "#7fa3d4" }, // window blue
   Others: { accent: "#c87d5c" }, // brick
};

/** Resolve a category string to its palette, falling back to "Others". */
export const getCategoryColors = (category: string): CategoryColors =>
   CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Others;

/** Every project carries its category in data/projects.json now. */
export type ProjectWithCategory = Project;

export const OPEN_SOURCE_CONTRIBUTIONS: OpenSourceContribution[] =
   getOpenSourceContributions();

export const COMMUNITY_DISCUSSIONS: CommunityDiscussion[] =
   getCommunityDiscussions();
