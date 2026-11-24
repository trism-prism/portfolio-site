import { memo } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ContactOption } from "@/types";
import { getSectionCopy } from "@data/sections";
import { newTabLabel } from "@data/ui";
import { staggerItem } from "@utils/animations";
import { fillTemplate } from "@utils/fillTemplate";
import { CONTACT_META, DEFAULT_CONTACT_META } from "./contactConstants";

interface ContactCardProps {
   option: ContactOption;
   isMobile: boolean;
}

/* On the Lantern layer (D-29) a contact card is one stone link: the plate's
   own edge brightens under the pointer and turns bone on focus. No lift,
   icon spin or arrow nudge (M-4), and no blue rule down its side (C-2); the
   cue is the lilac text of an action. */
const ContactCard = ({ option, isMobile }: ContactCardProps) => {
   const { Icon, tone } = CONTACT_META[option.icon] ?? DEFAULT_CONTACT_META;
   const opensNewTab = option.link.startsWith("https://");
   const cardLabel = fillTemplate(getSectionCopy("contact").card_label, {
      title: option.title,
      value: option.value,
   });

   return (
      <motion.a
         href={option.link}
         target={opensNewTab ? "_blank" : undefined}
         rel={opensNewTab ? "noopener noreferrer" : undefined}
         variants={staggerItem}
         className="lh-plate lh-contact"
         style={{ padding: isMobile ? "14px 16px" : "14px 18px" }}
         aria-label={opensNewTab ? newTabLabel(cardLabel) : cardLabel}
      >
         <span
            aria-hidden="true"
            className="lh-plate lh-panel-icon lh-contact-icon"
         >
            <Icon style={{ width: 18, height: 18, color: tone }} />
         </span>
         <span className="lh-contact-body">
            <span className="lh-contact-title">{option.title}</span>
            <span className="lh-contact-value">{option.value}</span>
         </span>
         <span aria-hidden="true" className="lh-contact-cue">
            {!isMobile && option.message}
            <ArrowUpRight style={{ width: 14, height: 14 }} />
         </span>
      </motion.a>
   );
};

export default memo(ContactCard);
