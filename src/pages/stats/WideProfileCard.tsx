import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { fadeInUp } from "@utils/animations";
import { getStatsCopy } from "@data/personal";
import { MEDIA_QUERIES, TOUCH_HIT_AREA } from "@/constants/theme";
import useBreakpoint from "@hooks/useBreakpoint";
import useMediaQuery from "@hooks/useMediaQuery";
import AnimatedCounter from "@components/ui/AnimatedCounter";
import { CAPTION_STYLE } from "./statsTokens";

interface WideProfileCardProps {
   area: string;
   icon: ReactNode;
   label: string;
   meta?: string;
   href: string;
   linkLabel: string;
   children: ReactNode;
}

/** A platform card that carries numbers and charts. Only its View link is
 *  interactive, so the card itself does not lift or tint on hover. On the
 *  Lantern layer (D-29) it is a stone plate, the platform's name in bone and
 *  View the lilac text action. */
export const WideProfileCard = ({
   area,
   icon,
   label,
   meta,
   href,
   linkLabel,
   children,
}: Readonly<WideProfileCardProps>) => {
   const { isMobile } = useBreakpoint();
   const coarsePointer = useMediaQuery(MEDIA_QUERIES.coarse);

   return (
      <motion.article
         variants={fadeInUp}
         className="lh-plate lh-profile"
         style={{
            gridArea: area,
            padding: isMobile ? "18px 16px" : "22px",
         }}
      >
         <header className="lh-profile-head">
            {icon}
            <h4 className="lh-profile-label">{label}</h4>
            {meta && <span className="lh-profile-meta">{meta}</span>}
            <a
               href={href}
               target="_blank"
               rel="noopener noreferrer"
               aria-label={linkLabel}
               className="lh-card-link lh-profile-view"
            >
               {coarsePointer && (
                  <span aria-hidden="true" style={TOUCH_HIT_AREA} />
               )}
               {getStatsCopy().platforms.link_label}
               <ArrowUpRight size={14} aria-hidden="true" />
            </a>
         </header>
         {children}
      </motion.article>
   );
};

interface MetricsProps {
   items: { value: string; label: string }[];
}

/** A row of counters with captions, three across at every width; numbers
 *  line up along the top even when a caption wraps. */
export const Metrics = ({ items }: Readonly<MetricsProps>) => {
   const { isMobile } = useBreakpoint();

   return (
      <dl
         style={{
            display: "grid",
            // Phones: columns sized to their words, so a label wraps only
            // between words and never splits one ("Contribution / s").
            gridTemplateColumns: isMobile
               ? `repeat(${items.length}, auto)`
               : `repeat(${items.length}, minmax(0, 1fr))`,
            gap: 12,
            margin: 0,
         }}
      >
         {items.map((item) => (
            <div
               key={item.label}
               style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  minWidth: 0,
               }}
            >
               <dt
                  className="lh-metric-label"
                  style={{
                     ...CAPTION_STYLE,
                     order: 1,
                     // Phones: tracking that keeps "Contributions" on one line
                     letterSpacing: isMobile
                        ? "0.02em"
                        : CAPTION_STYLE.letterSpacing,
                     overflowWrap: "normal",
                  }}
               >
                  {item.label}
               </dt>
               <dd
                  className="lh-stat-value"
                  style={{ margin: 0, whiteSpace: "nowrap" }}
               >
                  <AnimatedCounter value={item.value} compact={isMobile} />
               </dd>
            </div>
         ))}
      </dl>
   );
};
