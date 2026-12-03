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

/** Automatically promotes the newest project in Featured (preserving array
 *  order on ties so newly prepended items lead); falls back to JSON pin. */
export const getSpotlightSlug = (): string | null => {
   const featured = getFeaturedProjects();
   if (featured.length === 0) return projects.spotlight ?? null;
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
export const getOpenSourceContributions = (): OpenSourceContribution[] =>
   projects.open_source_contributions ?? [];
export const getCommunityDiscussions = (): CommunityDiscussion[] =>
   projects.community_discussions ?? [];

const allProjects = listProjects(projects);

export const getAllProjects = (): Project[] => allProjects;
