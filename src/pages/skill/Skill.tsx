import { useMemo } from "react";
import { Braces, Database, Layers, Library, Wrench } from "lucide-react";
import { getSkillCategoryLabel, getSkills } from "@data/skills";
import { getSectionCopy } from "@data/sections";
import type { SkillCategoryKey, SkillsData } from "@/types";
import { MAX_WIDTH } from "@/constants/theme";
import PageSection from "@components/layout/PageSection";
import SkillCategory, { type CategoryGlyph } from "./SkillCategory";

// The CV's five Technical Skills groups, in the CV's order (round 33). Labels
// live in skills.json `categories`, shared with the machine view.
const CATEGORY_GLYPHS: Record<SkillCategoryKey, CategoryGlyph> = {
   languages: Braces,
   databases: Database,
   frameworks: Layers,
   libraries: Library,
   developer_tools: Wrench,
};

const Skill = () => {
   const skills: SkillsData = getSkills();
   const { title, subtitle } = getSectionCopy("skills");

   // A category with no skills hides (PLAN-growth §3.3).
   const categories = useMemo(
      () =>
         (Object.keys(CATEGORY_GLYPHS) as SkillCategoryKey[])
            .filter((key) => (skills[key]?.length ?? 0) > 0)
            .map((key) => ({
               key,
               label: getSkillCategoryLabel(key),
               glyph: CATEGORY_GLYPHS[key],
               items: skills[key],
            })),
      [skills],
   );

   return (
      <PageSection id="skills" title={title} subtitle={subtitle}>
         {/* On the Lantern layer (D-29): still, wrapped rows under stone rules. */}
         <div
            className="lh-section"
            style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}
         >
            <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
               {categories.map(({ key, label, glyph, items }) => (
                  <SkillCategory
                     key={key}
                     label={label}
                     glyph={glyph}
                     items={items}
                  />
               ))}
            </div>
         </div>
      </PageSection>
   );
};

export default Skill;
