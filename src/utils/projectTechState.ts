import { createStore } from "./createStore";

/* The skill picked in the site's search (its Skills tab): Projects shows only
   the projects that list it among their tools, until it is cleared. */

const tech = createStore<string | null>(null);

export const setProjectTech = (next: string | null) => tech.set(next);

export const useProjectTech = tech.useValue;

/** True when a project lists `skill` among its tools (case aside). */
export const usesTech = (tools: readonly string[], skill: string) => {
   const wanted = skill.toLowerCase();
   return tools.some((tool) => tool.toLowerCase() === wanted);
};
