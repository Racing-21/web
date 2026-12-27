import { Collection } from "tinacms";
import { blockIncompleteTeam } from "./validators";

enum teamRoles {
	acceptanceMechanic = "Přijímací technik",
	driver = "Řidič",
	navigator = "Navigátor",
	mechanic = "Mechanik",
	videoCrew = "Video tým",
	photographer = "Fotograf",
	chiefMechanic = "Hlavní mechanik",
	catering = "Catering",
	teamCoordinator = "Koordinátor týmu",
	scout = "Průzkum trati",
	prManager = "PR manažer",
	founder = "Zakladatel týmu",
}

// A member just added with "+" is an empty item, so every field can be missing.
type TeamMemberItem = { name?: string; role?: string[] };

/**
 * Label of a member in the admin list, e.g. "NAVIGÁTOR - Jana Nová".
 *
 * Tina calls `itemProps` while rendering the list, so an exception here takes
 * down the whole admin screen, not just one row.
 */
const memberLabel = (role: string | undefined, name: string | undefined): string => {
	const title = name?.trim() || "⚠ Nevyplněný člen týmu";
	return role ? `${role.toUpperCase()} - ${title}` : title;
};

export const TeamMemberCollection: Collection = {
	name: "teamMembers",
	label: "Členové týmu",
	path: "tym",
	ui: {
		beforeSubmit: blockIncompleteTeam,
	},
	fields: [
		{
			name: "teamMember",
			label: "Člen týmu",
			type: "object",
			list: true,
			templates: [
				{
					name: "racingTeam",
					label: "Závodníci",
					ui: {
						itemProps: (item: TeamMemberItem) => {
							const role = item?.role?.[0];
							const roleLabel = teamRoles[role as keyof typeof teamRoles] ?? role;
							return { label: memberLabel(roleLabel, item?.name) };
						},
					},
					fields: [
						{
							type: "string",
							name: "name",
							label: "Jméno",
							isTitle: true,
							required: true,
						},
						{
							type: "string",
							name: "sex",
							label: "Pohlaví",
							list: true,
							options: [
								{
									value: "F",
									label: "Žena",
								},
								{
									value: "M",
									label: "Muž",
								},
							],
						},
						{
							type: "string",
							name: "role",
							label: "Role",
							list: true,
							options: [
								{
									value: "driver",
									label: "Řidič",
								},
								{
									value: "navigator",
									label: "Navigátor/ka",
								},
								{
									value: "mechanic",
									label: "Mechanik",
								},
								{
									value: "founder",
									label: "Zakladatel týmu",
								},
							],
						},
						{
							type: "object",
							name: "achievements",
							label: "\u00DAsp\u011Bchy",
							ui: {
								itemProps: (item: { name?: string }) => {
									return { label: item?.name || "⚠ Nevyplněný úspěch" };
								},
							},
							list: true,
							fields: [
								{
									type: "string",
									name: "name",
									label: "Sout\u011B\u017E",
									isTitle: true,
									required: true,
								},
								{
									type: "number",
									name: "year",
									label: "Rok",
									required: true,
								},
								{
									type: "number",
									name: "ranking",
									label: "Um\u00EDst\u011Bn\u00ED",
									required: false,
								},
								{
									type: "string",
									name: "category",
									label: "Kategorie",
									required: false,
								},
							],
						},
						{
							type: "rich-text",
							name: "about",
							label: "Bio",
						},
						{
							type: "image",
							name: "image",
							label: "Profilov\u00E1 fotografie",
						},
					],
				},
				{
					name: "backOffice",
					label: "Realizační tým",
					ui: {
						itemProps: (item: TeamMemberItem) => {
							return { label: memberLabel(item?.role?.[0], item?.name) };
						},
					},
					fields: [
						{
							type: "string",
							name: "name",
							label: "Jméno",
							isTitle: true,
							required: true,
						},
						{
							type: "string",
							name: "role",
							label: "Role",
							list: true,
							options: [
								{
									value: "acceptanceMechanic",
									label: "Přijímací technik",
								},
								{
									value: "chiefMechanic",
									label: "Hlavní mechanik",
								},
								{
									value: "teamCoordinator",
									label: "Koordinátor týmu",
								},
								{
									value: "videoCrew",
									label: "Video tým",
								},
								{
									value: "photographer",
									label: "Fotograf",
								},
								{
									value: "catering",
									label: "Catering",
								},
								{
									value: "prManager",
									label: "PR Manager",
								},
								{
									value: "mechanic",
									label: "Mechanik",
								},
								{
									value: "scout",
									label: "Průzkum trati",
								},
							],
						},
						{
							type: "string",
							name: "sex",
							label: "Pohlaví",
							list: true,
							options: [
								{
									value: "F",
									label: "Žena",
								},
								{
									value: "M",
									label: "Muž",
								},
							],
						},
						{
							type: "image",
							name: "image",
							label: "Profilov\u00E1 fotografie",
						},
					],
				},
			],
		},
	],
};
