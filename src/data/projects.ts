import type {
   CommunityDiscussion,
   OpenSourceContribution,
   Project,
   ProjectsFile,
} from "@/types";
import projectsData from "@content/projects.json";
import { listProjects } from "./projectLists";

const projects = projectsData as ProjectsFile;

/** The spotlight project's slug, or null when none is pinned. */
export const getSpotlightSlug = (): string | null => projects.spotlight ?? null;
export const getFeaturedProjects = (): Project[] =>
   projects.projects.filter((project) => project.category === "Featured");
export const getOpenSourceContributions = (): OpenSourceContribution[] =>
   projects.open_source_contributions ?? [];
export const getCommunityDiscussions = (): CommunityDiscussion[] =>
   projects.community_discussions ?? [];

const allProjects = listProjects(projects);

export const getAllProjects = (): Project[] => allProjects;
