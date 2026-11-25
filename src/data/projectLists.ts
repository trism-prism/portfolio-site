import type { Project, ProjectsFile } from "@/types";

/** Every project in a projects file, in file order (the order the Projects
 *  section breaks date ties for "All"). No data import here: the build-time
 *  hero plugin (heroLatestPlugin.js) loads this from vite.config.js. */
export const listProjects = (file: ProjectsFile): Project[] => file.projects;
