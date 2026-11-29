import {
   useLayoutEffect,
   useMemo,
   useRef,
   useState,
   type CSSProperties,
   type KeyboardEvent,
} from "react";
import { Command } from "cmdk";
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

/* The site's search, Ctrl/Cmd+K (D-29: the command window, rounds 15 to 18).
   A classic game menu on the Lantern layer: the lists on the left, their
   entries on the right, a prism pointer on the chosen entry and a box that
   describes it. Typing searches every list at once and shows the matches
   under their list's name, so a section and the things in it read apart.
   Names are the site's own (T-4): one or two words, or the name the same
   thing has elsewhere on the site. cmdk keeps the dialog, focus and ↑/↓;
   the matching and the layout are done here so each list's count is known. */

const UI = getUiCopy();
const COPY = UI.palette;
const ROWS = COPY.rows;

/** Lists longer than this take two columns where they fit. */
const GRID_FROM = 6;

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
   keywords: string[];
   onSelect: () => void;
}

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

/** Rows for a column-major grid: top to bottom, then left to right. */
const rowsFor = (count: number) =>
   ({ "--rows": Math.ceil(count / 2) }) as CSSProperties;

interface EntryRowProps {
   entry: Entry;
}

const EntryRow = ({ entry }: EntryRowProps) => (
   <Command.Item
      value={entry.id}
      onSelect={entry.onSelect}
      aria-describedby="palette-detail"
      className="palette-item lh-window-entry"
   >
      <span className="lh-window-pointer" aria-hidden="true" />
      <span className="palette-label">{entry.label}</span>
   </Command.Item>
);

