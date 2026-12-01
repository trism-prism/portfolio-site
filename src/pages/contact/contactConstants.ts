import type { ComponentType } from "react";
import { Mail, Calendar } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LinkedinIcon, InstagramIcon, GitHubIcon } from "./ContactIcons";
import type { IconStyleProps } from "./ContactIcons";

/* Every contact glyph is monochrome (answer 8.4): the tile sets its colour. */
interface ContactMeta {
   Icon: ComponentType<IconStyleProps> | LucideIcon;
}

export const DEFAULT_CONTACT_META: ContactMeta = { Icon: Mail };

export const CONTACT_META: Record<string, ContactMeta> = {
   MdOutlineEmail: DEFAULT_CONTACT_META,
   BsLinkedin: { Icon: LinkedinIcon },
   FiInstagram: { Icon: InstagramIcon },
   FiCalendar: { Icon: Calendar },
   FiGithub: { Icon: GitHubIcon },
};

export interface FormData {
   name: string;
   email: string;
   message: string;
}
