import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Settings } from "lucide-react";
import { HAS_BUILD_NOTES } from "virtual:section-presence";
import { NAV_SECTIONS } from "@/constants/sections";
import { EASING } from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";
import { getContactOptions } from "@data/contact";
import useMotionPreference from "@hooks/useMotionPreference";
import useWatchPreference from "@hooks/useWatchPreference";
import useAmbience from "@hooks/useAmbience";
import type { WatchMode } from "@hooks/watchPreferenceContext";
import {
   HAS_CUSTOM_MUSIC,
   type AmbienceMode,
   type MusicMode,
} from "@utils/cityAmbience";
import { toggleAnnotations, useAnnotationsOn } from "@utils/annotationsState";
import { setLicensesOpen } from "@utils/licensesState";
import type { MotionPreference } from "@hooks/motionPreferenceContext";

const UI = getUiCopy();
const COPY = UI.settings;

/** The control that opened the menu holding `el`: the one whose
 *  aria-controls names an ancestor (the gear, or the phone menu button). */
const openerOf = (el: HTMLElement) => {
   for (let at = el.parentElement; at; at = at.parentElement) {
      if (!at.id) continue;
      const opener = document.querySelector<HTMLElement>(
         `[aria-controls="${at.id}"]`,
      );
      if (opener) return opener;
   }
   return null;
};
const MODES: MotionPreference[] = ["full", "reduced"];
const WATCHES: WatchMode[] = ["downpour", "twilight"];
const AMBIENCES: AmbienceMode[] = ["off", "on"];
const MUSIC_MODES: MusicMode[] = ["off", "on"];

// Build-time files from scripts/machine-view.js, served beside index.html.
const siteFile = (file: string) => `${import.meta.env.BASE_URL}${file}`;

/** Exact hostname match (a substring check would accept evil.com/cal.com). */
const hostOf = (url: string) => {
   try {
      return new URL(url).hostname;
   } catch {
      return "";
   }
};
const BOOKING = getContactOptions().find(
   (c) => hostOf(c.link) === "cal.com",
)?.link;
const HAS_NEWS = NAV_SECTIONS.some(({ id }) => id === "news");

/**
 * The site's settings (Tristan, 2026-12-01): the motion switch, then the
 * booking link, the build notes (when there are any), llms.txt, the RSS
 * feed (when News is on) and the Licenses window. The gear's dropdown on desks and the drawer's foot
 * on phones both render this list; `onDone` closes whichever holds it.
 */