const CommandPalette = ({ open }: { open: boolean }) => {
   const { navigateToSection } = useSectionNavigation();
   const { preference, setPreference } = useMotionPreference();
   // Holds the page still behind the window; the entries scroll themselves
   // (data-lenis-prevent), since a stopped Lenis cancels every other wheel.
   useScrollLock(open);
   const annotationsOn = useAnnotationsOn();
   const inputRef = useRef<HTMLInputElement>(null);
   const entriesRef = useRef<HTMLDivElement>(null);
   const [search, setSearch] = useState("");
   const [listIndex, setListIndex] = useState(0);
   const [selected, setSelected] = useState("");
   // The window stays mounted once loaded: each opening starts on the first
   // list with an empty field.
   const [wasOpen, setWasOpen] = useState(open);
   if (open !== wasOpen) {
      setWasOpen(open);
      if (open) {
         setSearch("");
         setListIndex(0);
         setSelected("");
      }
   }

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

      const sections: Entry[] = NAV_SECTIONS.map(({ id, label }, index) => ({
         id: `section-${id}`,
         label,
         detail: fillTemplate(ROWS.section.detail, {
            number: String(index + 1).padStart(2, "0"),
            subtitle: getSectionCopy(id).subtitle,
         }),
         keywords: words(fillTemplate(ROWS.section.keywords, { id, label })),
         onSelect: () => go(id),
      }));

      const shortcuts: Entry[] = [
         fixed("cv", () => openExternal(getResumeUrl())),
         ...(booking ? [fixed("booking", () => openExternal(booking))] : []),
      ];

      const settings: Entry[] = [
         {
            id: "motion",
            // The motion switch's own name ("Reduced motion"), for the mode
            // it switches to.
            label: fillTemplate(UI.motion.button, {
               mode: UI.motion.modes[nextMode],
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
      ];

      const feeds: Entry[] = [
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
         {
            id: "shortcuts",
            heading: COPY.groups.shortcuts,
            entries: shortcuts,
         },
         { id: "settings", heading: COPY.groups.settings, entries: settings },
         { id: "feeds", heading: COPY.groups.feeds, entries: feeds },
         { id: "projects", heading: COPY.groups.projects, entries: projects },
         { id: "profiles", heading: COPY.groups.profiles, entries: profiles },
      ].filter((list) => list.entries.length > 0);
   }, [annotationsOn, navigateToSection, preference, setPreference]);

   const searching = search.trim().length > 0;
   const active = lists[Math.min(listIndex, lists.length - 1)];

   // While typing: each list with matches, best list first, best match first.
   const found = useMemo(
      () =>
         searching
            ? lists
                 .map((list) => ({ list, matches: matchesIn(list, search) }))
                 .filter(({ matches }) => matches.length > 0)
                 .sort((a, b) => b.matches[0].score - a.matches[0].score)
                 .map(({ list, matches }) => ({
                    ...list,
                    entries: matches.map(({ entry }) => entry),
                 }))
            : [],
      [lists, search, searching],
   );

   const shown = searching
      ? found.flatMap((list) => list.entries)
      : active.entries;
   const chosen = shown.find((entry) => entry.id === selected) ?? shown[0];

   // A new search or list starts at the top, where its first entry is chosen.
   useLayoutEffect(() => {
      if (entriesRef.current) entriesRef.current.scrollTop = 0;
   }, [search, listIndex]);

   const showList = (index: number) => {
      const next = (index + lists.length) % lists.length;
      setListIndex(next);
      setSearch("");
      setSelected(lists[next].entries[0].id);
   };

   /* ↑/↓ follow the entries in reading order (cmdk's own): down a column,
      then on to the top of the next. While browsing, ←/→ jump to the same
      row in the other column, and past the edge to the previous or next
      list; in one column they switch lists. While typing they stay with the
      caret. */
   const onKeyDown = (event: KeyboardEvent) => {
      if (searching) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const right = event.key === "ArrowRight";
      const items = [
         ...(entriesRef.current?.querySelectorAll<HTMLElement>("[cmdk-item]") ??
            []),
      ];
      const at = items.findIndex(
         (item) => item.getAttribute("data-value") === chosen?.id,
      );
      const twoColumns = items.some(
         (item) =>
            item.offsetWidth > 0 && item.offsetLeft !== items[0].offsetLeft,
      );
      if (twoColumns && at >= 0) {
         const rows = Math.ceil(items.length / 2);
         const target = items[right ? at + rows : at - rows];
         const sameSide = right ? at < rows : at >= rows;
         if (sameSide && target) {
            setSelected(target.getAttribute("data-value") ?? "");
            target.scrollIntoView({ block: "nearest" });
            return;
         }
      }
      showList(listIndex + (right ? 1 : -1));
   };

   return (
      <Command.Dialog
         open={open}
         onOpenChange={setPaletteOpen}
         label={COPY.label}
         // On the Lantern layer (D-29): a stone plate over the night's ink.
         overlayClassName="palette-overlay lh-scrim"
         contentClassName="palette lh-plate lh-palette"
         value={chosen?.id ?? ""}
         onValueChange={setSelected}
         shouldFilter={false}
         onKeyDown={onKeyDown}
         loop
      >
         <div className="lh-window">
            <div className="palette-field lh-window-field">
               <span className="lh-window-caret" aria-hidden="true">
                  ›
               </span>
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
               <kbd className="palette-kbd lh-window-key">{COPY.close_key}</kbd>
            </div>
            <div className="palette-body">
               <div className="palette-lists lh-window-lists">
                  {lists.map((list, index) => {
                     const on = !searching && list === active;
                     return (
                        <button
                           key={list.id}
                           type="button"
                           // The arrow keys move between lists; the field keeps focus.
                           tabIndex={-1}
                           aria-pressed={on}
                           className={`lh-window-list${on ? " is-on" : ""}`}
                           onClick={() => {
                              showList(index);
                              inputRef.current?.focus();
                           }}
                        >
                           <span
                              className="lh-window-pointer"
                              aria-hidden="true"
                           />
                           {list.heading}
                        </button>
                     );
                  })}
               </div>
               <Command.List
                  ref={entriesRef}
                  className="palette-list lh-window-entries"
                  data-lenis-prevent
               >
                  {searching && found.length === 0 && (
                     <div className="palette-empty">{COPY.empty}</div>
                  )}
                  {searching ? (
                     found.map((list) => (
                        <Command.Group
                           key={list.id}
                           heading={list.heading}
                           className="palette-group lh-window-group"
                        >
                           <div
                              className="palette-grid"
                              data-many={
                                 list.entries.length > GRID_FROM || undefined
                              }
                              style={rowsFor(list.entries.length)}
                           >
                              {list.entries.map((entry) => (
                                 <EntryRow key={entry.id} entry={entry} />
                              ))}
                           </div>
                        </Command.Group>
                     ))
                  ) : (
                     <div
                        className="palette-grid"
                        data-many={
                           active.entries.length > GRID_FROM || undefined
                        }
                        style={rowsFor(active.entries.length)}
                     >
                        {active.entries.map((entry) => (
                           <EntryRow key={entry.id} entry={entry} />
                        ))}
                     </div>
                  )}
               </Command.List>
            </div>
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
         </div>
         <div className="palette-keys lh-window-keys" aria-hidden="true">
            {!searching && <span>{COPY.keys.lists}</span>}
            <span>{COPY.keys.choose}</span>
            <span>{COPY.keys.open}</span>
            <span>{COPY.keys.close}</span>
         </div>
      </Command.Dialog>
   );
};

export default CommandPalette;
