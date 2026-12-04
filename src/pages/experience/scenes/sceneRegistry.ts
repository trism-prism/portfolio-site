import { lazy } from "react";
import type { ComponentType, LazyExoticComponent } from "react";
import type { EngagementSceneKey } from "@/types";
import type { TintProps } from "@pages/projects/covers/kit/sceneTokens";
import { LANTERN } from "@/constants/lantern";

type EngagementScene = LazyExoticComponent<ComponentType<TintProps>>;

/* The scenes' signal, on the timeline card and in the window: the light's
   violet. A kit scene needs a saturated signal (K-2; the paler lilac falls
   under the cover check's tint measure), round 55. */
export const SCENE_TINT = LANTERN.violet;

/**
 * Animated scene per `scene` key in data/experience.json (on a role or an
 * engagement). Lazy, so a scene
 * loads only when its slot nears the viewport. scripts/validate-data.js reads
 * the keys below, one per line, and fails on any key the data names but this
 * map lacks.
 */
export const ENGAGEMENT_SCENES: Record<EngagementSceneKey, EngagementScene> = {
   "agent-gateway": lazy(() => import("./FormworkScene")),
   "qa-run": lazy(() => import("./FormworkQaScene")),
};

/* Reduced mode holds each engagement scene on its completed keyframe (spec 4.4). */
export const SCENE_STILL: Record<EngagementSceneKey, number> = {
   "agent-gateway": 0.86,
   "qa-run": 0.86,
};
