import { useMemo } from "react";
import { getGitHubUsername } from "@data/personal";
import { getSectionCopy } from "@data/sections";
import { MAX_WIDTH_WIDE } from "@/constants/theme";
import CodingProfiles from "./CodingProfiles";
import StatsBand from "./StatsBand";
import { statsGroups } from "./statsGroups";
import PageSection from "@components/layout/PageSection";

// -- Main component --
const Stats = () => {
   const githubUsername = getGitHubUsername();
   const { title, subtitle } = getSectionCopy("stats");
   const groups = useMemo(() => statsGroups(), []);

   return (
      <PageSection
         id="stats"
         title={title}
         subtitle={subtitle}
         maxWidth={MAX_WIDTH_WIDE}
      >
         {/* On the Lantern layer (D-29): stone tiles and cards, charts in the
             light's lilac. */}
         <div
            className="lh-section lh-stats"
            style={{ maxWidth: MAX_WIDTH_WIDE, margin: "0 auto" }}
         >
            {/* Derived counters, the groups with sourced numbers only; with
                none, the band is gone. */}
            <StatsBand groups={groups} />

            {/* The platform cards break the competitive-programming figures
                out per platform, each linking to the live profile; the GitHub
                card carries the contribution heatmap. Their heading parts
                them from the band, so it goes with the band. */}
            <CodingProfiles
               githubUsername={githubUsername}
               headed={groups.length > 0}
            />
         </div>
      </PageSection>
   );
};

export default Stats;
