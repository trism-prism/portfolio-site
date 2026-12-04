import {
   ArrowUpRight,
   GitMerge,
   CircleDot,
   GitPullRequestClosed,
   type LucideIcon,
} from "lucide-react";
import type { OpenSourceContribution } from "@/types";
import { getSectionCopy } from "@data/sections";

interface ContributionLinkProps {
   url: string;
   repo: string;
   title: string;
   Icon: LucideIcon;
   label: string;
}

/** The card row an upstream PR and a community discussion share: status icon,
 *  repo and status label, title, external arrow. On the Lantern layer (D-29) a
 *  stone plate that lights its edge on hover, with no lift or spin (M-4). */
export const ContributionLink = ({
   url,
   repo,
   title,
   Icon,
   label,
}: ContributionLinkProps) => (
   <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${repo}: ${title}`}
      className="lh-plate lh-contrib"
   >
      <Icon size={14} className="lh-contrib-icon" aria-hidden="true" />
      <div style={{ minWidth: 0, flex: 1 }}>
         <div className="contribution-meta">
            <span className="contribution-repo">{repo}</span>
            <span className="contribution-status">{label}</span>
         </div>
         <p className="contribution-title">{title}</p>
      </div>
      <ArrowUpRight
         size={14}
         className="lh-contrib-arrow action-arrow action-arrow--external"
         aria-hidden="true"
      />
   </a>
);

interface ContribCardProps {
   contrib: OpenSourceContribution;
}

const LABELS = getSectionCopy("projects").contribution_status;

const STATUS_CONFIG = {
   merged: { Icon: GitMerge, label: LABELS.merged },
   open: { Icon: CircleDot, label: LABELS.open },
   closed: { Icon: GitPullRequestClosed, label: LABELS.closed },
} as const;

const ContribCard = ({ contrib }: ContribCardProps) => {
   const config =
      STATUS_CONFIG[contrib.status as keyof typeof STATUS_CONFIG] ??
      STATUS_CONFIG.open;

   return (
      <ContributionLink
         url={contrib.url}
         repo={contrib.repo}
         title={contrib.title}
         {...config}
      />
   );
};

export default ContribCard;
