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

/* A contact card (spec 5.5, 6.08; answer 8.4): one clickable card. Its icon
   is monochrome bone in a 40 x 40 inset tile cut 4 (no lone blue square),
   tinting cyan with the card's hover lift; the cue's arrow nudges. */
const ContactCard = ({ option, isMobile }: ContactCardProps) => {
   const { Icon } = CONTACT_META[option.icon] ?? DEFAULT_CONTACT_META;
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
         className="lh-plate lh-contact lh-lift"
         style={{ padding: isMobile ? "14px 16px" : "14px 18px" }}
         aria-label={opensNewTab ? newTabLabel(cardLabel) : cardLabel}
      >
         <span
            aria-hidden="true"
            className="lh-plate lh-icon-tile lh-contact-icon"
         >
            <Icon style={{ width: 18, height: 18 }} />
         </span>
         <span className="lh-contact-body">
            <span className="lh-contact-title">{option.title}</span>
            <span className="lh-contact-value">{option.value}</span>
         </span>
         <span aria-hidden="true" className="lh-contact-cue">
            {!isMobile && option.message}
            <ArrowUpRight
               className="lh-nudge"
               style={{ width: 14, height: 14 }}
            />
         </span>
      </motion.a>
   );
};

export default memo(ContactCard);
