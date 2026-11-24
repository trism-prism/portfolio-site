import { motion } from "motion/react";
import { ArrowUpRight, Code, Star } from "lucide-react";
import { getCodingPlatformStats } from "@data/achievements";
import { getStatsCopy } from "@data/personal";
import { getSectionCopy } from "@data/sections";
import type { CodingPlatformStat } from "@/types";
import { staggerContainer, fadeInUp } from "@utils/animations";
import { fillTemplate } from "@utils/fillTemplate";
import useBreakpoint from "@hooks/useBreakpoint";
import GitHubCard from "./GitHubCard";
import LeetCodeCard from "./LeetCodeCard";

const COPY = getStatsCopy().platforms;

// GitHub and LeetCode carry numbers and charts in their own cards; the
// platforms that report a single figure keep the compact link card. Names
// and captions are personal.json stats.platforms copy.
const PLATFORM_CONFIG: Record<
   string,
   {
      label: string;
      icon: typeof Code;
      highlight: (stats: CodingPlatformStat) => string;
      subtitle: (stats: CodingPlatformStat) => string;
   }
> = {
   geeksforgeeks: {
      label: COPY.geeksforgeeks.label,
      icon: Code,
      highlight: (s) => s.problems_solved ?? "",
      subtitle: () => COPY.geeksforgeeks.caption,
   },
   hackerrank: {
      label: COPY.hackerrank.label,
      icon: Star,
      highlight: (s) => s.problem_solving ?? "",
      subtitle: (s) =>
         fillTemplate(COPY.hackerrank.caption, { cpp: s.cpp ?? "?" }),
   },
};

// Desktop: GitHub spans the row so its year heatmap gets the full width, then
// LeetCode's chart card beside the two compact cards stacked. Phones stack
// everything, compact cards two-up.
const AREAS_DESKTOP = '"github github" "leetcode compact"';
const AREAS_MOBILE = '"github" "leetcode" "compact"';

interface CodingProfilesProps {
   githubUsername: string;
}

const CodingProfiles = ({ githubUsername }: Readonly<CodingProfilesProps>) => {
   const { isMobile } = useBreakpoint();
   const stats = getCodingPlatformStats();
   const compact = Object.entries(stats).filter(
      ([key]) => key in PLATFORM_CONFIG,
   );

   return (
      <div style={{ marginTop: 48 }}>
         <motion.h3
            className="lh-subhead"
            style={{ marginBottom: 20 }}
            variants={fadeInUp}
         >
            {getSectionCopy("stats").subsections.platforms}
         </motion.h3>

         <motion.div
            variants={staggerContainer}
            style={{
               display: "grid",
               gridTemplateColumns: isMobile
                  ? "minmax(0, 1fr)"
                  : "repeat(2, minmax(0, 1fr))",
               gridTemplateAreas: isMobile ? AREAS_MOBILE : AREAS_DESKTOP,
               gap: 12,
            }}
         >
            <GitHubCard username={githubUsername} stats={stats.github} />
            {stats.leetcode && <LeetCodeCard stats={stats.leetcode} />}

            <div
               style={{
                  gridArea: "compact",
                  display: "grid",
                  gridTemplateColumns: isMobile
                     ? "repeat(2, minmax(0, 1fr))"
                     : "minmax(0, 1fr)",
                  gap: 12,
               }}
            >
               {/* A whole card is a link: a stone plate whose edge brightens
                   under the pointer (bone on focus), with no lift (M-4) and
                   no brand colours (C-2). */}
               {compact.map(([key, s]) => {
                  const config = PLATFORM_CONFIG[key];
                  return (
                     <motion.a
                        key={key}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lh-plate lh-profile-link"
                        variants={fadeInUp}
                     >
                        <config.icon
                           size={20}
                           className="lh-card-icon"
                           aria-hidden="true"
                        />
                        <span className="lh-profile-label">
                           {config.label}
                        </span>
                        <span
                           className="lh-profile-figure"
                           style={{ fontSize: isMobile ? 20 : 26 }}
                        >
                           {config.highlight(s)}
                        </span>
                        <span className="lh-profile-caption">
                           {config.subtitle(s)}
                        </span>
                        <span className="lh-profile-go">
                           {COPY.link_label}
                           <ArrowUpRight size={14} aria-hidden="true" />
                        </span>
                     </motion.a>
                  );
               })}
            </div>
         </motion.div>
      </div>
   );
};

export default CodingProfiles;
