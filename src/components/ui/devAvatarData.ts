import type { SkillIcon } from "@utils/skillIcons";
import { getSkillIcon } from "@utils/skillIcons";

// Geometry of the 320 px frame. About.tsx scales the whole avatar 0.8 on
// phones, so nothing in here is responsive.
export const AVATAR_SIZE = 320;
export const DISC_DIAMETER = 168;
export const ORBIT_RADIUS = 124;
export const TILE_SIZE = 40;
export const GLYPH_SIZE = 18;

/** One clockwise revolution of the stack ring, in seconds. */
export const ORBIT_PERIOD = 40;

/**
 * The eight tools he actually ships with, clockwise from 12 o'clock. Names
 * are Skills-registry keys so each glyph is the same brand mark the Skills
 * section renders, in its brand colour on a stone plate (D-28, as the hero).
 */
const ORBIT_SKILLS = [
   "AWS",
   "Terraform",
   "GitHub Actions",
   "Docker",
   "Python",
   "Bash",
   "TypeScript",
   "Claude Code",
] as const;

interface OrbitItem {
   name: string;
   Icon: SkillIcon["Icon"];
   /** Degrees clockwise from 12 o'clock. */
   angle: number;
   /** The registry's brand colour. */
   color: string;
}

const ORBIT_STEP = 360 / ORBIT_SKILLS.length;

export const orbitItems: OrbitItem[] = ORBIT_SKILLS.flatMap((name, index) => {
   const skill = getSkillIcon(name);
   if (!skill) return [];
   return [
      { name, Icon: skill.Icon, angle: index * ORBIT_STEP, color: skill.color },
   ];
});

/**
 * Centre of a tile on the orbit track, in frame px (y grows downward).
 * Rounded so the diagonal tiles keep crisp 1 px borders in Reduced mode.
 */
export const orbitPosition = (angle: number) => {
   const rad = (angle * Math.PI) / 180;
   const centre = AVATAR_SIZE / 2;
   return {
      x: Math.round(centre + ORBIT_RADIUS * Math.sin(rad)),
      y: Math.round(centre - ORBIT_RADIUS * Math.cos(rad)),
   };
};
