import {
   useEffect,
   useLayoutEffect,
   useMemo,
   useRef,
   useState,
   type KeyboardEvent,
} from "react";
import { Command } from "cmdk";
import { Search, X } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import { NAV_SECTIONS } from "@/constants/sections";
import { HAS_BUILD_NOTES } from "virtual:section-presence";
import { getContactOptions } from "@data/contact";
import { getSectionCopy } from "@data/sections";
import { getResumeUrl, getSocialProfiles } from "@data/personal";
import { getFeaturedProjects } from "@data/projects";
import { getUiCopy } from "@data/ui";
import useMotionPreference from "@hooks/useMotionPreference";
import useScrollLock from "@hooks/useScrollLock";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { setPaletteOpen } from "@utils/paletteState";
import { toggleAnnotations, useAnnotationsOn } from "@utils/annotationsState";
import { fillTemplate } from "@utils/fillTemplate";
import "./command-palette.css";

/* The site's search, Ctrl/Cmd+K or / (spec 0 and 5.3, answer 10): search
   first. One field, a row of chips (All, Sections, Projects, Actions), then
   the grouped results in one column with a cyan pointer on the chosen row,
   and on desks a strip that previews it and a line of key hints for fine
   pointers. Phones get a sheet hung from the top of the visual viewport, as
   tall as the keyboard leaves. Copy is the site's own, plain. cmdk keeps the
   dialog, focus and ↑/↓; the matching is done here. */

const UI = getUiCopy();
const COPY = UI.palette;
const ROWS = COPY.rows;

const close = () => setPaletteOpen(false);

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

const openExternal = (url: string) => {
   globalThis.open(url, "_blank", "noopener,noreferrer");
   close();
};

interface Entry {
   id: string;
   label: string;
   detail: string;
   /** The right-aligned metadata tag ("Section 02"), where the spec names one. */
   tag?: string;
   keywords: string[];
   onSelect: () => void;
}

type ChipId = "all" | "sections" | "projects" | "actions";
const CHIPS: ChipId[] = ["all", "sections", "projects", "actions"];
/** The lists each chip shows (spec 5.3); All shows every list. */
const CHIP_LISTS: Record<Exclude<ChipId, "all">, string[]> = {
   sections: ["go"],
   projects: ["projects"],
   actions: ["actions"],
};

interface List {
   id: string;
   heading: string;
   entries: Entry[];
}

const words = (text: string) => text.split(/\s+/).filter(Boolean);

const wordsOf = (text: string) =>
   text
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean);

/** How well an entry matches: every typed word must start a word of its
 *  name or keywords (no scattered letters, so "rss" finds the RSS feed and
 *  not "Projects"). Starting the name scores highest, then a word of the
 *  name, then a keyword; 0 is no match. */
const scoreEntry = (entry: Entry, search: string) => {
   const typed = wordsOf(search);
   const name = wordsOf(entry.label);
   const keys = entry.keywords.flatMap(wordsOf);
   let score = 0;
   for (const word of typed) {
      if (name[0]?.startsWith(word)) score += 3;
      else if (name.some((w) => w.startsWith(word))) score += 2;
      else if (keys.some((w) => w.startsWith(word))) score += 1;
      else return 0;
   }
   return score;
};

