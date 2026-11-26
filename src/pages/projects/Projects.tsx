import {
   useState,
   useMemo,
   useCallback,
   useDeferredValue,
   useEffect,
   useRef,
   useSyncExternalStore,
   type CSSProperties,
} from "react";
import { motion, type Variants } from "motion/react";
import { Search, X } from "lucide-react";
import { getAllProjects, getSpotlightSlug } from "@data/projects";
import { getSectionCopy } from "@data/sections";
import { DURATION, EASING, MAX_WIDTH } from "@/constants/theme";
import PageSection from "@components/layout/PageSection";
import useMotionPreference from "@hooks/useMotionPreference";
import useSectionNavigation from "@hooks/useSectionNavigation";
import type { ProjectFilter } from "@/types";
import { fillTemplate } from "@utils/fillTemplate";
import { parseProjectDate } from "@utils/projectMetadata";
import {
   readLocationHref,
   readProjectParam,
   subscribeProjectLocation,
   writeProjectParam,
} from "@utils/projectLink";
import { FILTERS, filterLabel } from "./projectConstants";
import type { ProjectCategory, ProjectWithCategory } from "./projectConstants";
import ProjectGrid from "./ProjectGrid";
import OpenSourceBanner from "./OpenSourceBanner";
import ProjectModal from "./ProjectModal";
import "./projects.css";
import PrismField from "@components/ui/PrismField";

// The chips inherit the section's hidden/visible state, so they reveal when
// the filter bar scrolls in rather than when the lazy chunk mounts.
const filterBarVariants: Variants = {
   hidden: {},
   visible: { transition: { staggerChildren: 0.04 } },
};

const filterChipVariants: Variants = {
   hidden: { opacity: 0, y: 16 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.default, ease: EASING.cinematic },
   },
};

// The chip group is a fieldset for its group semantics; this drops the
// browser's fieldset frame so it lays out exactly like the old div.
const FIELDSET_RESET: CSSProperties = { border: 0, margin: 0, padding: 0 };

// Every project with its category (data/projects.json), in "All" order.
const PROJECTS: ProjectWithCategory[] = getAllProjects();

const countIn = (category: ProjectCategory) =>
   PROJECTS.filter((project) => project.category === category).length;

// Counts per filter -- drive both the badge text and the "hide empty" rule.
// Typed by the filter union, so a misspelt or missing chip fails to compile.
const COUNTS: Record<ProjectFilter, number> = {
   All: PROJECTS.length,
   Featured: countIn("Featured"),
   Community: countIn("Community"),
   Collab: countIn("Collab"),
   Others: countIn("Others"),
};

// Skip categories with zero items so the filter bar never shows dead options.
// "All" is kept even at zero so the bar still renders with a fallback.
const VISIBLE_FILTERS = FILTERS.filter((f) => f === "All" || COUNTS[f] > 0);

// Small counts (PLAN-growth §3.3): the chips show only when two or more
// categories have projects, the search from seven projects, and the spotlight
// only among four or more featured ones, so the row under it can fill (round
// 25). With no chips the grid is simply every project.
const SEARCH_FROM = 7;
const SPOTLIGHT_FROM = 4;
const SHOW_CHIPS = VISIBLE_FILTERS.length > 2;
const SHOW_SEARCH = PROJECTS.length >= SEARCH_FROM;
const FIRST_FILTER: ProjectFilter =
   SHOW_CHIPS && COUNTS.Featured > 0 ? "Featured" : "All";

const PROJECTS_BY_SLUG = new Map(
   PROJECTS.map((project) => [project.slug, project]),
);
const openProject = (project: ProjectWithCategory) =>
   writeProjectParam(project.slug);
const closeProject = () => writeProjectParam(null);

