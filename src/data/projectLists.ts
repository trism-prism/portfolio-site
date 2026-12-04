import type { Project, ProjectsFile } from "@/types";

/** Every project in a projects file, in file order (the order the Projects
 *  section breaks date ties in). */
export const listProjects = (file: ProjectsFile): Project[] => file.projects;
