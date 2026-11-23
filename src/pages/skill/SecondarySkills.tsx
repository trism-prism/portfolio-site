import SkillCategory, { type CategoryGlyph } from "./SkillCategory";

interface CategoryEntry {
   key: string;
   label: string;
   glyph: CategoryGlyph;
   items: string[];
}

interface SecondarySkillsProps {
   categories: CategoryEntry[];
}

// The secondary rows: the same rule and wrapped group, with the small chips.
const SecondarySkills = ({ categories }: SecondarySkillsProps) => {
   if (categories.length === 0) return null;

   return (
      <div
         style={{
            marginTop: 56,
            display: "flex",
            flexDirection: "column",
            gap: 40,
         }}
      >
         {categories.map(({ key, label, glyph, items }) => (
            <SkillCategory
               key={key}
               label={label}
               glyph={glyph}
               items={items}
               small
            />
         ))}
      </div>
   );
};

export default SecondarySkills;
