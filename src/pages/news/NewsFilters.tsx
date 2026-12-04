import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { waveCascadeContainer, waveCascadeItem } from "@utils/animations";
import type { NewsType } from "@/types";
import { getSectionCopy } from "@data/sections";
import { NEWS_TYPE_ORDER, NEWS_TYPES, type NewsFilter } from "./newsTypes";

const COPY = getSectionCopy("news").filters;

interface FilterOption {
   key: NewsFilter;
   label: string;
   count: number;
   icon?: LucideIcon;
}

interface NewsFiltersProps {
   active: NewsFilter;
   counts: Readonly<Record<NewsType, number>>;
   total: number;
   controls: string;
   /** Gets the pressed chip too, so the list can anchor scrolling to it. */
   onSelect: (filter: NewsFilter, chip: HTMLElement) => void;
}

/** Single-select type chips: All, then every type that has items. On the
 *  Lantern layer (D-29) they are Projects' stone filter chips: the chosen one
 *  lilac-edged on a raised face, with no sliding pill or press spring (M-4). */
const NewsFilters = ({
   active,
   counts,
   total,
   controls,
   onSelect,
}: Readonly<NewsFiltersProps>) => {
   const options: FilterOption[] = [
      { key: "all", label: COPY.all, count: total },
      ...NEWS_TYPE_ORDER.filter((type) => counts[type] > 0).map((type) => ({
         key: type,
         label: NEWS_TYPES[type].chip,
         count: counts[type],
         icon: NEWS_TYPES[type].icon,
      })),
   ];

   return (
      <motion.div
         className="news-filters"
         role="group"
         aria-label={COPY.group_label}
         variants={waveCascadeContainer}
      >
         {options.map(({ key, label, count, icon: Icon }) => (
            <motion.button
               key={key}
               type="button"
               className="lh-plate lh-chip lh-filter"
               variants={waveCascadeItem}
               aria-pressed={key === active}
               aria-controls={controls}
               onClick={(event) => onSelect(key, event.currentTarget)}
            >
               {Icon && (
                  <Icon size={14} aria-hidden="true" className="news-icon" />
               )}
               <span>{label}</span>
               <span className="lh-filter-count">{count}</span>
            </motion.button>
         ))}
      </motion.div>
   );
};

export default NewsFilters;
