import type { ComponentType } from "react";
import { lazy } from "react";

interface SceneCoverProps {
   tint: string;
   variant?: string;
}

type SceneComponent = ComponentType<SceneCoverProps>;

// Upstream's scenes stay in this folder as the reference set (K-16): nothing
// here imports them, so they never ship; the cover lab draws them by name. A
// project's own cover goes in scenes/, lazy so its chunk loads near the viewport.
const TokenRotationScene = lazy(() => import("./scenes/TokenRotationScene"));
const CitedAnswerScene = lazy(() => import("./scenes/CitedAnswerScene"));
const RayWalkScene = lazy(() => import("./scenes/RayWalkScene"));
const ExitLoopScene = lazy(() => import("./scenes/ExitLoopScene"));
const DeferralScene = lazy(() => import("./scenes/DeferralScene"));
const SharedHookScene = lazy(() => import("./scenes/SharedHookScene"));
const LeaseHandoffScene = lazy(() => import("./scenes/LeaseHandoffScene"));
const RankedDigestScene = lazy(() => import("./scenes/RankedDigestScene"));
const SpikeMapScene = lazy(() => import("./scenes/SpikeMapScene"));
const UpsetStudyScene = lazy(() => import("./scenes/UpsetStudyScene"));
const RiskCheckScene = lazy(() => import("./scenes/RiskCheckScene"));
const SharedBoardScene = lazy(() => import("./scenes/SharedBoardScene"));
const BearingFixScene = lazy(() => import("./scenes/BearingFixScene"));
const FallingFloorScene = lazy(() => import("./scenes/FallingFloorScene"));

type ProjectCover = {
   Scene: SceneComponent;
   variant?: string;
};

/**
 * Cover per project slug (slugs from data/projects.json; validate-data.js
 * checks both ways: every project has a cover, every cover a project).
 * Every project gets an animated scene of what it does; until it has one,
 * it shows the kit's stand-in (`const StandIn = lazy(() =>
 * import("./kit/StandIn"))`, then `{ Scene: StandIn }`; pnpm check:public
 * lists those). Since round 74 every project has its own.
 */
const COVER_BY_SLUG: Record<string, ProjectCover> = {
   minivmm: { Scene: ExitLoopScene },
   "2d-visibility-engine": { Scene: RayWalkScene },
   kiln: { Scene: DeferralScene },
   gengarate: { Scene: TokenRotationScene },
   "lucid-blocks-coop": { Scene: LeaseHandoffScene },
   "prism-studio-kit": { Scene: SharedHookScene },
   "internship-scout-agent": { Scene: RankedDigestScene },
   "docs-qa-copilot": { Scene: CitedAnswerScene },
   "cfb-upset-study": { Scene: UpsetStudyScene },
   tripwire: { Scene: SpikeMapScene },
   "heart-disease-prediction": { Scene: RiskCheckScene },
   syncboard: { Scene: SharedBoardScene },
   "the-last-signal": { Scene: BearingFixScene },
   "crumble-rumble": { Scene: FallingFloorScene },
};

export const getProjectCover = (slug: string): ProjectCover | undefined =>
   COVER_BY_SLUG[slug];

/* Every registered cover with its project slug, for the dev-only cover lab. */
export const listProjectCovers = (): (ProjectCover & { slug: string })[] =>
   Object.entries(COVER_BY_SLUG).map(([slug, cover]) => ({ ...cover, slug }));
