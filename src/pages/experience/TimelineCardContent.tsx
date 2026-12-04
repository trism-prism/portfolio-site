import { ArrowRight, Building2, ListChecks } from "lucide-react";
import type { ProfessionalExperience, PositionOfResponsibility } from "@/types";
import useBreakpoint from "@hooks/useBreakpoint";
import Disclosure from "@components/ui/Disclosure";
import EntryHeader, { EntryMeta } from "@components/ui/EntryHeader";
import { EntryBullets, EntryChipList } from "@components/ui/EntryDetails";
import TimelineEntry from "@components/ui/TimelineEntry";
import { getSectionCopy } from "@data/sections";
import { fillTemplate } from "@utils/fillTemplate";
import { SCENE_TINT } from "./scenes/sceneRegistry";
import TimelineCardScene from "./TimelineCardScene";
import { LAYER_ACCENT } from "@/constants/lantern";

const COPY = getSectionCopy("experience");

interface TimelineCardContentProps {
   item: ProfessionalExperience | PositionOfResponsibility;
   isMobile: boolean;
   onClick?: () => void;
}

/**
 * One role or position on the Experience timeline: the role's scene in the
 * card's art column, or a position's skills in its list column, and the
 * responsibilities or View details under the head.
 */
const TimelineCardContent = ({
   item,
   isMobile,
   onClick,
}: TimelineCardContentProps) => {
   const { isTablet } = useBreakpoint();
   const stacked = isMobile || isTablet;
   const hasDetail =
      ("projects" in item && (item.projects?.length ?? 0) > 0) ||
      ("internal_contributions" in item &&
         (item.internal_contributions?.length ?? 0) > 0);
   const showDetails = hasDetail && onClick;
   const roleScene = "scene" in item ? item.scene : undefined;
   const skills = "skills" in item ? item.skills : [];
   const duties = "description" in item ? Object.values(item.description) : [];

   const footer =
      duties.length > 0 || showDetails ? (
         <>
            {duties.length > 0 && (
               <Disclosure
                  accentColor={LAYER_ACCENT}
                  label={
                     <>
                        <ListChecks size={14} aria-hidden="true" />
                        {COPY.card.responsibilities}
                     </>
                  }
               >
                  <EntryBullets items={duties} />
               </Disclosure>
            )}
            {showDetails && (
               <button
                  type="button"
                  onClick={onClick}
                  className="text-action lh-text-action"
                  aria-label={fillTemplate(COPY.links.details_label, {
                     company: item.company,
                  })}
               >
                  {COPY.links.details}
                  <ArrowRight
                     size={16}
                     className="action-arrow"
                     aria-hidden="true"
                  />
               </button>
            )}
         </>
      ) : undefined;

   return (
      <TimelineEntry
         date={item.date}
         location={item.location}
         isMobile={isMobile}
         media={
            roleScene ? (
               <TimelineCardScene
                  scene={roleScene}
                  tint={SCENE_TINT}
                  stacked={stacked}
               />
            ) : undefined
         }
         aside={
            !roleScene && skills.length > 0 ? (
               <EntryChipList
                  label={COPY.card.skills}
                  items={skills}
                  padded={!stacked}
               />
            ) : undefined
         }
         footer={footer}
      >
         <EntryHeader
            org={item.company}
            title={item.title}
            meta={item.position ? <EntryMeta>{item.position}</EntryMeta> : null}
            lines={item.summary ? [item.summary] : []}
            icon={Building2}
            isMobile={isMobile}
         />
      </TimelineEntry>
   );
};

export default TimelineCardContent;
