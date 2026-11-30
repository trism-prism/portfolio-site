import type { MotionValue } from "motion/react";
import type { SkillIcon } from "@utils/skillIcons";
import { getSkillIcon } from "@utils/skillIcons";
import { getHeroStack } from "@data/skills";

/**
 * Geometry and timing of the floating stack field: HeroStackField's six
 * corner tiles inside the hero, at every width (the page-wide flank layer
 * was removed: D2, prelaunch review). Every table is deterministic, so
 * nothing re-measures on resize and the drift loops never restart. Item i of
 * the ranked hero_stack takes slot i.
 */

/** Corner lane inside the hero; percentages of the hero section. */
export interface HeroStackSlot {
   /** Tile centre, percent of the hero width. */
   x: number;
   /** Tile centre, percent of the hero height. */
   y: number;
   /** Pointer parallax travel at the viewport edge, px; larger reads nearer. */
   depth: number;
   /** One drift cycle, seconds; neighbours never share one. */
   period: number;
   /** Scroll parallax: fraction of the scroll distance the tile slides outward. */
   speed: number;
}

/**
 * Top lane level with the logo on the right and beside "Morton" on the left
 * (the mascot sits on the T, round 4), above the badge (268px wide on a phone);
 * bottom lane beside the socials and scroll hint, clear of the fixed motion
 * control at bottom-left. Scrolling slides each tile towards its own edge
 * and drift only moves a tile up and right, so the clearance to the copy
 * never shrinks.
 */
export const HERO_STACK_SLOTS: readonly HeroStackSlot[] = [
   // Left of "Morton", not level with the logo: the mascot sits on the T
   // there (intro round 4).
   { x: 9, y: 27, depth: 6, period: 11, speed: 0.22 },
   { x: 92, y: 12, depth: 5, period: 12, speed: 0.18 },
   { x: 16, y: 33, depth: 9, period: 13, speed: 0.3 },
   { x: 79, y: 14, depth: 8, period: 10, speed: 0.26 },
   { x: 14, y: 86, depth: 7, period: 14, speed: 0.24 },
   { x: 90, y: 92, depth: 10, period: 9, speed: 0.32 },
];

/** -1 for the left lane, 1 for the right: the way a tile slides on scroll. */
export const laneSign = (slot: HeroStackSlot) => (slot.x < 50 ? -1 : 1);

export const isTopLane = (slot: HeroStackSlot) => slot.y < 50;

/**
 * Top-lane tiles fade out over this much scroll: the nearest sits 34px under
 * the 64px fixed nav on a phone, so it is gone before it slides beneath the
 * bar. The bottom lane has the whole hero to leave sideways.
 */
export const TOP_LANE_FADE = 32;

export interface TileSize {
   tile: number;
   glyph: number;
   radius: number;
}

/** A 32px tile in the hero corners. */
export const TILE_SIZES: Record<"compact", TileSize> = {
   compact: { tile: 32, glyph: 15, radius: 9 },
};

/** Whole-tile alpha: legible, still a step behind the copy. */
export const TILE_OPACITY = 0.85;

/** Tiles fade in once the copy's own stagger has finished (about 1.05s). */
export const ENTER_DELAY = 1;
export const ENTER_DURATION = 0.6;
export const ENTER_RISE = 8;
export const STAGGER_STEP = 0.05;
export const STAGGER_CAP = 0.3;

/* One drift pose as a transform, in the order Motion composes x, y and
   rotate. Every pose lists all three functions so the browser interpolates
   each one on its own, exactly as the separate tracks did. */
const driftPose = (x: number, y: number, rotate: number) =>
   `translateX(${x}px) translateY(${y}px) rotate(${rotate}deg)`;

/**
 * Drift loop: one slow figure that ends on its first frame. A `transform`
 * string, so WAAPI runs it on the compositor instead of the JS frameloop.
 */
export const DRIFT = {
   transform: [driftPose(0, 0, 0), driftPose(5, -12, 2), driftPose(0, 0, 0)],
};
export const DRIFT_TIMES = [0, 0.5, 1];
/* One ease per keyframe segment: WAAPI applies a single ease across the whole
   loop, so only an array keeps each half eased on its own (the cover scenes'
   perSegment helpers do the same). */
export const DRIFT_EASE = DRIFT_TIMES.slice(1).map(() => "easeInOut" as const);
/** Per-tile phase offset so the field never breathes in unison. */
export const DRIFT_STAGGER = 0.7;

export interface HeroStackItem {
   name: string;
   Icon: SkillIcon["Icon"];
   /** The registry's brand colour, as the Skills section paints the glyph. */
   color: string;
}

/*
 * Ranked hero_stack names resolved to glyphs. Misses drop out and repeated
 * glyphs collapse (every grouped AWS string shares one mark), so the two
 * spare names in data cover both cases.
 */
const resolved: HeroStackItem[] = [];
const seenGlyphs = new Set<HeroStackItem["Icon"]>();
for (const name of getHeroStack()) {
   const skill = getSkillIcon(name);
   if (!skill || seenGlyphs.has(skill.Icon)) continue;
   seenGlyphs.add(skill.Icon);
   resolved.push({ name, Icon: skill.Icon, color: skill.color });
}
const heroStackItems: readonly HeroStackItem[] = resolved;

export interface Placement<S> {
   item: HeroStackItem;
   slot: S;
}

/**
 * The MotionValues the field hands each tile: page scroll and the two
 * pointer springs.
 */
export interface FieldValues {
   scrollY: MotionValue<number>;
   pointerX: MotionValue<number>;
   pointerY: MotionValue<number>;
}

/** Slot i takes item i; slots past the last resolved item stay empty. */
export const placeItems = <S>(slots: readonly S[]): Placement<S>[] =>
   slots.flatMap((slot, index) => {
      const item = heroStackItems.at(index);
      return item ? [{ item, slot }] : [];
   });
