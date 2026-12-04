/** Types for resume-tex.js, so src/ can import it without allowJs. */
import type { CvJson } from "../../src/components/ui/CvViewerModal/cvTypes";

export function parseCv(tex: string): Omit<CvJson, "version" | "updated">;
export function careerFaults(text: string): string[];
