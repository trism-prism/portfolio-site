/* Data and arithmetic for the contribution heatmap in the Stats GitHub card.
   The day counts come live from the public contributions API, as upstream's
   heatmap does (round 48, Tristan: "do it the same way that upstream does
   it"), so the current streak is as of the visit. The card headline keeps the
   weekly-synced totals, so the heatmap adds only what the sync does not carry:
   the grid itself and the current streak. */
import { getStatsCopy } from "@data/personal";
import { fillTemplate } from "@utils/fillTemplate";
import { formatCount } from "@utils/format";

export interface ContributionDay {
   /** ISO calendar date, YYYY-MM-DD. */
   date: string;
   count: number;
}

type Level = 0 | 1 | 2 | 3 | 4;

export interface CalendarCell extends ContributionDay {
   level: Level;
   /** Position in the day list; the DOM keys tooltips by it. */
   index: number;
   /** Week column (0 = oldest) and weekday row (0 = Sunday). */
   col: number;
   row: number;
}

interface MonthLabel {
   col: number;
   label: string;
}

export interface CalendarSummary {
   currentStreak: number;
   /** Calendar weeks with at least one contribution. */
   activeWeeks: number;
   /** Days with at least one contribution. */
   activeDays: number;
   /** The day with the most contributions (the latest on a tie). */
   bestDay: ContributionDay | null;
   /** The calendar month with the most contributions, as "Nov 2026". */
   busiestMonth: string | null;
}

interface CalendarModel {
   cells: CalendarCell[];
   /** Empty slots before the first day, so the first column starts on Sunday. */
   lead: number;
   weeks: number;
   months: MonthLabel[];
   summary: CalendarSummary;
}

/** The heatmap's labels and counted phrases (personal.json, under the GitHub
 *  card's stats copy). */
export const CALENDAR_COPY = getStatsCopy().platforms.github.calendar;

/** Weekday rows that carry a label (Sunday is row 0), as GitHub draws them. */
export const DAY_LABELS = [
   { row: 1, label: "Mon" },
   { row: 3, label: "Wed" },
   { row: 5, label: "Fri" },
] as const;

export const LEVELS: readonly Level[] = [0, 1, 2, 3, 4];

/** Columns a month label needs before the next one (or the grid end). */
const LABEL_SPAN = 3;
const DAYS_PER_WEEK = 7;

/** The grid's measures in CSS px, as calendar.css draws them. */
export const CALENDAR_GRID = { labels: 30, gap: 3, minCell: 11 } as const;

/**
 * How many of the newest weeks fit a heatmap `width` px wide with every cell
 * at least the tappable minimum. The site never scrolls sideways (S-6), so a
 * narrow card shows fewer weeks instead. An unmeasured width shows them all.
 */
export const fitWeeks = (width: number, weeks: number): number => {
   if (!(width > 0)) return weeks;
   const { labels, gap, minCell } = CALENDAR_GRID;
   // 1px spare, as in calendar.css, so rounding never tips the grid over.
   const fit = Math.floor((width - labels - 1 + gap) / (minCell + gap));
   return Math.max(1, Math.min(weeks, fit));
};
const DAY_MS = 86_400_000;
const API_URL = "https://github-contributions-api.jogruber.de/v4/";
const TIMEOUT_MS = 10_000;
const LOCALE = "en-US";

const DATE_FORMAT = new Intl.DateTimeFormat(LOCALE, {
   month: "short",
   day: "numeric",
   year: "numeric",
   timeZone: "UTC",
});
const MONTH_FORMAT = new Intl.DateTimeFormat(LOCALE, {
   month: "short",
   timeZone: "UTC",
});
const MONTH_YEAR_FORMAT = new Intl.DateTimeFormat(LOCALE, {
   month: "short",
   year: "numeric",
   timeZone: "UTC",
});

/** Midnight UTC of an ISO date; calendar dates carry no time zone. */
const toUtc = (iso: string): number => {
   const [year, month, day] = iso.split("-").map(Number);
   return Date.UTC(year, month - 1, day);
};

const dayNumber = (iso: string): number => Math.round(toUtc(iso) / DAY_MS);

const plural = (n: number, one: string, many: string): string =>
   fillTemplate(n === 1 ? one : many, { count: formatCount(n) });

export const formatDays = (n: number): string =>
   plural(n, CALENDAR_COPY.days_one, CALENDAR_COPY.days_many);

export const formatCalendarDate = (date: string): string =>
   DATE_FORMAT.format(toUtc(date));

export const formatContributions = (count: number): string =>
   count === 0
      ? CALENDAR_COPY.contributions_none
      : plural(
           count,
           CALENDAR_COPY.contributions_one,
           CALENDAR_COPY.contributions_many,
        );