const Projects = () => {
   const { reducedMotion } = useMotionPreference();
   const { navigateToSection } = useSectionNavigation();
   const [activeFilter, setActiveFilter] =
      useState<ProjectFilter>(FIRST_FILTER);
   const { title, subtitle, search } = getSectionCopy("projects");
   const [query, setQuery] = useState("");
   // The grid filters on a deferred copy of the query, so the input stays
   // responsive while up to 49 layout-animated cards re-measure in a
   // background render that the next keystroke can interrupt.
   const deferredQuery = useDeferredValue(query);
   const searchRef = useRef<HTMLInputElement>(null);
   // Flips on the first filter change: cards mounted afterwards enter with the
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

   const handleFilterChange = useCallback((filter: ProjectFilter) => {
      setActiveFilter(filter);
      setHasFiltered(true);
   }, []);

   const spotlightSlug =
      (activeFilter === "Featured" || !SHOW_CHIPS) &&
      COUNTS.Featured >= SPOTLIGHT_FROM &&
      !deferredQuery.trim()
         ? getSpotlightSlug()
         : null;

   const categoryProjects = useMemo(() => {
      const list =
         activeFilter === "All"
            ? [...PROJECTS]
            : PROJECTS.filter((project) => project.category === activeFilter);

      return list.sort(
         (a, b) =>
            parseProjectDate(b.date).getTime() -
            parseProjectDate(a.date).getTime(),
      );
   }, [activeFilter]);

   const filteredProjects = useMemo(() => {
      const terms = deferredQuery.trim().toLowerCase().split(/\s+/);
      const matches = categoryProjects.filter((project) => {
         const text = [
            project.title,
            project.description,
            ...project.tools_tech,
         ]
            .join(" ")
            .toLowerCase();
         return terms.every((term) => text.includes(term));
      });
      const spotlight = matches.find(
         (project) => project.slug === spotlightSlug,
      );
      return spotlight
         ? [spotlight, ...matches.filter((project) => project !== spotlight)]
         : matches;
   }, [categoryProjects, deferredQuery, spotlightSlug]);

   const hasSpotlight = filteredProjects.some(
      (project) => project.slug === spotlightSlug,
   );

   const clearSearch = () => {
      setQuery("");
      searchRef.current?.focus();
   };

   // One element per deferred result, so a keystroke's urgent render reuses
   // it and skips the grid until the deferred filter has caught up.
   const projectGrid = useMemo(
      () => (
         <ProjectGrid
            projects={filteredProjects}
            spotlightSlug={spotlightSlug}
            hasFiltered={hasFiltered}
            onOpenProject={openProject}
         />
      ),
      [filteredProjects, spotlightSlug, hasFiltered],
   );

   return (
      <PageSection id="projects" title={title} subtitle={subtitle}>
         {/* On the Lantern layer (D-29): stone chips and field, stone cards,
             the covers tinted by the Lantern category set (C-5). */}
         <div
            className="lh-section lh-projects"
            style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}
         >
            {(SHOW_CHIPS || SHOW_SEARCH) && (
               <motion.div
                  className="project-toolbar"
                  variants={filterBarVariants}
               >
                  {SHOW_CHIPS && (
                     <fieldset
                        className="project-filters"
                        aria-label={search.filter_label}
                        style={FIELDSET_RESET}
                     >
                        {VISIBLE_FILTERS.map((filter) => {
                           const isActive = activeFilter === filter;
                           const count = COUNTS[filter];
                           const label = filterLabel(filter);
                           return (
                              <motion.button
                                 key={filter}
                                 type="button"
                                 onClick={() => handleFilterChange(filter)}
                                 className="lh-plate lh-chip lh-filter"
                                 variants={filterChipVariants}
                                 aria-pressed={isActive}
                                 aria-controls="project-results"
                                 aria-label={fillTemplate(
                                    count === 1
                                       ? search.filter_count_one
                                       : search.filter_count_many,
                                    { filter: label, count },
                                 )}
                              >
                                 <span>{label}</span>
                                 {/* Tabular digits, so a count never shifts the chip. */}
                                 <span
                                    aria-hidden="true"
                                    className="lh-filter-count"
                                 >
                                    {count}
                                 </span>
                              </motion.button>
                           );
                        })}
                     </fieldset>
                  )}
                  {SHOW_SEARCH && (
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
                  )}
               </motion.div>
            )}

            {(SHOW_CHIPS || SHOW_SEARCH) && (
               <div className="project-results-summary">
                  <span
                     id="project-result-count"
                     role="status"
                     aria-live="polite"
                  >
                     {fillTemplate(search.summary, {
                        shown: filteredProjects.length,
                        total: COUNTS[activeFilter],
                     })}
                  </span>
                  <span>
                     {hasSpotlight
                        ? search.order_spotlight
                        : search.order_newest}
                  </span>
               </div>
            )}

            {/* Card grid with animated covers; none when only open-source
                work is listed */}
            {PROJECTS.length === 0 ? null : filteredProjects.length ? (
               projectGrid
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
                     {fillTemplate(search.empty_body, { total: COUNTS.All })}
                  </p>
                  <button
                     type="button"
                     className="lh-prism lh-btn"
                     onClick={() => {
                        handleFilterChange("All");
                        clearSearch();
                     }}
                  >
                     <PrismField />
                     {search.reset}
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
