import {
   useEffect,
   useMemo,
   useRef,
   useState,
   type KeyboardEvent,
   type ReactNode,
} from "react";
import { Command } from "cmdk";
import { ChevronDown, Search, X } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import { NAV_SECTIONS, type ContentSectionId } from "@/constants/sections";
import { getSectionCopy } from "@data/sections";
import { getAllProjects, getOpenSourceContributions } from "@data/projects";
import { getExperience } from "@data/experience";
import { getEducation } from "@data/education";
import { getServices } from "@data/services";
import { getCodingPlatformStats } from "@data/achievements";
import { getSkillCategoryLabel } from "@data/skills";
import { getStatsCopy } from "@data/personal";
import { getUiCopy } from "@data/ui";
import useScrollLock from "@hooks/useScrollLock";
import useSectionNavigation from "@hooks/useSectionNavigation";
import type { SkillCategoryKey } from "@/types";
import { setPaletteOpen } from "@utils/paletteState";
import { writeProjectParam } from "@utils/projectLink";
import { parseProjectDate } from "@utils/projectMetadata";
import { fillTemplate } from "@utils/fillTemplate";
import "./command-palette.css";

const UI = getUiCopy();
const COPY = UI.palette;
const ROWS = COPY.rows;
const PROJECT_COPY = getSectionCopy("projects");

const close = () => setPaletteOpen(false);

interface Entry {
   id: string;
   label: string;
   detail: string;
   summary?: string;
   actionLabel?: string;
   tag?: string;
   keywords: string[];
   onSelect: () => void;
}

interface SectionGroup extends Entry {
   sectionId: ContentSectionId;
   items: Entry[];
}

const words = (text: string) => text.split(/\s+/).filter(Boolean);

