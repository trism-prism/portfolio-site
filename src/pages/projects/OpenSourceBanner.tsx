import { memo } from "react";
import { motion } from "motion/react";
import {
   GitMerge,
   CircleDot,
   GitPullRequestClosed,
   BadgeCheck,
   MessageCircle,
} from "lucide-react";
import { getSectionCopy } from "@data/sections";
import type { CommunityDiscussion, OpenSourceContribution } from "@/types";
import { DURATION, EASING } from "@/constants/theme";
import { fillTemplate } from "@utils/fillTemplate";
import {
   OPEN_SOURCE_CONTRIBUTIONS,
   COMMUNITY_DISCUSSIONS,
} from "./projectConstants";
import ContribCard from "./ContribCard";
import ContribSection from "./ContribSection";
import DiscussionCard from "./DiscussionCard";

const COPY = getSectionCopy("projects");

const countLabel = (label: string, count: number) => `${label} (${count})`;

const renderContrib = (contrib: OpenSourceContribution) => (
   <ContribCard contrib={contrib} />
);
const renderDiscussion = (discussion: CommunityDiscussion) => (
   <DiscussionCard discussion={discussion} />
);

/** A stone rule between two groups; `marginTop` is set on all but the first. */
const Divider = ({ marginTop }: { marginTop?: number }) => (
   <div className="lh-rule" style={{ marginBottom: 16, marginTop }} />
);

const OpenSourceBanner = () => {
   const merged = OPEN_SOURCE_CONTRIBUTIONS.filter(
      (c) => c.status === "merged",
   );
   const open = OPEN_SOURCE_CONTRIBUTIONS.filter((c) => c.status === "open");
   const closed = OPEN_SOURCE_CONTRIBUTIONS.filter(
      (c) => c.status === "closed",
   );
   const acceptedDiscussions = COMMUNITY_DISCUSSIONS.filter(
      (d) => d.status === "accepted",
   );
   const helpfulDiscussions = COMMUNITY_DISCUSSIONS.filter(
      (d) => d.status === "helpful",
   );

   return (
      <motion.div
         style={{ marginTop: 48 }}
         initial={{ opacity: 0, y: 30 }}
         whileInView={{ opacity: 1, y: 0 }}
         viewport={{ once: true, margin: "0px 0px -100px 0px" }}
         transition={{ duration: DURATION.slow, ease: EASING.standard }}
      >
         {/* On the Lantern layer (D-29): the subheading in Young Serif with
             its count on a stone tag, and one stone panel for the lists. */}
         <h3 className="lh-subhead" style={{ marginBottom: 24 }}>
            {COPY.subsections.open_source}
            <span className="lh-plate lh-tag">
               {OPEN_SOURCE_CONTRIBUTIONS.length + COMMUNITY_DISCUSSIONS.length}
            </span>
         </h3>

         <div className="lh-plate lh-box">
            {merged.length > 0 && (
               <div style={{ marginBottom: open.length > 0 ? 20 : 0 }}>
                  <ContribSection
                     icon={GitMerge}
                     label={countLabel(COPY.open_source.merged, merged.length)}
                     items={merged}
                     renderItem={renderContrib}
                  />
               </div>
            )}

            {open.length > 0 && (
               <>
                  {merged.length > 0 && <Divider />}
                  <ContribSection
                     icon={CircleDot}
                     label={countLabel(COPY.open_source.open, open.length)}
                     items={open}
                     renderItem={renderContrib}
                  />
               </>
            )}

            {closed.length > 0 && (
               <>
                  <Divider marginTop={4} />
                  <ContribSection
                     icon={GitPullRequestClosed}
                     label={countLabel(COPY.open_source.closed, closed.length)}
                     items={closed}
                     renderItem={renderContrib}
                  />
               </>
            )}

            {acceptedDiscussions.length > 0 && (
               <>
                  <Divider marginTop={4} />
                  <ContribSection
                     icon={BadgeCheck}
                     label={fillTemplate(COPY.open_source.accepted, {
                        count: acceptedDiscussions.length,
                     })}
                     items={acceptedDiscussions}
                     renderItem={renderDiscussion}
                  />
               </>
            )}

            {helpfulDiscussions.length > 0 && (
               <>
                  <Divider marginTop={4} />
                  <ContribSection
                     icon={MessageCircle}
                     label={fillTemplate(COPY.open_source.helpful, {
                        count: helpfulDiscussions.length,
                     })}
                     items={helpfulDiscussions}
                     renderItem={renderDiscussion}
                  />
               </>
            )}
         </div>
      </motion.div>
   );
};

export default memo(OpenSourceBanner);
