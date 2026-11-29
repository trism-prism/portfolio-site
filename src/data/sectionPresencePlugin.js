import { readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizePath } from "vite";
import { contentDir } from "../../scripts/lib/data-files.js";
import {
   SECTION_CONTENT,
   hasBuildNotes,
   presentSectionIds,
} from "../../scripts/lib/presence.js";

/* Build-time list of the content sections that have something to show
   (scripts/lib/presence.js), served as virtual:section-presence. Counting
   happens here so the first load never ships the data files just to count
   them. src/constants/sections.ts filters the page order by it. It also says
   whether there are any "How it's built" notes, for the nav and the search.
   Registered in vite.config.js. */

const MODULE_ID = "virtual:section-presence";
const RESOLVED_ID = `\0${MODULE_ID}`;
const FILES = [
   "experience",
   "education",
   "skills",
   "projects",
   "achievements",
   "services",
   "news",
   "sections",
   "annotations",
];

export default function sectionPresence() {
   let dataDir = "";
   const fileOf = (name) => join(dataDir, `${name}.json`);
   return {
      name: "section-presence",
      configResolved(config) {
         dataDir = contentDir(config.root);
      },
      resolveId(id) {
         if (id === MODULE_ID) return RESOLVED_ID;
      },
      load(id) {
         if (id !== RESOLVED_ID) return;
         const data = {};
         for (const name of FILES) {
            this.addWatchFile(fileOf(name));
            data[name] = JSON.parse(readFileSync(fileOf(name), "utf8"));
         }
         const present = presentSectionIds(Object.keys(SECTION_CONTENT), data);
         return [
            `export const PRESENT_SECTIONS = ${JSON.stringify(present)};`,
            `export const HAS_BUILD_NOTES = ${hasBuildNotes(data.annotations)};`,
         ].join("\n");
      },
      handleHotUpdate({ file, server }) {
         if (!FILES.some((name) => normalizePath(fileOf(name)) === file))
            return;
         const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
         if (mod) server.moduleGraph.invalidateModule(mod);
      },
   };
}