export const SettingsItems = ({
   onDone,
   compact = false,
}: {
   onDone?: () => void;
   compact?: boolean;
}) => {
   const { preference, setPreference } = useMotionPreference();
   const { watchMode, setWatchMode } = useWatchPreference();
   const { ambience, setAmbience, music, setMusic } = useAmbience();
   const annotationsOn = useAnnotationsOn();
   const link = (href: string, item: { label: string; detail: string }) => (
      <li>
         <a
            className="nav-more-item"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onDone}
         >
            <span className="nav-more-item__label">{item.label}</span>
            <span className="nav-more-item__blurb">{item.detail}</span>
         </a>
      </li>
   );

   return (
      <ul className="lh-settings">
         <li className="lh-settings-motion">
            <span id="settings-motion" className="lh-settings-heading">
               {COPY.motion}
            </span>
            <div
               role="radiogroup"
               aria-labelledby="settings-motion"
               className="lh-settings-modes"
            >
               {MODES.map((mode) => (
                  <button
                     key={mode}
                     type="button"
                     role="radio"
                     aria-checked={preference === mode}
                     className="lh-plate lh-chip lh-filter"
                     onClick={() => setPreference(mode)}
                  >
                     {UI.motion.modes[mode]}
                  </button>
               ))}
            </div>
         </li>
         <li className="lh-settings-motion">
            <span id="settings-watch" className="lh-settings-heading">
               {COPY.watch}
            </span>
            <div
               role="radiogroup"
               aria-labelledby="settings-watch"
               className="lh-settings-modes"
            >
               {WATCHES.map((watch) => (
                  <button
                     key={watch}
                     type="button"
                     role="radio"
                     aria-checked={watchMode === watch}
                     className="lh-plate lh-chip lh-filter"
                     onClick={() => setWatchMode(watch)}
                  >
                     {compact
                        ? COPY.watch_modes_mobile[watch]
                        : COPY.watch_modes[watch]}
                  </button>
               ))}
            </div>
         </li>
         <li className="lh-settings-motion">
            <span id="settings-ambience" className="lh-settings-heading">
               {COPY.ambience}
            </span>
            <div
               role="radiogroup"
               aria-labelledby="settings-ambience"
               className="lh-settings-modes"
            >
               {AMBIENCES.map((mode) => (
                  <button
                     key={mode}
                     type="button"
                     role="radio"
                     aria-checked={ambience === mode}
                     className="lh-plate lh-chip lh-filter"
                     onClick={() => setAmbience(mode)}
                  >
                     {COPY.ambience_modes[mode]}
                  </button>
               ))}
            </div>
         </li>
         {HAS_CUSTOM_MUSIC && (
            <li className="lh-settings-motion">
               <span id="settings-music" className="lh-settings-heading">
                  {COPY.music}
               </span>
               <div
                  role="radiogroup"
                  aria-labelledby="settings-music"
                  className="lh-settings-modes"
               >
                  {MUSIC_MODES.map((mode) => (
                     <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={music === mode}
                        className="lh-plate lh-chip lh-filter"
                        onClick={() => setMusic(mode)}
                     >
                        {COPY.music_modes[mode]}
                     </button>
                  ))}
               </div>
            </li>
         )}
         {BOOKING && link(BOOKING, COPY.items.booking)}
         {HAS_BUILD_NOTES && (
            <li>
               <button
                  type="button"
                  className="nav-more-item"
                  aria-pressed={annotationsOn}
                  onClick={() => {
                     toggleAnnotations();
                     onDone?.();
                  }}
               >
                  <span className="nav-more-item__label">
                     {COPY.items.notes.label}
                  </span>
                  <span className="nav-more-item__blurb">
                     {annotationsOn
                        ? COPY.items.notes.detail_hide
                        : COPY.items.notes.detail_show}
                  </span>
               </button>
            </li>
         )}
         {link(siteFile("llms.txt"), COPY.items.llms)}
         {HAS_NEWS && link(siteFile("rss.xml"), COPY.items.rss)}
         <li>
            <button
               type="button"
               className="nav-more-item"
               aria-haspopup="dialog"
               onClick={(e) => {
                  const from = openerOf(e.currentTarget);
                  onDone?.();
                  setLicensesOpen(true, from);
               }}
            >
               <span className="nav-more-item__label">
                  {COPY.items.licenses.label}
               </span>
               <span className="nav-more-item__blurb">
                  {COPY.items.licenses.detail}
               </span>
            </button>
         </li>
      </ul>
   );
};

const PANEL_TRANSITION = { duration: 0.16, ease: EASING.brisk };
const PANEL_HIDDEN = { opacity: 0, y: -4 };
const PANEL_SHOWN = { opacity: 1, y: 0 };

/**
 * The gear to the right of Contact Me (desks): a disclosure over the
 * settings, styled as the More menu's stone panel. Escape, an outside press
 * or focus leaving it closes it; picking a link closes it too, while the
 * motion switch keeps it open so the change can be seen.
 */
const SettingsMenu = () => {
   const [open, setOpen] = useState(false);
   const wrapRef = useRef<HTMLDivElement>(null);
   const triggerRef = useRef<HTMLButtonElement>(null);
   const panelId = useId();
   const close = useCallback(() => setOpen(false), []);

   useEffect(() => {
      if (!open) return;
      const onPointerDown = (e: PointerEvent) => {
         if (!wrapRef.current?.contains(e.target as Node)) close();
      };
      const onKeyDown = (e: KeyboardEvent) => {
         if (e.key !== "Escape" || e.defaultPrevented) return;
         e.preventDefault();
         close();
         triggerRef.current?.focus();
      };
      const onFocusIn = (e: FocusEvent) => {
         if (!wrapRef.current?.contains(e.target as Node)) close();
      };
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      document.addEventListener("focusin", onFocusIn);
      return () => {
         document.removeEventListener("pointerdown", onPointerDown);
         document.removeEventListener("keydown", onKeyDown);
         document.removeEventListener("focusin", onFocusIn);
      };
   }, [open, close]);

   return (
      <div ref={wrapRef} style={{ position: "relative" }}>
         <button
            ref={triggerRef}
            type="button"
            className="lh-plate lh-icon lh-settings-trigger"
            onClick={() => setOpen((o) => !o)}
            aria-label={UI.nav.settings_label}
            aria-expanded={open}
            aria-controls={panelId}
         >
            <Settings size={18} aria-hidden="true" />
         </button>
         <AnimatePresence>
            {open && (
               <motion.div
                  id={panelId}
                  className="lh-plate lh-menu lh-settings-panel"
                  initial={PANEL_HIDDEN}
                  animate={PANEL_SHOWN}
                  exit={PANEL_HIDDEN}
                  transition={PANEL_TRANSITION}
               >
                  <SettingsItems onDone={close} />
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   );
};

export default SettingsMenu;
