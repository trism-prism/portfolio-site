/* "How it's built" notes. Each one pins to the first visible element that
   matches its selector, so sections that have not rendered yet simply get
   their pin once they mount. The title and body of each note live in
   data/annotations.json, keyed by id; every claim there is checkable in this
   repo. validate-data.js reads the ids below and fails on copy without a pin
   or a pin without copy. An empty annotations.json means there are no notes
   yet: the nav and the search offer no "How it's built" button. */
import annotationCopy from "@content/annotations.json";
import { getUiCopy } from "@data/ui";

export interface Annotation {
   id: string;
   selector: string;
   /** Narrows the selector's matches, for a test CSS cannot say safely. */
   match?: (el: Element) => boolean;
   title: string;
   body: string;
}

type PinTarget = Pick<Annotation, "selector" | "match"> & { id: string };
const NOTES: Partial<Record<string, Pick<Annotation, "title" | "body">>> =
   annotationCopy;

/* Pins in reading order. */
const PINS: PinTarget[] = [
   {
      id: "palette",
      // The palette button, not its "How it's built" sibling: same class,
      // told apart by the label the nav gives it in data/ui.json. Compared
      // as a string, so a quote in the label cannot break a selector.
      selector: ".palette-trigger",
      match: (el) =>
         el.getAttribute("aria-label") === getUiCopy().nav.palette_label,
   },
   { id: "headline", selector: "#hero h1" },
   { id: "bust", selector: ".lh-portrait" },
   // The heading place the travelling mascot is at: its perch is a zero-size
   // anchor on the rule, and the sprite's frame box is the one with a size.
   { id: "mascot", selector: ".mascot-frame[data-shown]" },
   { id: "news", selector: ".news-graph" },
   { id: "projects", selector: ".project-grid" },
   { id: "contributions", selector: ".contribution-grid" },
   { id: "contact", selector: "#contact form" },
];

export const ANNOTATIONS: Annotation[] = PINS.flatMap(
   ({ id, selector, match }) => {
      const note = NOTES[id];
      return note ? [{ id, selector, match, ...note }] : [];
   },
);
