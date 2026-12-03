import { Bot, ChartLine, Code } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ServiceKey } from "@/types";
import { LANTERN } from "@/constants/lantern";

/** Title icon per stable services.json `key`. */
export const SERVICE_ICONS: Record<ServiceKey, LucideIcon> = {
   "agent-tooling": Bot,
   "full-stack": Code,
   "data-analysis": ChartLine,
};

/* The scenes' signal colour, one for all of them: the light's lilac (the
   colour of the actions), chosen by Tristan in round 9 over window blue and
   stone only. The scenes add alpha as a hex suffix, so it stays a literal. */
export const SCENE_SIGNAL = LANTERN.lilac;

/* Reduced mode holds each focus-area loop on its clearest active state. */
export const SERVICE_STILL: Record<ServiceKey, number> = {
   "full-stack": 0.72,
   "agent-tooling": 0.88,
   "data-analysis": 0.75,
};

/* Every animation draws on an 80 px canvas. It scales 2.3x in the 200 px art
   column on desktop and 2x in the phone strip, which is sized to show the
   whole canvas. Labels do not grow with it: ServiceAnimation sets their size
   so they render at the project covers' 8 px on every screen. */
export const ART_CANVAS = 80;
export const ART_COLUMN = 200;
export const ART_SCALE_DESKTOP = 2.3;
export const ART_SCALE_COMPACT = 2;
export const ART_STRIP_HEIGHT = ART_CANVAS * ART_SCALE_COMPACT + 16;
export const ART_LABEL_PX = 9;

export const FOCUS_CHANNEL: Record<ServiceKey, string> = {
   "full-stack": "01 / WEB & API",
   "agent-tooling": "02 / AGENTS & RAG",
   "data-analysis": "03 / ETL & STATS",
};

export const FOCUS_PROJECTS: Record<ServiceKey, readonly string[]> = {
   "full-stack": ["kiln", "gengarate", "syncboard"],
   "agent-tooling": [
      "docs-qa-copilot",
      "prism-studio-kit",
      "internship-scout-agent",
   ],
   "data-analysis": ["cfb-upset-study", "tripwire", "heart-disease-prediction"],
};

/* The lead card's canvas is twice as wide, so its scene reads left to right
   across the full-row card and fills the phone strip. */
export const ART_CANVAS_WIDE = 160;
/* The lead card, across the first row: Full-Stack Projects, where upstream
   leads with its own wide scene (Tristan, round 61). */
const WIDE_ART: ReadonlySet<ServiceKey> = new Set(["full-stack"]);
export const isWideArt = (key: ServiceKey) => WIDE_ART.has(key);
export const ART_COLUMN_WIDE = ART_CANVAS_WIDE * ART_SCALE_DESKTOP + 32;
