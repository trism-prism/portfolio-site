import type {
   CommunityDiscussion,
   OpenSourceContribution,
   Project,
   ProjectsFile,
} from "@/types";
import projectsData from "@content/projects.json";
import { parseProjectDate } from "@utils/projectMetadata";
import { listProjects } from "./projectLists";

const projects = projectsData as ProjectsFile;

export const getFeaturedProjects = (): Project[] =>
   projects.projects.filter((project) => project.category === "Featured");

/** The spotlight (D6, the pin wins): the pinned slug when it names a
 *  Featured project, otherwise the newest Featured one (on a date tie the
 *  earlier in the array, so a newly prepended item leads); null with no
 *  Featured project. */
export const pickSpotlight = (
   featured: readonly Project[],
   pin?: string | null,
): string | null => {
   if (pin && featured.some((project) => project.slug === pin)) return pin;
   if (featured.length === 0) return null;
   let newest = featured[0];
   let newestTime = parseProjectDate(newest.date).getTime();
   for (const project of featured.slice(1)) {
      const time = parseProjectDate(project.date).getTime();
      if (time > newestTime) {
         newest = project;
         newestTime = time;
      }
   }
   return newest.slug;
};

export const getSpotlightSlug = (): string | null =>
   pickSpotlight(getFeaturedProjects(), projects.spotlight);

export const getOpenSourceContributions = (): OpenSourceContribution[] =>
   projects.open_source_contributions ?? [];
export const getCommunityDiscussions = (): CommunityDiscussion[] =>
   projects.community_discussions ?? [];

const allProjects = listProjects(projects);

export const getAllProjects = (): Project[] => allProjects;