/** "12 contributions on Sep 29, 2026", singular for 1, "No contributions" for 0. */
export const formatDayTip = ({ date, count }: ContributionDay): string =>
   fillTemplate(CALENDAR_COPY.tip, {
      what: formatContributions(count),
      when: formatCalendarDate(date),
   });

/** Five levels by quartile of the active days, so one huge day (an import, a
 *  bulk migration) does not flatten every other day into the palest green. */
export const bucketLevels = (counts: readonly number[]): Level[] => {
   const active = counts.filter((c) => c > 0).sort((a, b) => a - b);
   const quantile = (p: number) =>
      active[Math.floor(p * (active.length - 1))] ?? 0;
   const thresholds = [quantile(0.25), quantile(0.5), quantile(0.75)];
   return counts.map((c) => {
      if (c <= 0) return 0;
      return (1 + thresholds.filter((t) => c > t).length) as Level;
   });
};

/** Days that ran back from the last active day without a gap. A quiet last
 *  day does not break the run: today is not over yet. */
const currentStreak = (days: readonly ContributionDay[]): number => {
   let i = days.length - 1;
   if (days[i]?.count === 0) i -= 1;
   let streak = 0;
   let expected = i >= 0 ? dayNumber(days[i].date) : 0;
   while (i >= 0 && days[i].count > 0 && dayNumber(days[i].date) === expected) {
      streak += 1;
      expected -= 1;
      i -= 1;
   }
   return streak;
};

/** Calendar weeks in the year with at least one contribution. */
const activeWeeksOf = (days: readonly ContributionDay[]): number => {
   if (days.length === 0) return 0;
   const lead = new Date(toUtc(days[0].date)).getUTCDay();
   const weeks = new Set<number>();
   days.forEach((day, index) => {
      if (day.count > 0) weeks.add(Math.floor((lead + index) / DAYS_PER_WEEK));
   });
   return weeks.size;
};

const bestDayOf = (days: readonly ContributionDay[]): ContributionDay | null =>
   days.reduce<ContributionDay | null>(
      (best, day) =>
         day.count > 0 && (!best || day.count >= best.count) ? day : best,
      null,
   );

/** The month with the most contributions; a year can hold the same month
 *  twice (Nov to Nov), so it is named with its year. */
const busiestMonthOf = (days: readonly ContributionDay[]): string | null => {
   const totals = new Map<string, number>();
   for (const { date, count } of days) {
      const month = date.slice(0, 7);
      totals.set(month, (totals.get(month) ?? 0) + count);
   }
   let best: string | null = null;
   let most = 0;
   for (const [month, total] of totals) {
      if (total > most) {
         best = month;
         most = total;
      }
   }
   return best && MONTH_YEAR_FORMAT.format(toUtc(`${best}-01`));
};

/** What the heatmap adds to the synced headline numbers (which already carry
 *  the total and the longest streak). The streak follows calendar dates, so a
 *  missing date breaks it. */
export const summarize = (
   days: readonly ContributionDay[],
): CalendarSummary => ({
   currentStreak: currentStreak(days),
   activeWeeks: activeWeeksOf(days),
   activeDays: days.filter((day) => day.count > 0).length,
   bestDay: bestDayOf(days),
   busiestMonth: busiestMonthOf(days),
});

export interface CalendarTile {
   label: string;
   /** Undefined while the days load. */
   value?: string;
}

/** The phone view's four tiles (round 18, B): distinct live metrics that add to
 *  (never duplicate) the synced headline figures above. */
export const formatTiles = (summary?: CalendarSummary): CalendarTile[] => {
   const best = summary?.bestDay;
   return [
      {
         label: CALENDAR_COPY.active_weeks,
         value: summary && formatCount(summary.activeWeeks),
      },
      {
         label: CALENDAR_COPY.active_days,
         value: summary && formatCount(summary.activeDays),
      },
      {
         label: best
            ? fillTemplate(CALENDAR_COPY.best_day_on, {
                 date: formatCalendarDate(best.date),
              })
            : CALENDAR_COPY.best_day,
         value: summary && formatCount(best?.count ?? 0),
      },
      {
         label: CALENDAR_COPY.busiest_month,
         value: summary && (summary.busiestMonth ?? "–"),
      },
   ];
};

/** A month is labelled over the first column whose first day falls in it,
 *  skipping a label that would crowd its neighbour or run off the end. */
