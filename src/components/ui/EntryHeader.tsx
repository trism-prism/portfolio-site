import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { SKY, TEXT_PRIMARY } from "@/constants/theme";
import { getOrgLogo } from "@utils/orgLogos";
import { ENTRY_INDENT, ENTRY_TEXT, LOGO_GAP, LOGO_TILE } from "./entryStyles";

// The flat dark tile of the floating stack tiles: one fill step above the
// card and a hairline edge, the mark in its own colours. Every organisation
// currently gets the neutral placeholder mark (src/utils/orgLogos.tsx).
const LOGO_SIZE = 30;
const LOGO_MAX_WIDTH = LOGO_TILE - 8;

const TILE: CSSProperties = {
   width: LOGO_TILE,
   height: LOGO_TILE,
   borderRadius: 12,
   background: "rgb(var(--ch-white) / 0.04)",
   border: "1px solid rgb(var(--ch-white) / 0.08)",
   display: "flex",
   alignItems: "center",
   justifyContent: "center",
   flexShrink: 0,
};
const META: CSSProperties = {
   fontSize: 11,
   padding: "2px 8px",
   whiteSpace: "nowrap",
};

/** The small label at the end of the name row: employment type, CGPA. On
    the Lantern layer it is a small stone tag. */
export const EntryMeta = ({ children, lantern = false }: { children: ReactNode; lantern?: boolean }) =>
   lantern ? (
      <span className="lh-plate lh-tag">{children}</span>
   ) : (
      <span className="tag tag-purple" style={META}>
         {children}
      </span>
   );

interface EntryHeaderProps {
   /** Company, body or school; also picks the logo. */
   org: string;
   /** Role or degree. */
   title: string;
   /** An EntryMeta: right of the name on desktop, under the title on phones. */
   meta?: ReactNode;
   /** Supporting lines under the title (a summary, a department, a board). */
   lines?: string[];
   /** Shown in the tile when the org has no registered logo. */
   fallbackIcon: LucideIcon;
   isMobile: boolean;
   /** On the Lantern layer (D-29): a stone logo tile, the org in the display
       face, the role in bone. */
   lantern?: boolean;
}

/**
 * Logo, name, title and supporting lines: the head of every timeline card,
 * on the project cards' type scale (20px title, 14px summary).
 */
const EntryHeader = ({
   org,
   title,
   meta,
   lines = [],
   fallbackIcon: Fallback,
   isMobile,
   lantern = false,
}: Readonly<EntryHeaderProps>) => {
   const indent = isMobile ? 0 : ENTRY_INDENT;

   return (
      <>
         <div style={{ display: "flex", alignItems: "center", gap: LOGO_GAP }}>
            <div
               className={lantern ? "lh-plate lh-org-tile" : undefined}
               style={lantern ? { width: LOGO_TILE, height: LOGO_TILE, flexShrink: 0 } : TILE}
            >
               {getOrgLogo(org, LOGO_SIZE, LOGO_MAX_WIDTH) ?? (
                  <Fallback size={20} color={lantern ? "currentColor" : SKY} aria-hidden="true" />
               )}
            </div>
            <h3
               className={lantern ? "lh-org" : undefined}
               style={
                  lantern
                     ? { flex: 1, minWidth: 0, fontSize: isMobile ? 20 : 23, lineHeight: 1.25 }
                     : {
                          flex: 1,
                          minWidth: 0,
                          fontSize: isMobile ? 18 : 20,
                          fontWeight: 700,
                          lineHeight: 1.3,
                          letterSpacing: "-0.02em",
                          color: TEXT_PRIMARY,
                       }
               }
            >
               {org}
            </h3>
            {!isMobile && meta}
         </div>

         {/* Phones: the label follows the title and drops to its own row when
             both do not fit, so the title never breaks early to make room
             (an inline label pulls the title's last word down with it). */}
         <div
            style={{
               display: "flex",
               flexWrap: "wrap",
               alignItems: "center",
               columnGap: 8,
               rowGap: 6,
               marginTop: isMobile ? 10 : 4,
               marginLeft: indent,
            }}
         >
            <p
               className={lantern ? "lh-role" : undefined}
               style={{
                  color: lantern ? undefined : SKY,
                  fontWeight: lantern ? undefined : 600,
                  fontSize: isMobile ? 14 : 15,
                  lineHeight: 1.45,
               }}
            >
               {title}
            </p>
            {isMobile && meta}
         </div>

         {lines.map((line) => (
            <p
               key={line}
               className={lantern ? "lh-entry-text" : undefined}
               style={{
                  ...ENTRY_TEXT,
                  color: lantern ? undefined : ENTRY_TEXT.color,
                  fontSize: lantern ? 15 : ENTRY_TEXT.fontSize,
                  marginTop: 8,
                  marginLeft: indent,
               }}
            >
               {line}
            </p>
         ))}
      </>
   );
};

export default EntryHeader;
