import type { TinaCMS } from "tinacms";

/**
 * Validator for required Tina `datetime` fields, used as `ui.validate`.
 *
 * Why it exists: a field's own `ui.validate` REPLACES Tina's built-in field
 * validator (tinacms picks `field.validate ?? plugin.validate`), and the
 * built-in one is the only place the admin form enforces `required: true`.
 * So a date field with a custom `validate` must check presence itself.
 *
 * Gotcha: for an empty required date, Tina's picker DISPLAYS the current
 * date/time but does not save it, so the field looks filled while the stored
 * value is empty. An empty date breaks the build: the GraphQL type is non-null
 * (`String!`), so the whole collection query fails and every page that lists
 * it fails to prerender.
 *
 * Return an error message (shown under the field, blocks saving) or
 * `undefined` when the value is valid. Future dates must stay allowed
 * (upcoming events are in the future).
 */
export const requiredDate = (value: string | undefined): string | undefined => {
	if (!value) {
		return "Vyberte datum v kalendáři – zobrazené datum se bez výběru neuloží.";
	}
	return undefined;
};

/**
 * List-level validator for a team member's "Úspěchy" (achievements), used as
 * `ui.validate` on the object list itself.
 *
 * Why at list level: clicking "+" on a Tina object list pushes an empty `{}`
 * item, and that item's own fields (with their `required` checks) are only
 * mounted once the item is opened. "Add, then save" therefore commits `- {}`;
 * the null `name`/`year` then fails the team query at build time and
 * /o-nas/tym cannot prerender. The list field itself is mounted whenever the
 * member is open, so this check runs on every save.
 *
 * `items` is `unknown` because Tina types object-list values as `string[]`,
 * while at runtime they are arrays of objects.
 */
export const requiredAchievementFields = (items: unknown): string | undefined => {
	if (!Array.isArray(items)) return undefined;
	const index = items.findIndex((a) => !a?.name || typeof a?.year !== "number");
	if (index === -1) return undefined;
	return `Úspěch č. ${index + 1}: vyplňte soutěž a rok, nebo úspěch smažte.`;
};

type RequiredField = { name: string; label: string };

/**
 * Finds the first list item that misses one of the `required` fields and
 * returns a message for the editor, or `undefined` when all are complete.
 */
export const findIncompleteItem = (
	items: unknown,
	required: RequiredField[],
): string | undefined => {
	if (!Array.isArray(items)) return undefined;
	for (const [index, item] of items.entries()) {
		const missing = required.filter((field) => !item?.[field.name]);
		if (missing.length > 0) {
			const title = item?.name ? ` („${item.name}“)` : "";
			const labels = missing.map((field) => field.label).join(", ");
			return `Neuloženo. Položka č. ${index + 1}${title}: doplňte ${labels}, nebo ji smažte.`;
		}
	}
	return undefined;
};

/**
 * Collection-level `ui.beforeSubmit` that refuses to save a list with an
 * incomplete item.
 *
 * Why not `ui.validate`: Tina only mounts the fields of the open screen, and
 * unmounted fields are not validated. An empty item added on the list screen
 * could still be saved from inside another item, and its null `date` would
 * then break the build. `beforeSubmit` runs on every save.
 *
 * Rejecting stops the save, but Tina does not show the reason, hence the alert.
 * The rejection is deliberately empty: with a reason, Tina marks the whole form
 * as invalid and then refuses to open any item, so the editor could not go and
 * complete the one that is missing something.
 */
export const blockIncompleteItems =
	(listName: string, required: RequiredField[]) =>
	async ({ values, cms }: { values: Record<string, unknown>; cms: TinaCMS }): Promise<void> => {
		const error = findIncompleteItem(values[listName], required);
		if (error) {
			cms.alerts.error(error);
			return Promise.reject();
		}
	};
