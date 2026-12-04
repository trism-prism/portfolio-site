/** Types for count-fixtures.js, so src/ can import it without allowJs. */
export function countFixture<T extends Record<string, unknown>>(
   data: T,
   n: number,
): T;
