import client from "../../tina/__generated__/client";
import { Maybe, TeamMembersTeamMember } from "../../tina/__generated__/types";
import { teamMembersQuery } from "../../tina/queries/teamQueries";

const TEAM_DOCUMENT = "ClenoveTymu.md";

type TeamMembersData = {
	teamMembers?: Maybe<{ teamMember?: Maybe<Maybe<TeamMembersTeamMember>[]> }>;
};

type ContentError = { message: string };

/**
 * Decides what a team response means for the page that asked for it.
 *
 * GraphQL can answer with data AND errors at once: an entry that breaks a
 * required field (e.g. an achievement without a name) comes back as `null` and
 * is reported in `errors`, while the rest of the document is intact.
 *
 * @param members        entries that survived, already without nulls
 * @param documentLoaded false when the team document itself did not come back
 * @param errors         GraphQL errors, or null when there were none
 * @returns the members to render; throw to fail the request instead
 */
function resolveTeamMembers(
	members: TeamMembersTeamMember[],
	documentLoaded: boolean,
	errors: ContentError[] | null,
): TeamMembersTeamMember[] {
	const messages = errors?.map((error) => error.message).join("; ");

	// Nothing usable came back (backend down, bad token, missing document, or
	// every entry invalid): fail loudly instead of rendering an empty page.
	if (!documentLoaded || (messages && members.length === 0)) {
		throw new Error(`Team content could not be loaded: ${messages || "no data"}`);
	}

	// Some entries are invalid but the rest is intact: keep the page up and
	// leave a trace in the server log.
	if (messages) {
		console.error(`[team] Invalid entries in ${TEAM_DOCUMENT} were skipped: ${messages}`);
	}

	return members;
}

/**
 * Team members for pages that render on demand.
 *
 * Uses `errorPolicy: "include"` so one invalid entry does not take the whole
 * page down; what to do with the errors is decided in `resolveTeamMembers`.
 */
export const getTeamMembers = async (): Promise<TeamMembersTeamMember[]> => {
	const { data, errors } = await client.request<TeamMembersData>(
		{
			query: teamMembersQuery,
			variables: { relativePath: TEAM_DOCUMENT },
			errorPolicy: "include" as const,
		},
		{},
	);

	const entries = data?.teamMembers?.teamMember;
	const members = (entries ?? []).filter(
		(member): member is TeamMembersTeamMember => member !== null && member !== undefined,
	);

	return resolveTeamMembers(members, Array.isArray(entries), errors);
};
