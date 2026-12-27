/**
 * Date helpers shared by the site and the Tina admin.
 *
 * Tina has no date-only type, so a day is stored as noon UTC on that day
 * (`2025-07-14T12:00:00.000Z`). Noon falls on the same day in Czech time and in
 * UTC, where the site is rendered, so the shown day cannot shift.
 */

/** Reduces a picked date to its day, as seen by the editor's browser. */
export const toDayOnly = (value: string): string => {
	const date = new Date(value);
	return new Date(
		Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12),
	).toISOString();
};

/** Formats a date in Czech, in Czech time, wherever the code runs. */
export const formatDate = (date: string, options?: Intl.DateTimeFormatOptions): string =>
	new Date(date).toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague", ...options });

/**
 * Returns a copy of `items` ordered from the newest date to the oldest.
 * Items from the same day keep their original (Tina) order.
 */
export const sortNewestFirst = <T extends { date: string }>(items: T[]): T[] =>
	// ISO dates sort correctly as text; equal days compare as 0, so the order is kept
	[...items].sort((a, b) => b.date.localeCompare(a.date));