const monthLabels = (
   cells: readonly CalendarCell[],
   weeks: number,
): MonthLabel[] => {
   const labels: MonthLabel[] = [];
   let lastMonth = "";
   for (const cell of cells) {
      if (cell.row !== 0 && cell.index !== 0) continue;
      const month = cell.date.slice(0, 7);
      if (month === lastMonth) continue;
      lastMonth = month;
      labels.push({
         col: cell.col,
         label: MONTH_FORMAT.format(toUtc(cell.date)),
      });
   }
   if (labels.length > 1 && labels[1].col - labels[0].col < LABEL_SPAN) {
      labels.shift();
   }
   return labels.filter((l) => l.col + LABEL_SPAN <= weeks);
};

export const buildCalendar = (
   days: readonly ContributionDay[],
): CalendarModel => {
   const levels = bucketLevels(days.map((d) => d.count));
   const lead = days.length > 0 ? new Date(toUtc(days[0].date)).getUTCDay() : 0;
   const cells = days.map((day, index) => ({
      ...day,
      level: levels[index],
      index,
      col: Math.floor((lead + index) / DAYS_PER_WEEK),
      row: (lead + index) % DAYS_PER_WEEK,
   }));
   const weeks = Math.ceil((lead + days.length) / DAYS_PER_WEEK);
   return {
      cells,
      lead,
      weeks,
      months: monthLabels(cells, weeks),
      summary: summarize(days),
   };
};

/** Screen-reader summary for the grid, which is drawn as one image. */
export const describeCalendar = ({
   currentStreak: current,
}: CalendarSummary): string =>
   fillTemplate(CALENDAR_COPY.summary, {
      label: CALENDAR_COPY.label,
      current: CALENDAR_COPY.current,
      days: formatDays(current),
   });

const isDay = (value: unknown): value is ContributionDay => {
   const day = value as Partial<ContributionDay> | null;
   return (
      typeof day?.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
      typeof day.count === "number" &&
      day.count >= 0
   );
};

/** Keeps the date and count of every well-formed day, oldest first. */
export const parseContributions = (body: unknown): ContributionDay[] => {
   const list = (body as { contributions?: unknown } | null)?.contributions;
   if (!Array.isArray(list)) {
      throw new TypeError("Unexpected contributions payload");
   }
   return list
      .filter(isDay)
      .map(({ date, count }) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
};

const fetchContributions = async (
   username: string,
   signal: AbortSignal,
): Promise<ContributionDay[]> => {
   const timeout = AbortSignal.timeout(TIMEOUT_MS);
   const response = await fetch(
      `${API_URL}${encodeURIComponent(username)}?y=last`,
      {
         signal:
            typeof AbortSignal.any === "function"
               ? AbortSignal.any([signal, timeout])
               : timeout,
      },
   );
   if (!response.ok) {
      throw new Error(`Contributions request failed (${response.status})`);
   }
   return parseContributions(await response.json());
};

// Module-level cache: the section remounts (lazy loading, error boundary
// retries) without refetching. A failed or abandoned request is dropped so a
// later mount can try again.
interface Request {
   promise: Promise<ContributionDay[]>;
   controller: AbortController;
   users: number;
   abortTimer: number;
}
const pending = new Map<string, Request>();
const loaded = new Map<string, ContributionDay[]>();

export const readCachedContributions = (
   username: string,
): ContributionDay[] | undefined => loaded.get(username);

/**
 * Starts the year's request, or joins the one in flight. `release` drops
 * this caller's interest: once nobody is waiting the request is aborted, a
 * tick later, so a remount (StrictMode's rehearsal) joins it instead.
 */
export const loadContributions = (username: string) => {
   let request = pending.get(username);
   if (!request) {
      const controller = new AbortController();
      const forget = () => {
         if (pending.get(username) === request) pending.delete(username);
      };
      request = {
         promise: fetchContributions(username, controller.signal).then(
            (days) => {
               loaded.set(username, days);
               forget();
               return days;
            },
            (error: unknown) => {
               forget();
               throw error;
            },
         ),
         controller,
         users: 0,
         abortTimer: 0,
      };
      pending.set(username, request);
   }
   const mine = request;
   mine.users += 1;
   window.clearTimeout(mine.abortTimer);
   let released = false;
   return {
      promise: mine.promise,
      release: () => {
         if (released) return;
         released = true;
         mine.users -= 1;
         if (mine.users > 0) return;
         mine.abortTimer = window.setTimeout(() => {
            if (mine.users > 0 || pending.get(username) !== mine) return;
            pending.delete(username);
            mine.controller.abort();
         }, 0);
      },
   };
};

/** The visitor's calendar day as YYYY-MM-DD, to find today's cell. */
export const localDay = (date: Date): string =>
   [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
   ].join("-");
