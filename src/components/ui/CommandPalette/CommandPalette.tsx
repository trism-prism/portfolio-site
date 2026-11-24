import {
   useLayoutEffect,
   useMemo,
   useRef,
   useState,
   type KeyboardEvent,
} from "react";
import { Command, defaultFilter } from "cmdk";
import { NAV_SECTIONS } from "@/constants/sections";
import { getContactOptions } from "@data/contact";
import { getSectionCopy } from "@data/sections";
import { getResumeUrl, getSocialProfiles } from "@data/personal";
import { getFeaturedProjects } from "@data/projects";
import { getUiCopy } from "@data/ui";
import useCopyFeedback, { type CopyState } from "@hooks/useCopyFeedback";
import useMotionPreference from "@hooks/useMotionPreference";
import useScrollLock from "@hooks/useScrollLock";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { setPaletteOpen } from "@utils/paletteState";
import { toggleAnnotations, useAnnotationsOn } from "@utils/annotationsState";
import { fillTemplate } from "@utils/fillTemplate";
import "./command-palette.css";

/* The site's search, Ctrl/Cmd+K (D-29, round 15: the command window). A
   classic game menu on the Lantern layer: the lists on the left, their
   entries on the right, a prism pointer on the chosen entry and a box that
   describes it. Typing searches every list at once. The wording is the
   site's own (ui.json `palette`, sections.json subtitles); cmdk keeps the
   dialog, focus, filtering and arrow keys. */

const COPY = getUiCopy().palette;
const ROWS = COPY.rows;
const MODES = getUiCopy().motion.modes;

const EMAIL_LABEL: Record<CopyState, string> = {
   idle: ROWS.email.label,
   copied: ROWS.email.copied,
   failed: ROWS.email.failed,
};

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

/** Searches the label and keywords only, never the row's internal id. */
const searchRows = (_value: string, search: string, keywords?: string[]) =>
   defaultFilter("", search, keywords);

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

