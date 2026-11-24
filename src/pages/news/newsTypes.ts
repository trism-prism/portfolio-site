import {
   BadgeCheck,
   Briefcase,
   GitMerge,
   GraduationCap,
   MessagesSquare,
   Rocket,
   Trophy,
   type LucideIcon,
} from "lucide-react";
import type { NewsType } from "@/types";
import { getSectionCopy } from "@data/sections";

/** UI vocabulary for one news type: its chip and screen-reader labels from
 *  data/sections.json (news.types), plus the icon. The items themselves live
 *  in data/news.json. On the Lantern layer (D-29) the types share one stone
 *  tone: upstream's seven blues are gone (C-2). */
interface NewsTypeMeta {
   /** Filter chip label, shown with the count ("Launches 18"). */
   chip: string;
   /** Screen-reader label for the row icon. */
   label: string;
   icon: LucideIcon;
}

const TYPE_COPY = getSectionCopy("news").types;

/** Key order is the chip order. */
export const NEWS_TYPES: Record<NewsType, NewsTypeMeta> = {
   launch: { ...TYPE_COPY.launch, icon: Rocket },
   oss: { ...TYPE_COPY.oss, icon: GitMerge },
   award: { ...TYPE_COPY.award, icon: Trophy },
   community: { ...TYPE_COPY.community, icon: MessagesSquare },
   cert: { ...TYPE_COPY.cert, icon: BadgeCheck },
   education: { ...TYPE_COPY.education, icon: GraduationCap },
   work: { ...TYPE_COPY.work, icon: Briefcase },
};

export const NEWS_TYPE_ORDER = Object.keys(NEWS_TYPES) as NewsType[];

export type NewsFilter = NewsType | "all";

/** Collapsed view: the newest few items for the active filter. */
export const COLLAPSED_COUNT = 6;