/** One list's matches for a search, best first, in list order on a tie. */
const matchesIn = (list: List, search: string) =>
   list.entries
      .map((entry) => ({ entry, score: scoreEntry(entry, search) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);

const EntryRow = ({ entry }: { entry: Entry }) => (
   <Command.Item
      value={entry.id}
      onSelect={entry.onSelect}
      aria-describedby="palette-detail"
      className="palette-item lh-window-entry"
   >
      <span className="lh-window-pointer" aria-hidden="true" />
      <span className="palette-label">{entry.label}</span>
      {/* Its row is named by its label; the tag repeats the section's
          number, which the description already says. */}
      {entry.tag && (
         <span className="lh-window-tag" aria-hidden="true">
            {entry.tag}
         </span>
      )}
   </Command.Item>
);

const CommandPalette = ({ open }: { open: boolean }) => {
   const { navigateToSection } = useSectionNavigation();
   const { preference, setPreference } = useMotionPreference();
   const { isMobile } = useBreakpoint();
   // Holds the page still behind the window; the results scroll themselves
   // (data-lenis-prevent), since a stopped Lenis cancels every other wheel.
   useScrollLock(open);
   const annotationsOn = useAnnotationsOn();
   const inputRef = useRef<HTMLInputElement>(null);
   const entriesRef = useRef<HTMLDivElement>(null);
   const [search, setSearch] = useState("");
   const [chip, setChip] = useState<ChipId>("all");
   const [selected, setSelected] = useState("");
   // The window stays mounted once loaded: each opening starts on All with
   // an empty field.
   const [wasOpen, setWasOpen] = useState(open);
   if (open !== wasOpen) {
      setWasOpen(open);
      if (open) {
         setSearch("");
         setChip("all");
         setSelected("");
      }
   }

   // Phones (answer 10): the sheet hangs from the top of the visual viewport
   // and is as tall as what the on-screen keyboard leaves (--vvh).
   useEffect(() => {
      const vv = globalThis.visualViewport;
      if (!open || !vv) return;
      const root = document.documentElement;
      const set = () => root.style.setProperty("--vvh", `${vv.height}px`);
      set();
      vv.addEventListener("resize", set);
      return () => {
         vv.removeEventListener("resize", set);
         root.style.removeProperty("--vvh");
      };
   }, [open]);

   const lists = useMemo<List[]>(() => {
      const booking = getContactOptions().find(
         (c) => hostOf(c.link) === "cal.com",
      )?.link;
      const go = (id: string) => {
         close();
         navigateToSection(id);
      };
      const fixed = (
         id: "cv" | "booking" | "llms" | "rss",
         onSelect: () => void,
      ): Entry => ({
         id,
         label: ROWS[id].label,
         detail: ROWS[id].detail,
         keywords: words(ROWS[id].keywords),
         onSelect,
      });
      const nextMode = preference === "reduced" ? "full" : "reduced";

      const sections: Entry[] = NAV_SECTIONS.map(({ id, label }, index) => {
         const number = String(index + 1).padStart(2, "0");
         return {
            id: `section-${id}`,
            label,
            detail: fillTemplate(ROWS.section.detail, {
               number,
               subtitle: getSectionCopy(id).subtitle,
            }),
            tag: fillTemplate(COPY.section_tag, { number }),
            keywords: words(fillTemplate(ROWS.section.keywords, { id, label })),
            onSelect: () => go(id),
         };
      });

      // Actions & Settings (spec 5.3): the one-entry lists folded together.
      const actions: Entry[] = [
         fixed("cv", () => openExternal(getResumeUrl())),
         ...(booking ? [fixed("booking", () => openExternal(booking))] : []),
         {
            id: "motion",
            // The live setting, as the switch says it ("Motion: Full").
            label: fillTemplate(UI.motion.chip, {
               mode: UI.motion.modes[preference],
            }),
            detail: fillTemplate(ROWS.motion.detail, {
               mode: UI.motion.modes[preference].toLowerCase(),
            }),
            keywords: words(ROWS.motion.keywords),
            onSelect: () => {
               setPreference(nextMode);
               close();
            },
         },
         ...(HAS_BUILD_NOTES
            ? [
                 {
                    id: "notes",
                    label: ROWS.notes.label,
                    detail: annotationsOn
                       ? ROWS.notes.detail_hide
                       : ROWS.notes.detail_show,
                    keywords: words(ROWS.notes.keywords),
                    onSelect: () => {
                       toggleAnnotations();
                       close();
                    },
                 },
              ]
            : []),
         fixed("llms", () => openExternal(siteFile("llms.txt"))),
         // the RSS feed carries News, so it goes with the section
         ...(NAV_SECTIONS.some(({ id }) => id === "news")
            ? [fixed("rss", () => openExternal(siteFile("rss.xml")))]
            : []),
      ];

      const projects: Entry[] = getFeaturedProjects()
         .flatMap((project) =>
            project.github ? [{ ...project, github: project.github }] : [],
         )
         .map((project) => ({
            id: `project-${project.slug}`,
            label: project.title,
            detail: ROWS.project.detail,
            keywords: words(
               fillTemplate(ROWS.project.keywords, { title: project.title }),
            ),
            onSelect: () => openExternal(project.github),
         }));

      const profiles: Entry[] = getSocialProfiles().map((profile) => ({
         id: `profile-${profile.id}`,
         label: profile.name,
         detail: fillTemplate(ROWS.profile.detail, {
            host: profile.link.replace(/^https?:\/\/(www\.)?/, ""),
         }),
         keywords: words(
            fillTemplate(ROWS.profile.keywords, { name: profile.name }),
         ),
         onSelect: () => openExternal(profile.link),
      }));

      return [
         { id: "go", heading: COPY.groups.go, entries: sections },
         { id: "projects", heading: COPY.groups.projects, entries: projects },
         { id: "actions", heading: COPY.groups.actions, entries: actions },
         { id: "profiles", heading: COPY.groups.profiles, entries: profiles },
      ].filter((list) => list.entries.length > 0);
   }, [annotationsOn, navigateToSection, preference, setPreference]);

   const searching = search.trim().length > 0;
   const inChip = useMemo(
      () =>
         chip === "all"
            ? lists
            : lists.filter((list) => CHIP_LISTS[chip].includes(list.id)),
      [chip, lists],
   );

   // Browsing: every list in the chip, in order. Typing: the lists with
   // matches, best list first, best match first.
   const groups = useMemo(
      () =>
         searching
            ? inChip
                 .map((list) => ({ list, matches: matchesIn(list, search) }))
                 .filter(({ matches }) => matches.length > 0)
                 .sort((a, b) => b.matches[0].score - a.matches[0].score)
                 .map(({ list, matches }) => ({
                    ...list,
                    entries: matches.map(({ entry }) => entry),
                 }))
            : inChip,
      [inChip, search, searching],
   );

   const shown = groups.flatMap((list) => list.entries);
   const chosen = shown.find((entry) => entry.id === selected) ?? shown[0];
   const empty = searching && shown.length === 0;

   // A new search or chip starts at the top, where its first entry is chosen.
   useLayoutEffect(() => {
      if (entriesRef.current) entriesRef.current.scrollTop = 0;
   }, [search, chip]);

   const pickChip = (next: ChipId) => {
      setChip(next);
      setSelected("");
   };

   // While browsing, ←/→ step through the chips; while typing they stay with
   // the caret.
   const onKeyDown = (event: KeyboardEvent) => {
      if (searching) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const at = CHIPS.indexOf(chip);
      const step = event.key === "ArrowRight" ? 1 : -1;
      pickChip(CHIPS[(at + step + CHIPS.length) % CHIPS.length]);
   };

   // Phones: a scroll that starts in the results puts the keyboard away, so
   // the sheet grows to the foot of the screen (answer 10).
   const onResultsTouch = () => {
      if (isMobile && document.activeElement === inputRef.current)
         inputRef.current?.blur();
   };

   const clear = () => {
      setSearch("");
      inputRef.current?.focus();
   };

   return (
      <Command.Dialog
         open={open}
         onOpenChange={setPaletteOpen}
         label={COPY.label}
         overlayClassName="palette-overlay lh-scrim"
         contentClassName={`palette lh-plate lh-palette lh-ticks${isMobile ? " is-phone" : ""}`}
         value={chosen?.id ?? ""}
         onValueChange={setSelected}
         shouldFilter={false}
         onKeyDown={onKeyDown}
         loop
      >
         <div className="lh-window">
            {isMobile && <div className="palette-pill" aria-hidden="true" />}
            <div className="palette-field lh-window-field">
               {isMobile ? (
                  <Search
                     size={18}
                     aria-hidden="true"
                     className="lh-window-q"
                  />
               ) : (
                  <span className="lh-window-caret" aria-hidden="true">
                     &gt;
                  </span>
               )}
               <Command.Input
                  ref={inputRef}
                  value={search}
                  onValueChange={setSearch}
                  placeholder={COPY.placeholder}
                  className="palette-input"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
               />
               {searching && (
                  <button
                     type="button"
                     className="lh-window-clear"
                     onClick={clear}
                     aria-label={COPY.clear}
                  >
                     <X size={16} aria-hidden="true" />
                  </button>
               )}
               <button
                  type="button"
                  className="lh-plate lh-icon palette-close"
                  onClick={close}
                  aria-label={COPY.keys.close}
               >
                  <X size={18} aria-hidden="true" />
               </button>
            </div>
            {/* The chips (spec 5.3): one row; on phones it folds away as soon
                as something is typed, so the matches get the room. */}
            {!(isMobile && searching) && (
               <div className="palette-chips" role="group">
                  {CHIPS.map((id) => (
                     <button
                        key={id}
                        type="button"
                        tabIndex={-1}
                        aria-pressed={chip === id}
                        className="lh-plate lh-filter palette-chip"
                        onClick={() => {
                           pickChip(id);
                           inputRef.current?.focus();
                        }}
                     >
                        {COPY.chips[id]}
                     </button>
                  ))}
               </div>
            )}
            <Command.List
               ref={entriesRef}
               className="palette-list lh-window-entries"
               data-lenis-prevent
               onTouchStart={onResultsTouch}
            >
               {empty ? (
                  <div className="palette-empty">
                     <p>{COPY.empty}</p>
                     <button
                        type="button"
                        className="lh-plate lh-chip"
                        onClick={clear}
                     >
                        {COPY.clear}
                     </button>
                  </div>
               ) : (
                  groups.map((list) => (
                     <Command.Group
                        key={list.id}
                        heading={list.heading}
                        className="palette-group lh-window-group"
                     >
                        {list.entries.map((entry) => (
                           <EntryRow key={entry.id} entry={entry} />
                        ))}
                     </Command.Group>
                  ))
               )}
            </Command.List>
            {/* Desks: the chosen entry's title and line; gone on no match. */}
            {!isMobile && !empty && (
               <div
                  id="palette-detail"
                  className="palette-detail lh-window-detail"
               >
                  {chosen && (
                     <>
                        <span className="lh-window-detail-title">
                           {chosen.label}
                        </span>
                        <span>{chosen.detail}</span>
                     </>
                  )}
               </div>
            )}
         </div>
         {!isMobile && (
            <div className="palette-keys lh-window-keys" aria-hidden="true">
               <span>{COPY.keys.choose}</span>
               <span>{COPY.keys.open}</span>
               <span>{COPY.keys.close}</span>
            </div>
         )}
      </Command.Dialog>
   );
};

export default CommandPalette;
