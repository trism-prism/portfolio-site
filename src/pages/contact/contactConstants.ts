import type { ComponentType } from "react";
import { Mail, Calendar } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LANTERN } from "@/constants/lantern";
import { LinkedinIcon, InstagramIcon, GitHubIcon } from "./ContactIcons";
import type { IconStyleProps } from "./ContactIcons";

/* On the Lantern layer (D-29) every icon sits on a small stone tile. The
   three networks keep their brand colour on the glyph only, as the hero's
   stack tiles do (T1); email and the calendar are stone, since upstream's
   blue and amber were accents rather than brands (C-2). */
const STONE = LANTERN.muted;

interface ContactMeta {
   Icon: ComponentType<IconStyleProps> | LucideIcon;
   /** The glyph's colour. */
   tone: string;
}

export const DEFAULT_CONTACT_META: ContactMeta = { Icon: Mail, tone: STONE };

export const CONTACT_META: Record<string, ContactMeta> = {
   MdOutlineEmail: DEFAULT_CONTACT_META,
   BsLinkedin: { Icon: LinkedinIcon, tone: "#0a66c2" },
   FiInstagram: { Icon: InstagramIcon, tone: "#e1306c" },
   FiCalendar: { Icon: Calendar, tone: STONE },
   FiGithub: { Icon: GitHubIcon, tone: "#a5a5c0" },
};

export interface FormData {
   name: string;
   email: string;
   message: string;
}
