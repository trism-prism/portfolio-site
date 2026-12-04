import {
   useState,
   useMemo,
   useDeferredValue,
   useEffect,
   useRef,
   useSyncExternalStore,
} from "react";
import { motion, type Variants } from "motion/react";
import { ChevronDown, Search, X } from "lucide-react";
import { getAllProjects, getSpotlightSlug } from "@data/projects";
import { getSectionCopy } from "@data/sections";
import { DURATION, EASING, MAX_WIDTH } from "@/constants/theme";
import PageSection from "@components/layout/PageSection";
import useMotionPreference from "@hooks/useMotionPreference";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { fillTemplate } from "@utils/fillTemplate";
import {
   setProjectTech,
   useProjectTech,
   usesTech,
} from "@utils/projectTechState";
import { parseProjectDate } from "@utils/projectMetadata";
import {
   readLocationHref,
   readProjectParam,
   subscribeProjectLocation,
   writeProjectParam,
} from "@utils/projectLink";
import { GROUPS, filterLabel } from "./projectConstants";
import type { ProjectCategory, ProjectWithCategory } from "./projectConstants";
import ProjectGrid from "./ProjectGrid";
import OpenSourceBanner from "./OpenSourceBanner";
import ProjectModal from "./ProjectModal";
import "./projects.css";

// The toolbar inherits the section's hidden/visible state, so it reveals
// when it scrolls in rather than when the lazy chunk mounts.
const toolbarVariants: Variants = {
   hidden: { opacity: 0, y: 16 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.default, ease: EASING.cinematic },
   },
};

// Every project with its category (data/projects.json), newest first.
const PROJECTS: ProjectWithCategory[] = [...getAllProjects()].sort(
   (a, b) =>
      parseProjectDate(b.date).getTime() - parseProjectDate(a.date).getTime(),
);

const countIn = (category: ProjectCategory) =>
   PROJECTS.filter((project) => project.category === category).length;

// Every project shows, in one headed group per category (Tristan,
// 2026-12-01: no tabs, nothing hidden), in GROUPS order; an empty category
// has no group.
const COUNTS = Object.fromEntries(
   GROUPS.map((category) => [category, countIn(category)]),
) as Record<ProjectCategory, number>;
const VISIBLE_GROUPS = GROUPS.filter((category) => COUNTS[category] > 0);

// Small counts (PLAN-growth §3.3): the group headings show only when two or
// more categories have projects, the search from seven projects, and the
// spotlight only among four or more featured ones, so the rows under it can
// fill (round 25). With one category the grid is simply every project.
const SEARCH_FROM = 7;
const SPOTLIGHT_FROM = 4;
const SHOW_HEADINGS = VISIBLE_GROUPS.length > 1;
const SHOW_SEARCH = PROJECTS.length >= SEARCH_FROM;

const DETAILS_LABEL = getSectionCopy("projects").links.details_label;

const PROJECTS_BY_SLUG = new Map(
   PROJECTS.map((project) => [project.slug, project]),
);
const openProject = (project: ProjectWithCategory) =>
   writeProjectParam(project.slug);
const closeProject = () => writeProjectParam(null);

