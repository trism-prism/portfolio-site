/**
 * The no-orphan rule (spec 6.05): on desks the cards after the spotlight
 * sit three across on a six-column grid, and the last row is never one card
 * alone. A remainder of two fills its row as halves; a remainder of one
 * turns the last four into two rows of two (so Featured is the spotlight
 * over a 2 x 2). One card alone keeps a third's width, centred. Returns each
 * card's desk span: 2 (a third), 3 (a half) or 0 (the spotlight's full row).
 */
export const deskSpans = (count: number, spotlight: boolean): number[] => {
   const lead = spotlight ? 1 : 0;
   const n = count - lead;
   const spans = Array.from({ length: n }, () => 2);
   if (n % 3 === 2) spans.splice(n - 2, 2, 3, 3);
   if (n % 3 === 1 && n >= 4) spans.splice(n - 4, 4, 3, 3, 3, 3);
   return [...(spotlight ? [0] : []), ...spans];
};
