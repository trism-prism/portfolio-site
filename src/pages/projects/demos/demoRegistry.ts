import type { ComponentType } from "react";
import { lazy } from "react";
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

// Lazy so each demo is its own chunk, fetched only when its modal opens.
const PipelineBeams = lazy(() => import("./PipelineBeams"));
const TerminalDemo = lazy(() => import("./TerminalDemo"));
const BlueGreenCompare = lazy(() => import("./BlueGreenCompare"));

/** Case-study demo per project slug (slugs from data/projects.json). Each label
 *  is projects.modal.demos in data/sections.json, keyed by the same slug, and
 *  each demo's own copy is `demos` in data/projects.json (read through
 *  src/data/demos.ts); validate-data.js reads the ids below and checks they
 *  match. */
const DEMO_BY_SLUG: Record<string, ComponentType<ProjectDemoProps>> = {
   "project-49": PipelineBeams, // SageMaker MLOps
   "project-52": TerminalDemo, // Organizations governance
   "project-13": BlueGreenCompare, // Blue Green AWS Terraform
};

const DEMO_LABELS = getSectionCopy("projects").modal.demos;

export const getProjectDemo = (slug: string): ProjectDemo | undefined => {
   const Demo = DEMO_BY_SLUG[slug];
   return Demo && { label: DEMO_LABELS[slug], Demo };
};
