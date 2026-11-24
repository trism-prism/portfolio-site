import {
   useEffect,
   useId,
   useLayoutEffect,
   useMemo,
   useRef,
   useState,
   type CSSProperties,
} from "react";
import { useInView } from "motion/react";
import useBreakpoint from "@hooks/useBreakpoint";
import useMotionPreference from "@hooks/useMotionPreference";
import {
   CALENDAR_COPY,
   DAY_LABELS,
   LEVELS,
   buildCalendar,
   describeCalendar,
   fitWeeks,
   formatCalendarDate,
   formatContributions,
   formatDayTip,
   formatDays,
   formatTiles,
   loadContributions,
   readCachedContributions,
   type CalendarCell,
   type CalendarSummary,
   type ContributionDay,
} from "./calendarData";
import { LOADING, type LoadState } from "@/types/loadState";
import "./calendar.css";

type Contributions = LoadState<ContributionDay[]>;

/** pending: loaded but not yet on screen; wave: revealing; static: Reduced. */
type Reveal = "pending" | "wave" | "static";

// The skeleton draws a full year (or as much as fits) so the card keeps its
// size when data lands.
const SKELETON_WEEKS = 53;
const SKELETON_KEYS = Array.from(
   { length: SKELETON_WEEKS * 7 },
   (_, i) => `skeleton-${i}`,
);
const TIP_GAP = 8;

const initialState = (username: string): Contributions => {
   const data = readCachedContributions(username);
   return data ? { status: "ready", data } : LOADING;
};

const revealFor = (reduced: boolean, inView: boolean): Reveal => {
   if (reduced) return "static";
   return inView ? "wave" : "pending";
};

const cellIndex = (target: EventTarget | null): number | null => {
   const cell =
      target instanceof Element
         ? target.closest<HTMLElement>("[data-i]")
         : null;
   return cell ? Number(cell.dataset.i) : null;
};

// --col/--row drive the diagonal reveal delay; the first cell starts on its
// weekday row and the rest flow down the columns after it. `first` is the
// oldest week shown; a trimmed grid starts on a whole week, so needs no lead.
const cellStyle = (
   cell: CalendarCell,
   lead: number,
   first: number,
): CSSProperties =>
   ({
      "--col": cell.col - first,
      "--row": cell.row,
      gridRowStart: cell.index === 0 && lead > 0 ? lead + 1 : undefined,
   }) as CSSProperties;

interface Fact {
   label: string;
   value?: string;
}

/** A placeholder while loading, then the current streak. */
const factsFor = (summary?: CalendarSummary): Fact[] => [
   {
      label: CALENDAR_COPY.current,
      value: summary && formatDays(summary.currentStreak),
   },
];

interface ContributionCalendarProps {
   username: string;
}

/** A year of GitHub contributions as a 53-week heatmap. Cells fill the width
 *  and never drop below a tappable minimum; where a year doesn't fit (tablet
 *  widths) the heatmap shows the newest weeks that do, since the site never
 *  scrolls sideways (S-6). On phones it is four number tiles instead, no
 *  chart (round 18, B). Data loads live; on any failure the heatmap stays out
 *  of the card. */
