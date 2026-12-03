import {
   useEffect,
   useMemo,
   useRef,
   useState,
   type KeyboardEvent,
   type ReactNode,
} from "react";
import { Command } from "cmdk";
import { Search, X } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import { NAV_SECTIONS } from "@/constants/sections";
import { getSectionCopy } from "@data/sections";
import { getAllProjects } from "@data/projects";
import { getSkillCategoryLabel, getSkills } from "@data/skills";
import { getUiCopy } from "@data/ui";
import useScrollLock from "@hooks/useScrollLock";
import useSectionNavigation from "@hooks/useSectionNavigation";
import type { SkillCategoryKey } from "@/types";
import { setPaletteOpen } from "@utils/paletteState";
import { writeProjectParam } from "@utils/projectLink";
import { parseProjectDate } from "@utils/projectMetadata";
import { setProjectTech, usesTech } from "@utils/projectTechState";
import { fillTemplate } from "@utils/fillTemplate";
import "./command-palette.css";

/* The site's search, Ctrl/Cmd+K or / (Tristan, 2026-12-01): three tabs,
   Sections, Projects and Skills, each laid out to fit the window with no
   scrolling. Typing searches all three; the tabs show how many each matched
   and the open tab's matches show (the first tab with any, when the open one
   has none). A section scrolls there, a project opens its details, a skill
   shows the projects that use it. cmdk keeps the dialog, focus and ↑/↓; the
   matching is done here. Settings live in the gear beside Contact Me. */

const UI = getUiCopy();
const COPY = UI.palette;
const ROWS = COPY.rows;
const PROJECT_COPY = getSectionCopy("projects");

const close = () => setPaletteOpen(false);

type TabId = "sections" | "projects" | "skills";
const TABS: TabId[] = ["sections", "projects", "skills"];

interface Entry {
   id: string;
   label: string;
   detail: string;
   summary?: string;
   actionLabel?: string;
   /** The small right-hand tag: a section's number, a project's group. */
   tag?: string;
   keywords: string[];
   onSelect: () => void;
}

interface SkillRow {
   key: SkillCategoryKey;
   label: string;
   entries: Entry[];
}

const words = (text: string) => text.split(/\s+/).filter(Boolean);

