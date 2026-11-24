import { useState } from "react";
import type { LearningBadge } from "@/types";
import { credlyThumb } from "@utils/credlyThumb";
import { fillTemplate } from "@utils/fillTemplate";
import { getSectionCopy } from "@data/sections";
import { newTabLabel } from "@data/ui";
import { badgeArtScale } from "./achievementConstants";
import useNameCut from "./useNameCut";
import "./achievements.css";

const CREDENTIAL = getSectionCopy("achievements").certifications.credential;

interface RailBadgeProps {
   badge: LearningBadge;
   size: number;
}

/* Extra width under the image so the mono name gets two full lines. */
const NAME_PAD = 44;

/**
 * A learning badge: the same link, alt text and Credly thumbnail as
 * CertBadge. On the Lantern layer (D-29) the badges sit still in a wrapped
 * grid (no rail: M-4 has no marquees) and don't spring on hover.
 */
const RailBadge = ({ badge, size }: RailBadgeProps) => {
   // If the CDN's resized variant fails (transient 5xx / cold cache on newly
   // synced badges), fall back to the original full-size URL once.
   const [useOriginal, setUseOriginal] = useState(false);
   const [nameRef, nameCut] = useNameCut<HTMLSpanElement>();
   const artScale = badgeArtScale("badge", badge);

   return (
      <a
         href={badge.badgeUrl}
         target="_blank"
         rel="noopener noreferrer"
         aria-label={newTabLabel(
            fillTemplate(CREDENTIAL, { name: badge.name }),
         )}
         className="lh-badge"
         style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            width: size + NAME_PAD,
            flexShrink: 0,
            textDecoration: "none",
         }}
      >
         <div
            className="badge-art"
            style={{
               width: size,
               height: size,
               transform: `scale(${artScale})`,
            }}
         >
            <img
               src={useOriginal ? badge.imageUrl : credlyThumb(badge.imageUrl)}
               onError={() => setUseOriginal(true)}
               alt={badge.name}
               loading="lazy"
               width={size}
               height={size}
               style={{ width: size, height: size, objectFit: "contain" }}
            />
         </div>
         <div className="badge-name" style={{ width: size + NAME_PAD }}>
            <span ref={nameRef} className="badge-name__text">
               {badge.name}
            </span>
            {nameCut && (
               <span className="badge-name__tip" aria-hidden="true">
                  {badge.name}
               </span>
            )}
         </div>
      </a>
   );
};

export default RailBadge;