const wordsOf = (text: string) =>
   text
      .toLowerCase()
      .split(/[^\p{L}\p{N}+#]+/u)
      .filter(Boolean);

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
   describedBy,
   children,
}: {
   entry: Entry;
   className: string;
   /** The detail pane's id, where it exists (desktop). */
   describedBy?: string;
   children: ReactNode;
}) => (
   <Command.Item
      value={entry.id}
      onSelect={entry.onSelect}
      aria-describedby={describedBy}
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
   const [selected, setSelected] = useState("");
   const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
   const [wasOpen, setWasOpen] = useState(open);

   if (open !== wasOpen) {
      setWasOpen(open);
      if (open) {
         setSearch("");
         setSelected("");
         setExpanded(new Set());
      }
   }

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

   const groups = useMemo<SectionGroup[]>(() => {
      const go = (id: string) => {
         close();
         navigateToSection(id);
      };

      const projectItems: Entry[] = PROJECTS.map((project) => {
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
            onSelect: () => {
               close();
               navigateToSection("projects");
               writeProjectParam(project.slug);
            },
         };
      });

      const experienceItems: Entry[] = getExperience().map((role) => ({
         id: `exp-${role.id}`,
         label: `${role.title} · ${role.company}`,
         detail: role.date,
         summary: role.summary,
         actionLabel: "Go to Experience",
         tag: role.position || "Role",
         keywords: words(`${role.title} ${role.company} ${role.location}`),
         onSelect: () => go("experience"),
      }));

      const educationItems: Entry[] = getEducation().map((edu) => ({
         id: `edu-${edu.id}`,
         label: edu.institution,
         detail: `${edu.title} · ${edu.date}`,
         summary: edu.title,
         actionLabel: "Go to Education",
         tag: edu.location,
         keywords: words(`${edu.institution} ${edu.title} ${edu.location}`),
         onSelect: () => go("education"),
      }));

      const skillCategoryItems: Entry[] = SKILL_KEYS.map((key) => {
         const label = getSkillCategoryLabel(key);
         return {
            id: `skill-cat-${key}`,
            label,
            detail: "Technical stack group",
            summary: `Browse ${label.toLowerCase()} under Skills.`,
            actionLabel: "Go to Skills",
            tag: "Stack",
            keywords: words(`skills ${label}`),
            onSelect: () => go("skills"),
         };
      });

      const serviceItems: Entry[] = getServices().map((svc) => ({
         id: `service-${svc.key}`,
         label: svc.title,
         detail: `${svc.list.length} capabilities`,
         summary: svc.list.slice(0, 2).join(" · "),
         actionLabel: "Go to Focus areas",
         tag: "Focus",
         keywords: words(`${svc.title} ${svc.list.join(" ")}`),
         onSelect: () => go("services"),
      }));

      const statsCopy = getStatsCopy();
      const platform = getCodingPlatformStats();
      const ossCount = getOpenSourceContributions().length;
      const statsItems: Entry[] = [
         {
            id: "stats-github",
            label: statsCopy.platforms.github.label,
            detail: statsCopy.platforms.github.calendar.label,
            summary: `${statsCopy.platforms.github.contributions} & ${statsCopy.platforms.github.longest_streak}`,
            actionLabel: "Go to Stats",
            tag: "GitHub",
            keywords: words(
               `github calendar streaks contributions ${statsCopy.platforms.github.label}`,
            ),
            onSelect: () => go("stats"),
         },
         ...(ossCount > 0
            ? [
                 {
                    id: "stats-open-source",
                    label: statsCopy.headings.open_source,
                    detail: `${ossCount} open-source contribution${ossCount === 1 ? "" : "s"}`,
                    summary: `Open-source PRs and repositories under ${statsCopy.headings.open_source}.`,
                    actionLabel: "Go to Stats",
                    tag: "Metrics",
                    keywords: words(
                       `open source community prs ${statsCopy.headings.open_source}`,
                    ),
                    onSelect: () => go("stats"),
                 },
              ]
            : []),
         ...(platform.leetcode
            ? [
                 {
                    id: "stats-leetcode",
                    label: statsCopy.platforms.leetcode.label,
                    detail: `${platform.leetcode.problems_solved} solved · ${platform.leetcode.best_rating} peak`,
                    summary: `${statsCopy.platforms.leetcode.problems_solved}: ${platform.leetcode.problems_solved}`,
                    actionLabel: "Go to Stats",
                    tag: "Platform",
                    keywords: words(
                       `platforms leetcode problems ${statsCopy.platforms.leetcode.label}`,
                    ),
                    onSelect: () => go("stats"),
                 },
              ]
            : []),
      ];

      const SUBITEMS: Partial<Record<ContentSectionId, Entry[]>> = {
         experience: experienceItems,
         education: educationItems,
         skills: skillCategoryItems,
         projects: projectItems,
         services: serviceItems,
         stats: statsItems,
      };

      return NAV_SECTIONS.map(({ id, label }, index) => {
         const number = String(index + 1).padStart(2, "0");
         const sectionCopy = getSectionCopy(id);
         return {
            sectionId: id,
            id: `section-${id}`,
            label,
            detail: fillTemplate(ROWS.section.detail, {
               number,
               subtitle: sectionCopy.subtitle,
            }),
            summary: sectionCopy.subtitle,
            actionLabel: COPY.go_section,
            tag: number,
            keywords: words(fillTemplate(ROWS.section.keywords, { id, label })),
            onSelect: () => go(id),
            items: SUBITEMS[id] ?? [],
         };
      });
   }, [navigateToSection]);

   const searching = search.trim().length > 0;
   const visibleGroups = useMemo(
      () =>
         groups
            .map((group) => {
               const sectionScore = searching ? scoreEntry(group, search) : 1;
               const matchedItems = searching
                  ? group.items
                       .map((item) => ({
                          item,
                          score: scoreEntry(item, search),
                       }))
                       .filter(({ score }) => score > 0)
                       .sort((a, b) => b.score - a.score)
                       .map(({ item }) => item)
                  : group.items;
               const matchSection =
                  !searching || sectionScore > 0 || matchedItems.length > 0;
               // A section found by its own name lists everything in it,
               // the matching items first.
               const visibleItems =
                  searching && sectionScore > 0
                     ? [
                          ...matchedItems,
                          ...group.items.filter(
                             (item) => !matchedItems.includes(item),
                          ),
                       ]
                     : matchedItems;
               return matchSection ? { ...group, visibleItems } : null;
            })
            .filter((g): g is NonNullable<typeof g> => Boolean(g)),
      [groups, search, searching],
   );

   const visibleEntries = useMemo(() => {
      const list: Entry[] = [];
      for (const group of visibleGroups) {
         list.push(group);
         const isOpen =
            expanded.has(group.id) ||
            (searching && group.visibleItems.length > 0);
         if (isOpen) list.push(...group.visibleItems);
      }
      return list;
   }, [visibleGroups, expanded, searching]);

   const empty = searching && visibleGroups.length === 0;
   const detailId = isMobile ? undefined : "palette-detail";
   const chosen =
      visibleEntries.find((entry) => entry.id === selected) ??
      visibleEntries[0];

   const setGroupOpen = (group: SectionGroup, open: boolean) => {
      setExpanded((prev) => {
         const next = new Set(prev);
         if (open) next.add(group.id);
         else next.delete(group.id);
         return next;
      });
   };

   const toggleGroup = (group: SectionGroup) => {
      const opening = !expanded.has(group.id);
      setGroupOpen(group, opening);
      // Opening highlights its first item; collapsing hands the highlight
      // back to the section, so it never jumps to the top.
      setSelected(opening ? (group.items[0]?.id ?? group.id) : group.id);
   };

   // The tree from the keyboard (final review M3): Right opens the
   // highlighted section (or steps into it when open), Left closes it or
   // steps out of an item to its section. Only while the field is empty, so
   // the arrows still move the caret through a search.
   const onTreeKey = (event: KeyboardEvent) => {
      if (searching || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const current = chosen?.id;
      if (!current) return;
      const asGroup = groups.find((group) => group.id === current);
      const parent =
         asGroup ??
         groups.find((group) =>
            group.items.some((item) => item.id === current),
         );
      if (!parent || parent.items.length === 0) return;
      event.preventDefault();
      const isOpen = expanded.has(parent.id);
      if (event.key === "ArrowRight") {
         if (!asGroup) return;
         if (isOpen) setSelected(parent.items[0].id);
         else setGroupOpen(parent, true);
      } else if (asGroup && isOpen) {
         setGroupOpen(parent, false);
      } else if (!asGroup) {
         setSelected(parent.id);
      }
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
         loop
         onKeyDown={onTreeKey}
      >
         <div className="lh-window">
            {isMobile && <div className="palette-pill" aria-hidden="true" />}
            <div className="palette-field lh-window-field">
               <Search size={18} aria-hidden="true" className="lh-window-q" />
               <Command.Input
                  ref={inputRef}
                  value={search}
                  onValueChange={setSearch}
                  placeholder={isMobile ? COPY.label : COPY.placeholder}
                  className="palette-input"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
               />
               {!isMobile && (
                  <span className="palette-index-badge" aria-hidden="true">
                     {COPY.badge}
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
                  aria-label={COPY.close}
               >
                  <X size={18} aria-hidden="true" />
               </button>
            </div>
            <div className="palette-subhead">
               <p className="palette-lead">{COPY.lead}</p>
            </div>
            <div className="palette-split">
               <Command.List className="palette-list lh-window-entries">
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
                     <Command.Group className="palette-tree">
                        {visibleGroups.map((group) => {
                           const hasChildren = group.visibleItems.length > 0;
                           const isOpen =
                              expanded.has(group.id) ||
                              (searching && hasChildren);
                           return (
                              <div key={group.id} className="palette-branch">
                                 <div className="palette-branch-head">
                                    <Item
                                       entry={group}
                                       className="palette-cell palette-section-cell"
                                       describedBy={detailId}
                                    >
                                       <span
                                          className="lh-window-tag"
                                          aria-hidden="true"
                                       >
                                          {group.tag}
                                       </span>
                                       <span className="palette-label">
                                          {group.label}
                                       </span>
                                    </Item>
                                    {hasChildren && !searching && (
                                       <button
                                          type="button"
                                          className="palette-expand-btn"
                                          aria-expanded={isOpen}
                                          aria-label={fillTemplate(
                                             COPY.branch,
                                             {
                                                label: group.label,
                                                count: String(
                                                   group.visibleItems.length,
                                                ),
                                             },
                                          )}
                                          onClick={() => toggleGroup(group)}
                                          // Enter and Space press the button;
                                          // the list must not take them as
                                          // "go to the highlighted row".
                                          onKeyDown={(event) => {
                                             if (
                                                event.key === "Enter" ||
                                                event.key === " "
                                             )
                                                event.stopPropagation();
                                          }}
                                       >
                                          <span className="palette-expand-count">
                                             {group.visibleItems.length}
                                          </span>
                                          <ChevronDown
                                             size={14}
                                             className={`palette-expand-icon${isOpen ? " is-open" : ""}`}
                                             aria-hidden="true"
                                          />
                                       </button>
                                    )}
                                 </div>
                                 {hasChildren && isOpen && (
                                    <div className="palette-sublist">
                                       {group.visibleItems.map((sub) => (
                                          <Item
                                             key={sub.id}
                                             entry={sub}
                                             className="palette-cell palette-subitem"
                                             describedBy={detailId}
                                          >
                                             <span className="palette-label">
                                                {sub.label}
                                             </span>
                                             {sub.tag && (
                                                <span
                                                   className="lh-window-tag"
                                                   aria-hidden="true"
                                                >
                                                   {sub.tag}
                                                </span>
                                             )}
                                          </Item>
                                       ))}
                                    </div>
                                 )}
                              </div>
                           );
                        })}
                     </Command.Group>
                  )}
               </Command.List>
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
                              {chosen.actionLabel ?? COPY.go_item}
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
