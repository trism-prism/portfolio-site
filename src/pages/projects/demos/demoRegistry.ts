import type { ComponentType } from "react";
import { getSectionCopy } from "@data/sections";

export interface ProjectDemoProps {
   accent: string;
   isMobile: boolean;
}

interface ProjectDemo {
   /** Section label shown above the demo in the project modal. */
   label: string;
   Demo: ComponentType<ProjectDemoProps>;
}

/** Case-study demo per project slug (slugs from data/projects.json). Each label
 *  is projects.modal.demos in data/sections.json, keyed by the same slug, and
 *  each demo's own copy is `demos` in data/projects.json; validate-data.js
 *  reads the ids below and checks they match. Upstream's three demos went with
 *  its projects (2026-11-25); a new one is lazy, so it's its own chunk. */
const DEMO_BY_SLUG: Record<string, ComponentType<ProjectDemoProps>> = {};

const DEMO_LABELS = getSectionCopy("projects").modal.demos;

export const getProjectDemo = (slug: string): ProjectDemo | undefined => {
   const Demo = DEMO_BY_SLUG[slug];
   return Demo && { label: DEMO_LABELS[slug], Demo };
};
