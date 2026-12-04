/* Modules a Vite plugin in vite.config.js supplies at build time. */

/* The first-load fields of data/personal.json, ui.json and sections.json,
   as copyShellSlices.ts picks them. */
declare module "virtual:copy-shell" {
   export const personal: import("@data/copyShellSlices").PersonalShell;
   export const ui: import("@data/copyShellSlices").UiShell;
   export const sections: import("@data/copyShellSlices").SectionsShell;
}

/* The content section ids, in page order, that have something to show, and
   whether "How it's built" has notes (scripts/lib/presence.js). */
declare module "virtual:section-presence" {
   export const PRESENT_SECTIONS: readonly string[];
   export const HAS_BUILD_NOTES: boolean;
}