const Projects = () => {
   const { reducedMotion } = useMotionPreference();
   const { navigateToSection } = useSectionNavigation();
   const { title, subtitle, search } = getSectionCopy("projects");
   const [query, setQuery] = useState("");
   // The grid filters on a deferred copy of the query, so the input stays
   // responsive while up to 49 layout-animated cards re-measure in a
   // background render that the next keystroke can interrupt.
   const deferredQuery = useDeferredValue(query);
   const searchRef = useRef<HTMLInputElement>(null);
   // Flips on the first search: cards mounted afterwards enter with the
   // short swap rise instead of the taller first-scroll reveal.
   const [hasFiltered, setHasFiltered] = useState(false);
   const href = useSyncExternalStore(
      subscribeProjectLocation,
      readLocationHref,
   );
   const address = new URL(href);
   const slug = readProjectParam(address);
   const selectedProject = slug ? (PROJECTS_BY_SLUG.get(slug) ?? null) : null;
   const locationCheckedRef = useRef(false);
   useEffect(() => {
      const firstCheck = !locationCheckedRef.current;
      locationCheckedRef.current = true;
      if (slug === null) return;
      if (!selectedProject) {
         writeProjectParam(null);
      } else if (firstCheck && address.hash !== "#projects") {
         // Repair the legacy link the page loaded with, then scroll to its
         // project. A later fragment change (an edited hash, an old history
         // entry) is the visitor's navigation, so it is left as it is.
         writeProjectParam(slug);
         navigateToSection("projects");
      }
   }, [slug, address.hash, selectedProject, navigateToSection]);

   // A skill picked in the site's search narrows the groups to it.
   const tech = useProjectTech();
   const query_ = deferredQuery.trim();
   const spotlightSlug =
      COUNTS.Featured >= SPOTLIGHT_FROM && !query_ && !tech
         ? getSpotlightSlug()
         : null;

   const groups = useMemo(() => {
      const terms = query_.toLowerCase().split(/\s+/);
      const matches = PROJECTS.filter((project) => {
         if (tech && !usesTech(project.tools_tech, tech)) return false;
         const text = [
            project.title,
            project.description,
            ...project.tools_tech,
         ]
            .join(" ")
            .toLowerCase();
         return terms.every((term) => text.includes(term));
      });
      return VISIBLE_GROUPS.map((category) => {
         const list = matches.filter(
            (project) => project.category === category,
         );
         const spotlight = list.find(
            (project) => project.slug === spotlightSlug,
         );
         return {
            category,
            projects: spotlight
               ? [spotlight, ...list.filter((project) => project !== spotlight)]
               : list,
         };
      }).filter((group) => group.projects.length > 0);
   }, [query_, spotlightSlug, tech]);

   const shownCount = groups.reduce(
      (sum, group) => sum + group.projects.length,
      0,
   );

   const clearSearch = () => {
      setQuery("");
      searchRef.current?.focus();
   };

   // One element per deferred result, so a keystroke's urgent render reuses
   // it and skips the grids until the deferred filter has caught up.
   // Featured opens; the other groups fold to a row of their projects'
   // names until opened (Tristan, 2026-12-01: Projects was 5,400 px tall).
   // A search or a skill opens every group with a match.
   const [opened, setOpened] = useState<Set<string>>(() => new Set());
   const narrowing = !!query_ || !!tech;
   const projectGroups = useMemo(
      () =>
         groups.map(({ category, projects }) => {
            const folds = SHOW_HEADINGS && category !== "Featured";
            const open = !folds || narrowing || opened.has(category);
            const id = `project-group-${category}`;
            return (
               <div
                  key={category}
                  className={`project-group${open ? "" : " is-folded"}`}
                  role={SHOW_HEADINGS ? "group" : undefined}
                  aria-labelledby={SHOW_HEADINGS ? id : undefined}
               >
                  {SHOW_HEADINGS && (
                     <h3 id={id} className="lh-subhead">
                        {folds && !narrowing ? (
                           <button
                              type="button"
                              className="project-group-toggle"
                              aria-expanded={open}
                              aria-controls={`${id}-cards`}
                              onClick={() =>
                                 setOpened((was) => {
                                    const next = new Set(was);
                                    if (next.has(category))
                                       next.delete(category);
                                    else next.add(category);
                                    return next;
                                 })
                              }
                           >
                              {filterLabel(category)}
                              <span className="lh-plate lh-tag">
                                 {projects.length}
                              </span>
                              <ChevronDown
                                 size={18}
                                 aria-hidden="true"
                                 className="project-group-chevron"
                              />
                           </button>
                        ) : (
                           <>
                              {filterLabel(category)}
                              <span className="lh-plate lh-tag">
                                 {projects.length}
                              </span>
                           </>
                        )}
                     </h3>
                  )}
                  {open ? (
                     <div id={`${id}-cards`}>
                        <ProjectGrid
                           projects={projects}
                           spotlightSlug={spotlightSlug}
                           hasFiltered={hasFiltered}
                           onOpenProject={openProject}
                        />
                     </div>
                  ) : (
                     <ul id={`${id}-cards`} className="project-names">
                        {projects.map((project) => (
                           <li key={project.slug}>
                              <button
                                 type="button"
                                 className="lh-plate lh-chip"
                                 onClick={() => openProject(project)}
                                 aria-label={fillTemplate(DETAILS_LABEL, {
                                    title: project.title,
                                 })}
                              >
                                 {project.title}
                              </button>
                           </li>
                        ))}
                     </ul>
                  )}
               </div>
            );
         }),
      [groups, spotlightSlug, hasFiltered, opened, narrowing],
   );

   return (
      <PageSection id="projects" title={title} subtitle={subtitle}>
         {/* On the Lantern layer (D-29): stone chips and field, stone cards,
             the covers tinted by the Lantern category set (C-5). */}
         <div
            className="lh-section lh-projects"
            style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}
         >
            {(SHOW_SEARCH || tech) && (
               <motion.div
                  className="project-toolbar"
                  variants={toolbarVariants}
               >
                  <div className="lh-plate lh-field">
                     <Search size={18} aria-hidden="true" />
                     <input
                        ref={searchRef}
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        name="project-search"
                        value={query}
                        onChange={(event) => {
                           setQuery(event.target.value);
                           setHasFiltered(true);
                        }}
                        onKeyDown={(event) => {
                           if (event.key === "Escape") clearSearch();
                        }}
                        placeholder={search.placeholder}
                        aria-label={search.label}
                        aria-describedby="project-result-count"
                        aria-controls="project-results"
                        autoComplete="off"
                        spellCheck={false}
                     />
                     {query && (
                        <button
                           type="button"
                           className="lh-field-clear"
                           aria-label={search.clear}
                           onClick={clearSearch}
                        >
                           <X size={16} aria-hidden="true" />
                        </button>
                     )}
                  </div>
                  {tech && (
                     <button
                        type="button"
                        className="lh-plate lh-chip project-tech"
                        onClick={() => setProjectTech(null)}
                        aria-label={search.tech_clear}
                        title={search.tech_clear}
                     >
                        <span>
                           {fillTemplate(search.tech, { skill: tech })}
                        </span>
                        <X size={14} aria-hidden="true" />
                     </button>
                  )}
                  {/* For screen readers only (Tristan, 2026-12-01: no count
                      on screen), and only while something narrows the list. */}
                  <span
                     id="project-result-count"
                     className="sr-only"
                     role="status"
                     aria-live="polite"
                  >
                     {query_ || tech
                        ? fillTemplate(search.summary, {
                             shown: shownCount,
                             total: PROJECTS.length,
                          })
                        : ""}
                  </span>
               </motion.div>
            )}

            {/* One headed group per category, the spotlight first in its
                own; none when only open-source work is listed */}
            {PROJECTS.length === 0 ? null : shownCount ? (
               <div className="project-groups" id="project-results">
                  {projectGroups}
               </div>
            ) : (
               <motion.div
                  className="project-empty"
                  id="project-results"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: EASING.cinematic }}
               >
                  <h3>{search.empty_title}</h3>
                  <p>
                     {fillTemplate(search.empty_body, {
                        total: PROJECTS.length,
                     })}
                  </p>
                  <button
                     type="button"
                     className="lh-prism lh-btn"
                     onClick={() => {
                        setProjectTech(null);
                        clearSearch();
                     }}
                  >
                     {search.clear}
                  </button>
               </motion.div>
            )}

            {/* Open Source Contributions Banner */}
            <OpenSourceBanner />
         </div>

         <ProjectModal project={selectedProject} onClose={closeProject} />
      </PageSection>
   );
};

export default Projects;