const wordsOf = (text: string) =>
   text
      .toLowerCase()
      .split(/[^\p{L}\p{N}+#]+/u)
      .filter(Boolean);

/** How well an entry matches: every typed word must start a word of its
 *  name or keywords (no scattered letters). Starting the name scores
 *  highest, then a word of the name, then a keyword; 0 is no match. */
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

// In the page's order: by group (Featured, Community, Others), newest first.
const GROUP_ORDER = ["Featured", "Community", "Collab", "Others"];
const PROJECTS = [...getAllProjects()].sort(
   (a, b) =>
      GROUP_ORDER.indexOf(a.category) - GROUP_ORDER.indexOf(b.category) ||
      parseProjectDate(b.date).getTime() - parseProjectDate(a.date).getTime(),
);
const SKILL_KEYS: SkillCategoryKey[] = [
   "languages",
   "databases",
   "frameworks",
   "libraries",
   "developer_tools",
];

const Item = ({
   entry,
   className,
   children,
}: {
   entry: Entry;
   className: string;
   children: ReactNode;
}) => (
   <Command.Item
      value={entry.id}
      onSelect={entry.onSelect}
      aria-describedby="palette-detail"
      className={`${className} lh-window-entry`}
   >
      {children}
   </Command.Item>
);

const CommandPalette = ({ open }: { open: boolean }) => {
   const { navigateToSection } = useSectionNavigation();
   const { isMobile } = useBreakpoint();
   useScrollLock(open);
   const inputRef = useRef<HTMLInputElement>(null);
   const [search, setSearch] = useState("");
   const [tab, setTab] = useState<TabId>("sections");
   const [selected, setSelected] = useState("");
   // The window stays mounted once loaded: each opening starts on Sections
   // with an empty field.
   const [wasOpen, setWasOpen] = useState(open);
   if (open !== wasOpen) {
      setWasOpen(open);
      if (open) {
         setSearch("");
         setTab("sections");
         setSelected("");
      }
   }

   // Phones: the sheet hangs from the top of the visual viewport and is as
   // tall as what the on-screen keyboard leaves (--vvh).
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

   const { sections, projects, skills } = useMemo(() => {
      const go = (id: string) => {
         close();
         navigateToSection(id);
      };
      const sectionEntries: Entry[] = NAV_SECTIONS.map(
         ({ id, label }, index) => {
            const number = String(index + 1).padStart(2, "0");
            return {
               id: `section-${id}`,
               label,
               detail: fillTemplate(ROWS.section.detail, {
                  number,
                  subtitle: getSectionCopy(id).subtitle,
               }),
               summary: getSectionCopy(id).subtitle,
               actionLabel: "Jump to section",
               tag: number,
               keywords: words(
                  fillTemplate(ROWS.section.keywords, { id, label }),
               ),
               onSelect: () => go(id),
            };
         },
      );
      const projectEntries: Entry[] = PROJECTS.map((project) => {
         const category = PROJECT_COPY.filters[project.category];
         return {
            id: `project-${project.slug}`,
            label: project.title,
            detail: fillTemplate(ROWS.project.detail, {
               category,
               date: project.date,
            }),
            summary: project.description,
            actionLabel: "Open case study",
            tag: category,
            keywords: words(
               fillTemplate(ROWS.project.keywords, {
                  title: project.title,
                  category,
                  tools: project.tools_tech.join(" "),
               }),
            ),
            // Jumping to Projects mounts it at once (it may still be
            // waiting for idle time), so its details window opens with it.
            onSelect: () => {
               close();
               navigateToSection("projects");
               writeProjectParam(project.slug);
            },
         };
      });
      const skillRows: SkillRow[] = SKILL_KEYS.map((key) => {
         const label = getSkillCategoryLabel(key);
         return {
            key,
            label,
            entries: getSkills()[key].map((name) => {
               const count = PROJECTS.filter((p) =>
                  usesTech(p.tools_tech, name),
               ).length;
               let detail = ROWS.skill.detail_none;
               if (count === 1) detail = ROWS.skill.detail_one;
               else if (count > 1)
                  detail = fillTemplate(ROWS.skill.detail_many, { count });
               return {
                  id: `skill-${key}-${name}`,
                  label: name,
                  detail,
                  summary: `${label} stack · ${detail}`,
                  actionLabel: count
                     ? "Filter matching projects"
                     : "View Skills section",
                  tag: count ? String(count) : undefined,
                  keywords: words(
                     fillTemplate(ROWS.skill.keywords, { category: label }),
                  ),
                  onSelect: () => {
                     close();
                     if (count) {
                        setProjectTech(name);
                        navigateToSection("projects");
                     } else navigateToSection("skills");
                  },
               };
            }),
         };
      });
      return {
         sections: sectionEntries,
         projects: projectEntries,
         skills: skillRows,
      };
   }, [navigateToSection]);

   const searching = search.trim().length > 0;
   const match = (entries: Entry[]) =>
      searching
         ? entries
              .map((entry) => ({ entry, score: scoreEntry(entry, search) }))
              .filter(({ score }) => score > 0)
              .sort((a, b) => b.score - a.score)
              .map(({ entry }) => entry)
         : entries;

   const shownSections = match(sections);
   const shownProjects = match(projects);
   // Skills keep their category rows (and their own order) while typing.
   const shownSkills = skills
      .map((row) => ({
         ...row,
         entries: searching
            ? row.entries.filter((entry) => scoreEntry(entry, search) > 0)
            : row.entries,
      }))
      .filter((row) => row.entries.length > 0);
   const counts: Record<TabId, number> = {
      sections: shownSections.length,
      projects: shownProjects.length,
      skills: shownSkills.reduce((n, row) => n + row.entries.length, 0),
   };
   // Typing in a tab with no matches shows the tab with the best match (a
   // name before a keyword), the earlier tab on a tie.
   const best = (entries: Entry[]) =>
      Math.max(0, ...entries.map((entry) => scoreEntry(entry, search)));
   const bestIn: Record<TabId, number> = {
      sections: searching ? best(shownSections) : 0,
      projects: searching ? best(shownProjects) : 0,
      skills: searching ? best(shownSkills.flatMap((row) => row.entries)) : 0,
   };
   const shownTab: TabId =
      counts[tab] > 0 || !searching
         ? tab
         : TABS.reduce((a, b) => (bestIn[b] > bestIn[a] ? b : a));
   const empty = searching && counts[shownTab] === 0;

   const shownEntries: Entry[] = {
      sections: shownSections,
      projects: shownProjects,
      skills: shownSkills.flatMap((row) => row.entries),
   }[shownTab];
   const chosen =
      shownEntries.find((entry) => entry.id === selected) ?? shownEntries[0];

   const pickTab = (next: TabId) => {
      setTab(next);
      setSelected("");
   };

   // ←/→ step through the tabs while the field is empty; typing keeps them
   // with the caret.
   const onKeyDown = (event: KeyboardEvent) => {
      if (searching) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const at = TABS.indexOf(tab);
      const step = event.key === "ArrowRight" ? 1 : -1;
      pickTab(TABS[(at + step + TABS.length) % TABS.length]);
   };

   const clear = () => {
      setSearch("");
      inputRef.current?.focus();
   };

   let body: ReactNode;
   if (empty) {
      body = (
         <div className="palette-empty">
            <p>{COPY.empty}</p>
            <button type="button" className="lh-plate lh-chip" onClick={clear}>
               {COPY.clear}
            </button>
         </div>
      );
   } else if (shownTab === "sections") {
      body = (
         <Command.Group className="palette-grid palette-grid--sections">
            {shownSections.map((entry) => (
               <Item key={entry.id} entry={entry} className="palette-cell">
                  <span className="lh-window-tag" aria-hidden="true">
                     {entry.tag}
                  </span>
                  <span className="palette-label">{entry.label}</span>
               </Item>
            ))}
         </Command.Group>
      );
   } else if (shownTab === "projects") {
      body = (
         <Command.Group className="palette-grid palette-grid--projects">
            {shownProjects.map((entry) => (
               <Item key={entry.id} entry={entry} className="palette-cell">
                  <span className="palette-label">{entry.label}</span>
                  <span className="lh-window-tag" aria-hidden="true">
                     {entry.tag}
                  </span>
               </Item>
            ))}
         </Command.Group>
      );
   } else {
      body = (
         <Command.Group className="palette-skills">
            {shownSkills.map((row) => (
               <div key={row.key} className="palette-skill-row">
                  <span className="palette-skill-category" aria-hidden="true">
                     {row.label}
                  </span>
                  {row.entries.map((entry) => (
                     <Item
                        key={entry.id}
                        entry={entry}
                        className="palette-skill"
                     >
                        <span>{entry.label}</span>
                        {entry.tag && (
                           <span className="lh-window-tag" aria-hidden="true">
                              {entry.tag}
                           </span>
                        )}
                     </Item>
                  ))}
               </div>
            ))}
         </Command.Group>
      );
   }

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
               <Search size={18} aria-hidden="true" className="lh-window-q" />
               <Command.Input
                  ref={inputRef}
                  value={search}
                  onValueChange={setSearch}
                  // The full line on desks; phones' field is too narrow for it.
                  placeholder={isMobile ? COPY.label : COPY.placeholder}
                  className="palette-input"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
               />
               {!isMobile && (
                  <span className="palette-index-badge" aria-hidden="true">
                     Site Index
                  </span>
               )}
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
            <div className="palette-tabs">
               <div className="palette-tab-row" role="group">
                  {TABS.map((id) => (
                     <button
                        key={id}
                        type="button"
                        aria-pressed={shownTab === id}
                        className="lh-plate lh-filter palette-chip"
                        onClick={() => {
                           pickTab(id);
                           inputRef.current?.focus();
                        }}
                     >
                        {COPY.tabs[id]}
                        {searching && (
                           <span className="lh-filter-count">{counts[id]}</span>
                        )}
                     </button>
                  ))}
               </div>
               <p className="palette-lead">{COPY.leads[shownTab]}</p>
            </div>
            <div className="palette-split">
               <Command.List className="palette-list lh-window-entries">
                  {body}
               </Command.List>
               {/* Desks: architectural split preview plaque; gone on no match. */}
               {!isMobile && !empty && (
                  <div
                     id="palette-detail"
                     className="palette-detail lh-window-detail"
                  >
                     {chosen && (
                        <>
                           {chosen.tag && (
                              <span className="palette-detail-tag">
                                 {chosen.tag}
                              </span>
                           )}
                           <span className="lh-window-detail-title">
                              {chosen.label}
                           </span>
                           <p className="palette-detail-summary">
                              {chosen.summary ?? chosen.detail}
                           </p>
                           {chosen.summary &&
                              chosen.summary !== chosen.detail && (
                                 <span className="palette-detail-meta">
                                    {chosen.detail}
                                 </span>
                              )}
                           <button
                              type="button"
                              className="lh-plate lh-btn lh-btn-sm palette-detail-go"
                              onClick={chosen.onSelect}
                           >
                              {chosen.actionLabel ?? "Open"}
                           </button>
                        </>
                     )}
                  </div>
               )}
            </div>
         </div>
      </Command.Dialog>
   );
};

export default CommandPalette;