const CommandPalette = ({ open }: { open: boolean }) => {
   const { navigateToSection } = useSectionNavigation();
   const { preference, setPreference } = useMotionPreference();
   // Holds the page still behind the window; the entries scroll themselves
   // (data-lenis-prevent), since a stopped Lenis cancels every other wheel.
   useScrollLock(open);
   const emailCopy = useCopyFeedback();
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
      const contacts = getContactOptions();
      const email = contacts.find((c) => c.link.startsWith("mailto:"))?.value;
      const booking = contacts.find((c) => hostOf(c.link) === "cal.com")?.link;
      const go = (id: string) => {
         close();
         navigateToSection(id);
      };
      const nextMode = preference === "reduced" ? "full" : "reduced";

      const goTo: Entry[] = [
         {
            id: "home",
            label: ROWS.home.label,
            detail: ROWS.home.detail,
            keywords: [ROWS.home.label, ...words(ROWS.home.keywords)],
            onSelect: () => go("hero"),
         },
         ...NAV_SECTIONS.map(({ id, label }, index) => ({
            id: `section-${id}`,
            label,
            detail: fillTemplate(ROWS.section.detail, {
               number: String(index + 1).padStart(2, "0"),
               subtitle: getSectionCopy(id).subtitle,
            }),
            keywords: words(fillTemplate(ROWS.section.keywords, { id, label })),
            onSelect: () => go(id),
         })),
      ];

      const actions: Entry[] = [];
      if (email) {
         actions.push({
            id: "email",
            label: EMAIL_LABEL[emailCopy.state],
            detail: fillTemplate(ROWS.email.detail, { email }),
            keywords: [
               ROWS.email.label,
               ...words(fillTemplate(ROWS.email.keywords, { email })),
            ],
            onSelect: () => void emailCopy.copy(email),
         });
      }
      actions.push({
         id: "cv",
         label: ROWS.cv.label,
         detail: ROWS.cv.detail,
         keywords: [ROWS.cv.label, ...words(ROWS.cv.keywords)],
         onSelect: () => openExternal(getResumeUrl()),
      });
      if (booking) {
         actions.push({
            id: "booking",
            label: ROWS.booking.label,
            detail: ROWS.booking.detail,
            keywords: [ROWS.booking.label, ...words(ROWS.booking.keywords)],
            onSelect: () => openExternal(booking),
         });
      }
      const motionLabel =
         nextMode === "full" ? ROWS.motion.label_full : ROWS.motion.label_reduced;
      actions.push({
         id: "motion",
         label: motionLabel,
         detail: fillTemplate(ROWS.motion.detail, {
            mode: MODES[preference].toLowerCase(),
         }),
         keywords: [motionLabel, ...words(ROWS.motion.keywords)],
         onSelect: () => {
            setPreference(nextMode);
            close();
         },
      });

      const notesLabel = annotationsOn
         ? ROWS.notes.label_hide
         : ROWS.notes.label_show;
      const fixed = (
         id: "llms" | "markdown" | "rss",
         file: string,
      ): Entry => ({
         id,
         label: ROWS[id].label,
         detail: ROWS[id].detail,
         keywords: [ROWS[id].label, ...words(ROWS[id].keywords)],
         onSelect: () => openExternal(siteFile(file)),
      });
      const underTheHood: Entry[] = [
         {
            id: "notes",
            label: notesLabel,
            detail: ROWS.notes.detail,
            keywords: [notesLabel, ...words(ROWS.notes.keywords)],
            onSelect: () => {
               toggleAnnotations();
               close();
            },
         },
         fixed("llms", "llms.txt"),
         fixed("markdown", "index.md"),
         fixed("rss", "rss.xml"),
         {
            id: "vcard",
            label: ROWS.vcard.label,
            detail: ROWS.vcard.detail,
            keywords: [ROWS.vcard.label, ...words(ROWS.vcard.keywords)],
            onSelect: () => {
               globalThis.location.assign(siteFile("contact.vcf"));
               close();
            },
         },
      ];

      const projects: Entry[] = getFeaturedProjects()
         .filter((project) => project.github)
         .map((project) => ({
            id: `project-${project.id}`,
            label: project.title,
            detail: ROWS.project.detail,
            keywords: words(
               fillTemplate(ROWS.project.keywords, { title: project.title }),
            ),
            onSelect: () => openExternal(project.github),
         }));

      const elsewhere: Entry[] = getSocialProfiles().map((profile) => ({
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
         { id: "go", heading: COPY.groups.go, entries: goTo },
         { id: "actions", heading: COPY.groups.actions, entries: actions },
         {
            id: "under_the_hood",
            heading: COPY.groups.under_the_hood,
            entries: underTheHood,
         },
         { id: "projects", heading: COPY.groups.projects, entries: projects },
         { id: "elsewhere", heading: COPY.groups.elsewhere, entries: elsewhere },
      ].filter((list) => list.entries.length > 0);
   }, [
      annotationsOn,
      emailCopy,
      navigateToSection,
      preference,
      setPreference,
   ]);

   const searching = search.trim().length > 0;
   const active = lists[Math.min(listIndex, lists.length - 1)];
   const shown = searching ? lists.flatMap((list) => list.entries) : active.entries;
   const chosen =
      shown.find((entry) => entry.id === selected) ??
      (searching ? undefined : shown[0]);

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

   // Long lists lay their entries out in two columns, left to right then top
   // to bottom, where the entries column is wide enough (command-palette.css).
   const many = shown.length > GRID_FROM;

   const choose = (item: Element | undefined) => {
      const id = item?.getAttribute("data-value");
      if (!id) return;
      setSelected(id);
      item?.scrollIntoView({ block: "nearest" });
   };

   /* While browsing, the arrows move like a game menu: in two columns ↑/↓
      step a row and ←/→ step across, then on to the next list past the edge;
      in one column ←/→ switch lists. While typing, ←/→ stay with the caret
      and ↑/↓ follow the results in reading order (cmdk's own). */
   const onKeyDown = (event: KeyboardEvent) => {
      if (searching) return;
      const { key } = event;
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(key)) {
         return;
      }
      const items = [
         ...(entriesRef.current?.querySelectorAll("[cmdk-item]") ?? []),
      ];
      const at = items.findIndex(
         (item) => item.getAttribute("data-value") === chosen?.id,
      );
      const [a, b] = items as HTMLElement[];
      const columns =
         a && b && a.offsetWidth > 0 && a.offsetTop === b.offsetTop ? 2 : 1;
      if (columns === 1 && (key === "ArrowDown" || key === "ArrowUp")) return;
      event.preventDefault();
      if (key === "ArrowDown") return choose(items[at + 2] ?? items.at(-1));
      if (key === "ArrowUp") return choose(items[at - 2] ?? items[0]);
      const right = key === "ArrowRight";
      if (columns === 2) {
         if (right && at % 2 === 0 && items[at + 1]) return choose(items[at + 1]);
         if (!right && at % 2 === 1) return choose(items[at - 1]);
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
         filter={searchRows}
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
                           <span className="lh-window-pointer" aria-hidden="true" />
                           {list.heading}
                        </button>
                     );
                  })}
               </div>
               <Command.List
                  ref={entriesRef}
                  className="palette-list lh-window-entries"
                  data-many={many || undefined}
                  data-lenis-prevent
               >
                  <Command.Empty className="palette-empty">
                     {COPY.empty}
                  </Command.Empty>
                  {shown.map((entry) => (
                     <Command.Item
                        key={entry.id}
                        value={entry.id}
                        keywords={entry.keywords}
                        onSelect={entry.onSelect}
                        aria-describedby="palette-detail"
                        className="palette-item lh-window-entry"
                     >
                        <span className="lh-window-pointer" aria-hidden="true" />
                        <span className="palette-label">{entry.label}</span>
                     </Command.Item>
                  ))}
               </Command.List>
            </div>
            <div id="palette-detail" className="palette-detail lh-window-detail">
               {chosen && (
                  <>
                     <span className="lh-window-detail-title">{chosen.label}</span>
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
