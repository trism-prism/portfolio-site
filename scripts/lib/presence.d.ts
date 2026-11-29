/** Types for presence.js, so src/ can import it without allowJs. */
export const SECTION_CONTENT: Record<
   string,
   (data: Record<string, unknown>) => boolean
>;
export function presentSectionIds(
   ids: readonly string[],
   data: Record<string, unknown>,
): string[];
export function hasBuildNotes(annotations: unknown): boolean;
