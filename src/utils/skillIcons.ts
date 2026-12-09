import type { ComponentType } from "react";
import { BLUE_LIGHT } from "@/constants/theme";
import {
   SiC,
   SiGodotengine,
   SiDotnet,
   SiSpringboot,
   SiNumpy,
   SiQemu,
   SiGnu,
   SiJira,
   SiModelcontextprotocol,
   SiPython,
   SiJavascript,
   SiTypescript,
   SiCplusplus,
   SiGnubash,
   SiHtml5,
   SiReact,
   SiNextdotjs,
   SiTailwindcss,
   SiNodedotjs,
   SiFastapi,
   SiGraphql,
   SiPostgresql,
   SiSqlite,
   SiJsonwebtokens,
   SiDocker,
   SiGithubactions,
   SiLinux,
   SiGit,
   SiCloudflareworkers,
   SiScikitlearn,
   SiPandas,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { TbBrandCSharp, TbApi, TbPlugConnected } from "react-icons/tb";
import {
   Database,
   Cpu,
   Server,
   Hammer,
   Sigma,
   Trees,
   HardDrive,
   KeyRound,
   ChartColumn,
   ChartLine,
} from "lucide-react";

interface IconProps {
   size?: number;
   color?: string;
   style?: React.CSSProperties;
}

interface SkillIcon {
   Icon: ComponentType<IconProps>;
   color: string;
}

const BLUE = BLUE_LIGHT;

/**
 * Brand glyph + official brand color per active skill (Simple Icons / FA / Tabler).
 * Concept skills fall back to lucide glyphs in BLUE_LIGHT.
 */
const SKILL_ICONS: Record<string, SkillIcon> = {
   C: { Icon: SiC, color: "#A8B9CC" },
   "x86 Assembly": { Icon: Cpu, color: BLUE },
   GDScript: { Icon: SiGodotengine, color: "#478CBF" },
   IndexedDB: { Icon: HardDrive, color: BLUE },
   "ASP.NET Core": { Icon: SiDotnet, color: "#9780E5" },
   "Spring Boot": { Icon: SiSpringboot, color: "#6DB33F" },
   pandas: { Icon: SiPandas, color: "#9A8FDB" },
   NumPy: { Icon: SiNumpy, color: "#4DABCF" },
   "scikit-learn": { Icon: SiScikitlearn, color: "#F7931E" },
   statsmodels: { Icon: Sigma, color: BLUE },
   XGBoost: { Icon: Trees, color: BLUE },
   KVM: { Icon: Server, color: BLUE },
   QEMU: { Icon: SiQemu, color: "#FF6600" },
   GCC: { Icon: SiGnu, color: "#BF6D6B" },
   Make: { Icon: Hammer, color: BLUE },
   REST: { Icon: TbApi, color: BLUE },
   WebSockets: { Icon: TbPlugConnected, color: BLUE },
   "OAuth 2.0": { Icon: KeyRound, color: BLUE },
   MCP: { Icon: SiModelcontextprotocol, color: "#FFFFFF" },
   Jira: { Icon: SiJira, color: "#2684FF" },
   "Power BI": { Icon: ChartColumn, color: BLUE },
   Python: { Icon: SiPython, color: "#3776AB" },
   JavaScript: { Icon: SiJavascript, color: "#F7DF1E" },
   TypeScript: { Icon: SiTypescript, color: "#3178C6" },
   "C++": { Icon: SiCplusplus, color: "#649AD2" },
   Java: { Icon: FaJava, color: "#ED8B00" },
   SQL: { Icon: Database, color: BLUE },
   Bash: { Icon: SiGnubash, color: "#4EAA25" },
   "C#": { Icon: TbBrandCSharp, color: "#8B72E9" },
   "HTML/CSS": { Icon: SiHtml5, color: "#E34F26" },
   React: { Icon: SiReact, color: "#61DAFB" },
   "Next.js": { Icon: SiNextdotjs, color: "#FFFFFF" },
   "Tailwind CSS": { Icon: SiTailwindcss, color: "#38BDF8" },
   "Node.js": { Icon: SiNodedotjs, color: "#5FA04E" },
   FastAPI: { Icon: SiFastapi, color: "#009688" },
   GraphQL: { Icon: SiGraphql, color: "#E10098" },
   PostgreSQL: { Icon: SiPostgresql, color: "#699ECA" },
   SQLite: { Icon: SiSqlite, color: "#6BB3DE" },
   JWT: { Icon: SiJsonwebtokens, color: "#FB015B" },
   Docker: { Icon: SiDocker, color: "#2496ED" },
   "GitHub Actions": { Icon: SiGithubactions, color: "#2088FF" },
   Linux: { Icon: SiLinux, color: "#FCC624" },
   Matplotlib: { Icon: ChartLine, color: BLUE },
   Git: { Icon: SiGit, color: "#F05032" },
   "Cloudflare Workers": { Icon: SiCloudflareworkers, color: "#F38020" },
};

/** A skill's glyph and colour; undefined for a name the map doesn't know. */
export const getSkillIcon = (name: string): SkillIcon | undefined =>
   SKILL_ICONS[name];
