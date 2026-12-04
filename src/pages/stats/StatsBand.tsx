import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@utils/animations";
import AnimatedCounter from "@components/ui/AnimatedCounter";
import useBreakpoint from "@hooks/useBreakpoint";
import useReveal from "@hooks/useReveal";
import StatFigure from "./StatFigure";
import type { Stat, StatsGroup } from "./statsGroups";
import { CAPTION_STYLE } from "./statsTokens";

/* The Stats number band: the groups statsGroups() finds, as stone tiles. */

// A tile's figure starts as the tile's own reveal settles, one tile after
// another like the tiles themselves (staggerContainer's 0.06 s).
const FIGURE_DELAY = 0.3;
const FIGURE_STAGGER = 0.06;

const StatTile = ({
   stat,
   index,
   isMobile,
}: {
   stat: Stat;
   index: number;
   isMobile: boolean;
}) => (
   <motion.div
      variants={staggerItem}
      className="lh-plate lh-stat"
      style={{ padding: isMobile ? "16px 14px" : "20px 18px" }}
   >
      {/* Its own row above the number, so wide values (1800+, 236k+) never
          crowd it on a 375px phone, where tiles sit two to a row. */}
      <StatFigure
         figure={stat.figure}
         delay={FIGURE_DELAY + index * FIGURE_STAGGER}
         height={isMobile ? 20 : 24}
      />
      <span className="lh-stat-value">
         <AnimatedCounter value={stat.value} />
      </span>
      <span style={CAPTION_STYLE}>{stat.label}</span>
      {stat.note && <span className="lh-stat-note">{stat.note}</span>}
   </motion.div>
);

const StatGroup = ({
   heading,
   stats,
   isMobile,
}: {
   heading: string;
   stats: Stat[];
   isMobile: boolean;
}) => {
   const reveal = useReveal();
   return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
         <h3 className="lh-subhead">{heading}</h3>
         <motion.div
            variants={staggerContainer}
            {...reveal}
            style={{
               display: "grid",
               // minmax(0, 1fr) on mobile so long mono values can shrink instead
               // of blowing the track out (see CLAUDE.md mobile-grid gotcha).
               gridTemplateColumns: isMobile
                  ? "repeat(2, minmax(0, 1fr))"
                  : "repeat(auto-fit, minmax(170px, 1fr))",
               gap: isMobile ? 12 : 16,
            }}
         >
            {stats.map((stat, index) => (
               <StatTile
                  key={stat.label}
                  stat={stat}
                  index={index}
                  isMobile={isMobile}
               />
            ))}
         </motion.div>
      </div>
   );
};

interface StatsBandProps {
   groups: readonly StatsGroup[];
}

const StatsBand = ({ groups }: Readonly<StatsBandProps>) => {
   const { isMobile } = useBreakpoint();
   if (groups.length === 0) return null;

   return (
      <div
         style={{
            display: "flex",
            flexDirection: "column",
            gap: isMobile ? 32 : 44,
            marginBottom: isMobile ? 48 : 64,
         }}
      >
         {groups.map((group) => (
            <StatGroup
               key={group.key}
               heading={group.heading}
               stats={group.stats}
               isMobile={isMobile}
            />
         ))}
      </div>
   );
};

export default StatsBand;
