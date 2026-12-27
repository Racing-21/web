import { Collection } from "tinacms";
import { BulkImageSelector } from "@/components/BulkImageSelector";
import { toDayOnly } from "@/utils/date";
import { blockIncompleteItems, requiredDate } from "./validators";

export const NewsCollection: Collection = {
	name: "aktuality",
	label: "Aktuality",
	path: "content/aktuality",
	ui: {
		beforeSubmit: blockIncompleteItems("aktuality", [
			{ name: "name", label: "titulek" },
			{ name: "slug", label: "URL název" },
			{ name: "date", label: "datum" },
		]),
	},
	fields: [
		{
			name: "aktuality",
			label: "Aktuality",
			type: "object",
			list: true,
			ui: {
				itemProps: (item: { name: string }) => {
					// Field values are accessed by item?.<Field name>
					return { label: item?.name };
				},
				// Tina shows today in an empty date field without storing it
				defaultItem: () => ({ date: toDayOnly(new Date().toISOString()) }),
			},
			fields: [
				{
					type: "string",
					name: "name",
					label: "Titulek",
					isTitle: true,
					required: true,
				},
				{
					type: "string",
					name: "slug",
					label: "URL název",
					required: true,
				},
				{
					type: "string",
					name: "coverImageAlignment",
					label: "Zarovnat úvodní obrázek",
					options: [
						{
							value: "top",
							label: "Nahoru",
						},
						{
							value: "center",
							label: "Na střed",
						},
						{
							value: "bottom",
							label: "Na spod",
						},
					],
				},
				{
					type: "datetime",
					name: "date",
					label: "Datum",
					required: true,
					ui: {
						// No timeFormat: only the day matters, so the time picker is hidden
						dateFormat: "YYYY-MM-DD",
						parse: (value: string) => value && toDayOnly(value),
						validate: requiredDate,
					},
				},
				{
					type: "string",
					name: "shortDescription",
					label: "Krátký popis",
					required: true,
				},
				{
					type: "rich-text",
					name: "longDescription",
					label: "Text zprávy",
					required: true,
					isBody: true,
				},
				{
					type: "image",
					name: "image",
					label: "Úvodní obrázek",
				},
				{
					ui: {
						// @ts-expect-error - custom tina component has incompatible types
						component: (props) => BulkImageSelector(props),
					},
					type: "image",
					name: "gallery",
					label: "Fotogalerie",
					list: true,
				},
			],
		},
	],
};
