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
