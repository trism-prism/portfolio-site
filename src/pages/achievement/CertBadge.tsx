import { useState } from "react";
import { motion } from "motion/react";
import { EASING } from "@/constants/theme";
import { VIEWPORT_MARGIN } from "@utils/animations";
import { credlyThumb } from "@utils/credlyThumb";
import { fillTemplate } from "@utils/fillTemplate";
import { getSectionCopy } from "@data/sections";
import { newTabLabel } from "@data/ui";
import { badgeArtScale } from "./achievementConstants";
import useNameCut from "./useNameCut";
import "./achievements.css";

const COPY = getSectionCopy("achievements").certifications;

interface CertBadgeProps {
   name: string;
   issuer: string;
   imageUrl: string;
   badgeUrl: string;
   level?: string;
   expiryDate?: string;
   size: number;
   entranceDelay: number;
}

const SESSION_TIME = Date.now();
const EXPIRY_WARNING_DAYS = 90;
const DAY_MS = 86_400_000;
const MAX_STAGGER_S = 0.3;

/* The name label is wider than the image so two mono lines hold a full name. */
const NAME_PAD = 40;

/* On the Lantern layer (D-29) a badge holds still: no float loop and no
   spring on hover (M-4). The name brightens on hover and focus (lantern.css). */

interface ExpiryMeta {
   label: string;
   /** Past, or inside the warning window: read in bone rather than muted. */
   urgent: boolean;
}

/** Expiry text, and whether it's past or close. */
const getExpiryMeta = (expiryDate?: string): ExpiryMeta | null => {
   if (!expiryDate) return null;
   const expiry = new Date(`${expiryDate}T00:00:00Z`);
   const daysUntilExpiry = Math.ceil(
      (expiry.getTime() - SESSION_TIME) / DAY_MS,
   );
   // Format in UTC: the date is UTC midnight, so a local-zone format would
   // roll 1st-of-month expiries back a month for viewers west of UTC.
   const when = expiry.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
   });
   if (daysUntilExpiry < 0) {
      return { label: fillTemplate(COPY.expired, { when }), urgent: true };
   }
   const label = fillTemplate(COPY.expires, { when });
   return { label, urgent: daysUntilExpiry <= EXPIRY_WARNING_DAYS };
};

const CertBadge = ({
   name,
   issuer,
   imageUrl,
   badgeUrl,
   level,
   expiryDate,
   size,
   entranceDelay,
}: CertBadgeProps) => {
   // If the CDN's resized variant fails (transient 5xx / cold cache on newly
   // synced badges), fall back to the original full-size URL once.
   const [useOriginal, setUseOriginal] = useState(false);
   const [nameRef, nameCut] = useNameCut<HTMLSpanElement>();
   const artScale = badgeArtScale("certification", { issuer, name });
   const expiryMeta = getExpiryMeta(expiryDate);
   // aria-label replaces the anchor's content for assistive tech, so the level
   // chip and expiry state rendered inside it must be folded in here.
   const ariaLabel = [
      fillTemplate(COPY.credential, { name }),
      level && fillTemplate(COPY.level, { level }),
      expiryMeta?.label,
   ]
      .filter(Boolean)
      .join(", ");
   return (
      <motion.a
         href={badgeUrl}
         target="_blank"
         rel="noopener noreferrer"
         aria-label={newTabLabel(ariaLabel)}
         initial={{ opacity: 0, y: 24 }}
         whileInView={{ opacity: 1, y: 0 }}
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
         transition={{
            delay: Math.min(entranceDelay, MAX_STAGGER_S),
            duration: 0.5,
            ease: EASING.cinematic,
         }}
         className="lh-badge"
         style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
            textDecoration: "none",
            position: "relative",
         }}
      >
         <div>
            <div
               className="badge-art"
               style={{
                  width: size,
                  height: size,
                  transform: `scale(${artScale})`,
               }}
            >
               <img
                  src={useOriginal ? imageUrl : credlyThumb(imageUrl)}
                  onError={() => setUseOriginal(true)}
                  alt={name}
                  loading="lazy"
                  width={size}
                  height={size}
                  style={{
                     width: size,
                     height: size,
                     objectFit: "contain",
                  }}
               />
            </div>
         </div>

         {/* Cert name + level */}
         <div
            style={{
               display: "flex",
               flexDirection: "column",
               alignItems: "center",
               gap: 4,
               minHeight: expiryMeta ? 58 : 42,
            }}
         >
            <div className="badge-name" style={{ width: size + NAME_PAD }}>
               <span ref={nameRef} className="badge-name__text">
                  {name}
               </span>
               {nameCut && (
                  <span className="badge-name__tip" aria-hidden="true">
                     {name}
                  </span>
               )}
            </div>
            {level && <span className="lh-plate lh-tag">{level}</span>}
            {expiryMeta && (
               <span
                  className={
                     expiryMeta.urgent
                        ? "lh-badge-expiry is-urgent"
                        : "lh-badge-expiry"
                  }
               >
                  {expiryMeta.label}
               </span>
            )}
         </div>
      </motion.a>
   );
};

export default CertBadge;
