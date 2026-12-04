import type { CSSProperties } from "react";

/* On the Lantern layer (D-29): chips as small stone tags under a
   sentence-case mono caption, bullets with square muted markers (styles in
   lantern.css: .lh-tags, .lh-tags-label, .lh-tag, .lh-bullets). */

interface EntryChipsProps {
   items: string[];
   style?: CSSProperties;
}

/** Skill or coursework chips: small stone tags. */
const EntryChips = ({ items, style }: Readonly<EntryChipsProps>) => (
   <div className="lh-tags" style={style}>
      {items.map((item) => (
         <span key={item} className="lh-plate lh-tag">
            {item}
         </span>
      ))}
   </div>
);

interface EntryChipListProps {
   /** Caption above the chips ("Skills", "Coursework"). */
   label: string;
   items: string[];
   /** The right column of a desktop card: padded like the card body. */
   padded: boolean;
}

/** A captioned chip list: the right column of a card that has no art. */
export const EntryChipList = ({
   label,
   items,
   padded,
}: Readonly<EntryChipListProps>) => (
   <div style={padded ? { padding: 24 } : undefined}>
      <p className="lh-tags-label">{label}</p>
      <EntryChips items={items} />
   </div>
);

interface EntryBulletsProps {
   items: string[];
}

/** The bullets inside a card's disclosure. */
export const EntryBullets = ({ items }: Readonly<EntryBulletsProps>) => (
   <ul
      className="lh-bullets"
      style={{ display: "flex", flexDirection: "column", gap: 6 }}
   >
      {items.map((item) => (
         <li key={item}>{item}</li>
      ))}
   </ul>
);
