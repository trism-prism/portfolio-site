import type { ComponentType } from "react";
import { lazy } from "react";

interface SceneCoverProps {
   tint: string;
   variant?: string;
}

type SceneComponent = ComponentType<SceneCoverProps>;

// Animated SVG scenes -- lazy so the Projects chunk stays lean; a scene mounts
// (and its chunk loads) when its card comes within 300 px of the viewport.
const InfraScene = lazy(() => import("./InfraScene"));
const McpScene = lazy(() => import("./McpScene"));
const MlScene = lazy(() => import("./MlScene"));
const MlopsScene = lazy(() => import("./MlopsScene"));
const GraphScene = lazy(() => import("./GraphScene"));
const GameScene = lazy(() => import("./GameScene"));
const DocsScene = lazy(() => import("./DocsScene"));
const AutomationScene = lazy(() => import("./AutomationScene"));
const WebAppScene = lazy(() => import("./WebAppScene"));
const GateScene = lazy(() => import("./GateScene"));
const TaxScene = lazy(() => import("./TaxScene"));
const PluginScene = lazy(() => import("./PluginScene"));
const GuideScene = lazy(() => import("./GuideScene"));
const GovernanceScene = lazy(() => import("./GovernanceScene"));
const AgentCoreScene = lazy(() => import("./AgentCoreScene"));
const DiagramScene = lazy(() => import("./DiagramScene"));
const ForgeScene = lazy(() => import("./ForgeScene"));
const BrainScene = lazy(() => import("./BrainScene"));
const WorkflowScene = lazy(() => import("./WorkflowScene"));
const GalleryScene = lazy(() => import("./GalleryScene"));
const ExtensionScene = lazy(() => import("./ExtensionScene"));
const LedgerScene = lazy(() => import("./LedgerScene"));
const PredictorScene = lazy(() => import("./PredictorScene"));
const LeaderboardScene = lazy(() => import("./LeaderboardScene"));
const PortfolioScene = lazy(() => import("./PortfolioScene"));
const ArenaScene = lazy(() => import("./ArenaScene"));
const AmongUsScene = lazy(() => import("./AmongUsScene"));
const StudyHubScene = lazy(() => import("./StudyHubScene"));
const LibraryScene = lazy(() => import("./LibraryScene"));
const CostScene = lazy(() => import("./CostScene"));

type ProjectCover = {
   Scene: SceneComponent;
   variant?: string;
};

/**
 * Cover per project slug (slugs from data/projects.json; validate-data.js
 * checks both ways: every project has a cover, every cover a project).
 * Every project gets an animated scene of its real mechanism.
 */
const COVER_BY_SLUG: Record<string, ProjectCover> = {
   // Featured
   "project-49": { Scene: MlopsScene }, // SageMaker Image Classification MLOps
   "project-52": { Scene: GovernanceScene }, // AWS Organizations Governance on Control Tower
   "project-61": { Scene: AgentCoreScene }, // AgentCore Harness Agent with Governed MCP Tools
   "project-50": { Scene: GraphScene }, // Kinfolk (family DAG)
   "project-44": { Scene: GalleryScene }, // Kalchar (kalchar.co.in)
   "project-37": { Scene: ExtensionScene }, // GitScope (extension injecting into a GitHub profile)
   "project-15": { Scene: LedgerScene }, // Ledger Sync
   "project-2": { Scene: PredictorScene }, // LeetCode Rating Predictor
   "project-13": { Scene: InfraScene }, // Blue Green AWS Terraform
   "project-20": { Scene: LeaderboardScene }, // Instagram Likes Leaderboard
   "project-3": { Scene: PortfolioScene }, // Personal Portfolio (this site)
   "project-22": { Scene: McpScene, variant: "memory" }, // SelfHub

   // Collaborative
   "project-39": { Scene: ArenaScene }, // Code Arena
   "project-21": { Scene: WebAppScene, variant: "placement" }, // Placemento
   "project-1": { Scene: WebAppScene, variant: "language" }, // Lingua Connect
   "project-4": { Scene: AmongUsScene }, // LeetCode Among Us (collab id 4)
   "project-23": { Scene: WebAppScene, variant: "directory" }, // University web portal
   "project-27": { Scene: StudyHubScene }, // Noobathon (Study HUB)

   // Others
   "project-51": { Scene: WebAppScene, variant: "contacts" }, // Orbit (personal CRM)
   "project-46": { Scene: LibraryScene }, // Sagas
   "project-40": { Scene: AutomationScene, variant: "instagram" }, // Instagram Autopilot
   "project-7": { Scene: InfraScene, variant: "pipeline" }, // AWS DevOps Infrastructure (GitHub Actions -> ECR -> ECS)
   "project-14": { Scene: MlScene }, // Stock Market Prediction
   "project-11": { Scene: WebAppScene, variant: "social" }, // Brainstorm Verse
   "project-5": { Scene: WebAppScene, variant: "travel" }, // Tour Vibes
   "project-12": { Scene: GameScene, variant: "pacman" },
   "project-16": { Scene: GameScene, variant: "minesweeper" },
   "project-17": { Scene: GameScene, variant: "snake" },
   "project-18": { Scene: GameScene, variant: "flappy" },

   // Community
   "project-57": { Scene: DiagramScene }, // orrery
   "project-58": { Scene: ForgeScene }, // svg-forge
   "project-59": { Scene: BrainScene }, // agent-brain
   "project-60": { Scene: WorkflowScene }, // Shared Workflows
   "project-45": { Scene: DocsScene, variant: "lint" }, // skillcheck (npm CLI)
   "project-47": { Scene: TaxScene }, // ITR Agent
   "project-38": { Scene: PluginScene }, // Claude Skills
   "project-36": { Scene: CostScene }, // Claude Cost Optimizer
   "project-43": { Scene: McpScene, variant: "bedrock" }, // Bedrock Multi-Model MCP
   "project-30": { Scene: GateScene, variant: "middleware" }, // MCP Toolkit
   "project-35": { Scene: DocsScene, variant: "claude-recipes" }, // Claude Code Recipes
   "project-31": { Scene: DocsScene, variant: "list" }, // Awesome MCP Servers
   "project-32": { Scene: GuideScene }, // Deploy Guide
   "project-33": { Scene: DocsScene, variant: "agent-recipes" }, // Agent Recipes
   "project-34": { Scene: GateScene, variant: "git" }, // AI Git Hooks
   "project-42": { Scene: AutomationScene, variant: "badge" }, // Credly Badge Action
   "project-53": { Scene: AutomationScene, variant: "card-github" }, // GitHub Stats Card Action
   "project-54": { Scene: AutomationScene, variant: "card-leetcode" }, // LeetCode Card Action
   "project-55": { Scene: AutomationScene, variant: "card-oss" }, // OSS Contributions Card Action
   "project-56": { Scene: AutomationScene, variant: "kit" }, // readme-kit
};

export const getProjectCover = (slug: string): ProjectCover | undefined =>
   COVER_BY_SLUG[slug];

/* Every registered cover with its project slug, for the dev-only cover lab. */
export const listProjectCovers = (): (ProjectCover & { slug: string })[] =>
   Object.entries(COVER_BY_SLUG).map(([slug, cover]) => ({ ...cover, slug }));