const ContributionCalendar = ({
   username,
}: Readonly<ContributionCalendarProps>) => {
   const { reducedMotion } = useMotionPreference();
   const { isMobile } = useBreakpoint();
   const [state, setState] = useState<Contributions>(() =>
      initialState(username),
   );
   const [active, setActive] = useState<number | null>(null);
   const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
   const pickerId = useId();
   const rootRef = useRef<HTMLDivElement>(null);
   const bodyRef = useRef<HTMLDivElement>(null);
   const [bodyWidth, setBodyWidth] = useState(0);
   const gridRef = useRef<HTMLDivElement>(null);
   const tipRef = useRef<HTMLDivElement>(null);
   const inView = useInView(rootRef, { once: true, amount: 0.3 });

   useEffect(() => {
      if (state.status !== "loading") return;
      let live = true;
      loadContributions(username).then(
         (days) => {
            if (live) setState({ status: "ready", data: days });
         },
         (error: unknown) => {
            console.warn("GitHub contributions failed to load:", error);
            if (live) setState({ status: "error" });
         },
      );
      return () => {
         live = false;
      };
   }, [username, state.status]);

   const model = useMemo(
      () => (state.status === "ready" ? buildCalendar(state.data) : null),
      [state],
   );

   // Measure the heatmap so it shows only the weeks that fit.
   useLayoutEffect(() => {
      const body = bodyRef.current;
      if (!body) return;
      const measure = () => setBodyWidth(body.clientWidth);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(body);
      return () => observer.disconnect();
   }, [isMobile]);

   // Hover shows the tip on fine pointers; on touch a tap opens it and a
   // second tap on the same day closes it.
   useEffect(() => {
      const grid = gridRef.current;
      if (!grid || !model) return;
      let pointerType = "mouse";
      const onDown = (event: PointerEvent) => {
         pointerType = event.pointerType;
      };
      const onMove = (event: PointerEvent) => {
         if (event.pointerType !== "touch") setActive(cellIndex(event.target));
      };
      const onLeave = (event: PointerEvent) => {
         if (event.pointerType !== "touch") setActive(null);
      };
      const onClick = (event: MouseEvent) => {
         if (pointerType !== "touch") return;
         const index = cellIndex(event.target);
         setActive((current) => (current === index ? null : index));
      };
      grid.addEventListener("pointerdown", onDown);
      grid.addEventListener("pointermove", onMove);
      grid.addEventListener("pointerleave", onLeave);
      grid.addEventListener("click", onClick);
      return () => {
         grid.removeEventListener("pointerdown", onDown);
         grid.removeEventListener("pointermove", onMove);
         grid.removeEventListener("pointerleave", onLeave);
         grid.removeEventListener("click", onClick);
      };
   }, [model, isMobile]);

   // A tap anywhere outside the grid closes an open tip.
   useEffect(() => {
      if (active === null) return;
      const close = (event: PointerEvent) => {
         if (!gridRef.current?.contains(event.target as Node)) setActive(null);
      };
      document.addEventListener("pointerdown", close);
      return () => document.removeEventListener("pointerdown", close);
   }, [active]);

   // Place the tip above its cell, clamped to the heatmap width (which is the
   // card content width), and mark the cell.
   useLayoutEffect(() => {
      const tip = tipRef.current;
      const root = rootRef.current;
      const cell = gridRef.current?.querySelector<HTMLElement>(
         `[data-i="${active}"]`,
      );
      if (!tip || !root || !cell) return;
      const box = root.getBoundingClientRect();
      const rect = cell.getBoundingClientRect();
      const centered =
         rect.left + rect.width / 2 - box.left - tip.offsetWidth / 2;
      const x = Math.max(0, Math.min(centered, box.width - tip.offsetWidth));
      const y = rect.top - box.top - tip.offsetHeight - TIP_GAP;
      tip.style.transform = `translate(${x}px, ${y}px)`;
      cell.dataset.active = "";
      return () => {
         delete cell.dataset.active;
      };
   }, [active, model]);

   // Mark the picked day the same way, so the cell list stays memoized.
   useLayoutEffect(() => {
      const cell = gridRef.current?.querySelector<HTMLElement>(
         `[data-i="${selectedIndex}"]`,
      );
      if (!cell) return;
      cell.dataset.selected = "";
      return () => {
         delete cell.dataset.selected;
      };
   }, [selectedIndex, model, isMobile]);

   const totalWeeks = model?.weeks ?? SKELETON_WEEKS;
   const shownWeeks = fitWeeks(bodyWidth, totalWeeks);
   const first = totalWeeks - shownWeeks;

   const cells = useMemo(() => {
      if (!model) return null;
      const lastIndex = model.cells.length - 1;
      return model.cells
         .filter((cell) => cell.col >= first)
         .map((cell) => (
            <span
               key={cell.date}
               className="cal-cell"
               data-i={cell.index}
               data-level={cell.level}
               data-today={cell.index === lastIndex || undefined}
               style={cellStyle(cell, model.lead, first)}
            />
         ));
   }, [model, first]);

   const dateOptions = useMemo(
      () =>
         model?.cells
            .map((cell) => (
               <option key={cell.date} value={cell.index}>
                  {formatCalendarDate(cell.date)}
               </option>
            ))
            .reverse(),
      [model],
   );

   // A day older than the weeks shown still reads out its count; only the
   // shown ones are marked in the heatmap.
   const selectDay = (index: number) => setSelectedIndex(index);

   if (state.status === "error" || model?.cells.length === 0) return null;

   const summary = model?.summary;

   // Phones: the year as four numbers, no chart (round 18, B). The headline
   // above already carries the total and the longest streak.
   if (isMobile) {
      return (
         <div ref={rootRef} className="cal" aria-busy={!model}>
            <dl className="cal-tiles">
               {formatTiles(summary).map((tile) => (
                  <div key={tile.label} className="lh-plate lh-stat cal-tile">
                     <dt className="lh-stat-note">{tile.label}</dt>
                     <dd className="lh-stat-value">
                        {tile.value ? (
                           <span>{tile.value}</span>
                        ) : (
                           <span className="skeleton cal-fact-skeleton" />
                        )}
                     </dd>
                  </div>
               ))}
            </dl>
         </div>
      );
   }

   const activeCell = active === null ? undefined : model?.cells[active];
   const selected = model?.cells[selectedIndex ?? model.cells.length - 1];
   const bodyStyle = { "--weeks": shownWeeks } as CSSProperties;

   return (
      <div ref={rootRef} className="cal" aria-busy={!model}>
         <div
            ref={bodyRef}
            className="cal-body"
            role="img"
            aria-label={
               summary ? describeCalendar(summary) : CALENDAR_COPY.loading
            }
            style={bodyStyle}
         >
            <div className="cal-days" aria-hidden="true">
               {DAY_LABELS.map(({ row, label }) => (
                  <span key={label} style={{ gridRow: row + 1 }}>
                     {label}
                  </span>
               ))}
            </div>
            <div className="cal-weeks">
               <div className="cal-months" aria-hidden="true">
                  {model?.months
                     .filter(({ col }) => col >= first)
                     .map(({ col, label }) => (
                        <span
                           key={col}
                           style={{ gridColumnStart: col - first + 1 }}
                        >
                           {label}
                        </span>
                     ))}
               </div>
               <div
                  ref={gridRef}
                  className="cal-grid"
                  data-reveal={model ? revealFor(reducedMotion, inView) : null}
                  data-loading={model ? undefined : ""}
                  aria-hidden="true"
               >
                  {cells ??
                     SKELETON_KEYS.slice(0, shownWeeks * 7).map((key) => (
                        <span key={key} className="cal-cell" />
                     ))}
               </div>
            </div>
         </div>

         <div className="cal-foot">
            <dl className="cal-facts">
               {factsFor(summary).map((fact) => (
                  <div key={fact.label}>
                     <dt>{fact.label}</dt>
                     <dd>
                        {fact.value ?? (
                           <span className="skeleton cal-fact-skeleton" />
                        )}
                     </dd>
                  </div>
               ))}
            </dl>
            <div className="cal-legend" aria-hidden="true">
               <span>{CALENDAR_COPY.less}</span>
               {LEVELS.map((level) => (
                  <span key={level} className="cal-swatch" data-level={level} />
               ))}
               <span>{CALENDAR_COPY.more}</span>
            </div>
         </div>

         {selected && (
            <div className="cal-picker">
               <select
                  id={pickerId}
                  aria-label={CALENDAR_COPY.label}
                  aria-describedby={`${pickerId}-count`}
                  value={selected.index}
                  onChange={(event) =>
                     selectDay(Number(event.currentTarget.value))
                  }
               >
                  {dateOptions}
               </select>
               <output id={`${pickerId}-count`} htmlFor={pickerId}>
                  {formatContributions(selected.count)}
               </output>
            </div>
         )}

         {activeCell && (
            <div ref={tipRef} className="cal-tip" aria-hidden="true">
               {formatDayTip(activeCell)}
            </div>
         )}
      </div>
   );
};

export default ContributionCalendar;
