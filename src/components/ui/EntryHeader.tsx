import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { getOrgLogo } from "@utils/orgLogos";
import { ENTRY_INDENT, LOGO_GAP, LOGO_TILE } from "./entryStyles";

// On the Lantern layer (D-29): a stone logo tile, the org in the display
// face, the role in bone (styles in lantern.css: .lh-org-tile, .lh-org,
// .lh-role, .lh-entry-text). Every organisation currently gets the neutral
// placeholder mark (src/utils/orgLogos.tsx).
const LOGO_SIZE = 30;
const LOGO_MAX_WIDTH = LOGO_TILE - 8;

/** The small label at the end of the name row: employment type, CGPA. A
    small stone tag. */
export const EntryMeta = ({ children }: { children: ReactNode }) => (
   <span className="lh-plate lh-tag">{children}</span>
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
}

/**
 * Logo, name, title and supporting lines: the head of every timeline card.
 */
const EntryHeader = ({
   org,
   title,
   meta,
   lines = [],
   fallbackIcon: Fallback,
   isMobile,
}: Readonly<EntryHeaderProps>) => {
   const indent = isMobile ? 0 : ENTRY_INDENT;

   return (
      <>
         <div style={{ display: "flex", alignItems: "center", gap: LOGO_GAP }}>
            <div
               className="lh-plate lh-org-tile"
               style={{ width: LOGO_TILE, height: LOGO_TILE, flexShrink: 0 }}
            >
               {getOrgLogo(org, LOGO_SIZE, LOGO_MAX_WIDTH) ?? (
                  <Fallback size={20} color="currentColor" aria-hidden="true" />
               )}
            </div>
            <h3
               className="lh-org"
               style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: isMobile ? 20 : 23,
                  lineHeight: 1.25,
               }}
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
               className="lh-role"
               style={{ fontSize: isMobile ? 14 : 15, lineHeight: 1.45 }}
            >
               {title}
            </p>
            {isMobile && meta}
         </div>

         {lines.map((line) => (
            <p
               key={line}
               className="lh-entry-text"
               style={{
                  fontSize: 15,
                  lineHeight: 1.7,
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
