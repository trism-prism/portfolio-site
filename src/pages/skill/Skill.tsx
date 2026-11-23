import { useMemo } from "react";
import {
   BookOpen,
   Bot,
   Braces,
   Brain,
   Cloud,
   Compass,
   Database,
   HeartHandshake,
   PanelsTopLeft,
   Workflow,
   Wrench,
} from "lucide-react";
import { getSkillCategoryLabel, getSkills } from "@data/skills";
import { getSectionCopy } from "@data/sections";
import type { SkillCategoryKey, SkillsData } from "@/types";
import { MAX_WIDTH } from "@/constants/theme";
import PageSection from "@components/layout/PageSection";
import SkillCategory, { type CategoryGlyph } from "./SkillCategory";
import SecondarySkills from "./SecondarySkills";

// Display order leads with the strongest positioning (DevOps/MLOps @ AWS),
// mirroring the hero badge -- not alphabetical, not stack-conventional. Every
// AWS service sits in the one AWS category. Labels live in skills.json
// `categories`, shared with the machine view.
const CATEGORY_GLYPHS: Record<string, CategoryGlyph> = {
   aws: Cloud,
   devops: Workflow,
   ai_ml: Brain,
   ai_tools: Bot,
   languages: Braces,
   backend: Database,
   frontend: PanelsTopLeft,
   tools_platforms: Wrench,
};

// Only the glyph is configured; labels come from skills.json too.
const SECONDARY_GLYPHS: Record<string, CategoryGlyph> = {
   cs_fundamentals: BookOpen,
   soft_skills: HeartHandshake,
   areas_of_interest: Compass,
};

const Skill = () => {
   const skills: SkillsData = getSkills();
   const { title, subtitle } = getSectionCopy("skills");

   const primaryCategories = useMemo(
      () =>
         Object.entries(CATEGORY_GLYPHS)
            .filter(([key]) => key in skills)
            .map(([key, glyph]) => ({
               key,
               label: getSkillCategoryLabel(key as SkillCategoryKey),
               glyph,
               items: skills[key as keyof SkillsData],
            })),
      [skills],
   );

   const secondaryCategories = useMemo(
      () =>
         Object.entries(SECONDARY_GLYPHS)
            .filter(([key]) => key in skills)
            .map(([key, glyph]) => ({
               key,
               label: getSkillCategoryLabel(key as SkillCategoryKey),
               glyph,
               items: skills[key as keyof SkillsData],
            })),
      [skills],
   );

   return (
      <PageSection id="skills" title={title} subtitle={subtitle} lantern>
         {/* On the Lantern layer (D-29): still, wrapped rows under stone rules. */}
         <div
            className="lh-section"
            style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}
         >
            <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
               {primaryCategories.map(({ key, label, glyph, items }) => (
                  <SkillCategory
                     key={key}
                     label={label}
                     glyph={glyph}
                     items={items}
                  />
               ))}
            </div>

            <SecondarySkills categories={secondaryCategories} />
         </div>
      </PageSection>
   );
};

export default Skill;
