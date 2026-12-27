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

/**
 * Finds the first achievement ("Úspěch") of any team member that misses its
 * name or year and returns a message for the editor, or `undefined` when all
 * are complete.
 */
export const findIncompleteAchievement = (members: unknown): string | undefined => {
	if (!Array.isArray(members)) return undefined;
	for (const [memberIndex, member] of members.entries()) {
		if (!Array.isArray(member?.achievements)) continue;
		for (const [index, achievement] of member.achievements.entries()) {
			const missing: string[] = [];
			if (!achievement?.name) missing.push("soutěž");
			if (!Number.isFinite(achievement?.year)) missing.push("rok");
			if (missing.length > 0) {
				const who = member.name || `Člen týmu č. ${memberIndex + 1}`;
				const title = achievement?.name ? ` („${achievement.name}“)` : "";
				return `Neuloženo. ${who}, úspěch č. ${index + 1}${title}: doplňte ${missing.join(" a ")}, nebo úspěch smažte.`;
			}
		}
	}
	return undefined;
};

/**
 * Finds the first team member without a name and returns a message for the
 * editor, or `undefined` when all have one. A name of only spaces does not
 * count: the team page would show a card with no name.
 */
export const findUnnamedMember = (members: unknown): string | undefined => {
	if (!Array.isArray(members)) return undefined;
	const index = members.findIndex((member) => !member?.name?.trim());
	if (index === -1) return undefined;
	return `Neuloženo. Člen týmu č. ${index + 1}: doplňte jméno, nebo člena smažte.`;
};

/**
 * Collection-level `ui.beforeSubmit` that refuses to save the team while any
 * member has no name or has an incomplete achievement.
 *
 * Clicking "+" on "Člen týmu" or "Úspěchy" adds an empty item. Saved like that,
 * its null `name`/`year` fails the team query and /o-nas/tym cannot prerender.
 *
 * Why not `ui.validate` on the list: the new item is empty by definition, so
 * the form would be invalid at once and Tina would refuse to open the item to
 * fill it in. The alert and the empty rejection work as in
 * `blockIncompleteItems`.
 */
export const blockIncompleteTeam = async ({
	values,
	cms,
}: {
	values: Record<string, unknown>;
	cms: TinaCMS;
}): Promise<void> => {
	const error =
		findUnnamedMember(values.teamMember) ?? findIncompleteAchievement(values.teamMember);
	if (error) {
		cms.alerts.error(error);
		return Promise.reject();
	}
};
