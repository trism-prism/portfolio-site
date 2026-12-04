import { Trophy } from "lucide-react";
import type { Education } from "@/types";
import Disclosure from "@components/ui/Disclosure";
import { EntryBullets } from "@components/ui/EntryDetails";
import { getSectionCopy } from "@data/sections";
import { fillTemplate } from "@utils/fillTemplate";
import { LAYER_ACCENT } from "@/constants/lantern";

const COPY = getSectionCopy("education").extras;

interface ExpandableExtrasProps {
   item: Education;
   accentColor?: string;
   defaultOpen?: boolean;
}

/** A degree's achievements in a native disclosure, collapsed by default. On
    the Lantern layer (D-29): the stone toggle edged in violet, as Experience. */
const ExpandableExtras = ({
   item,
   accentColor = LAYER_ACCENT,
   defaultOpen = false,
}: ExpandableExtrasProps) => {
   const achievements = item.achievements ?? [];
   if (achievements.length === 0) return null;

   return (
      <Disclosure
         accentColor={accentColor}
         defaultOpen={defaultOpen}
         label={
            <>
               <Trophy size={14} aria-hidden="true" />
               {fillTemplate(
                  achievements.length === 1
                     ? COPY.achievements_one
                     : COPY.achievements_many,
                  { count: achievements.length },
               )}
            </>
         }
      >
         <EntryBullets items={achievements} />
      </Disclosure>
   );
};

export default ExpandableExtras;
