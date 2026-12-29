import type { APIRoute, GetStaticPaths } from "astro";
import { strToU8, zipSync } from "fflate";
import guide from "../../../DESIGN.md?raw";
import agents from "../../../design-system/AGENTS.md?raw";
import review from "../../../design-system/REVIEW.md?raw";
import starter from "../../../design-system/starter.html?raw";
import {
	catalog,
	example,
	names,
	sourcePath,
} from "../../components/landing/design-system/catalog";
import tokens from "../../styles/effect-tokens.css?raw";

const components = [
	"# Effect website components",
	"These are prototype usage examples. The kit contains the token stylesheet and standalone HTML starter. React implementations live in the source paths below. Supply host data and callbacks, and map imports to local equivalents. Keep the host router, theme provider and asset base.",
	"Use MarketingPage for the marketing shell, PageIntro for its first heading and Action for navigation. Keep documentation search and playground controls in their existing shells. For custom forms, use visible labels, connect errors with aria-describedby and aria-invalid, and announce submission status. For dialogs, use a named native dialog, provide a close button and return focus to the opener.",
	...names.map((name) => {
		const [group, usage, states] = catalog[name];
		return [
			`## ${name} · ${group}`,
			usage,
			states,
			`Source — ${sourcePath(name)}`,
			["```tsx", example(name), "```"].join("\n"),
		].join("\n\n");
	}),
].join("\n\n");

const files: Record<string, string> = {
	"DESIGN.md": guide,
	"effect-tokens.css": tokens,
	"AGENTS.md": agents,
	"REVIEW.md": review,
	"COMPONENTS.md": components,
};
const archive = "effect-design-system.zip";
export const getStaticPaths: GetStaticPaths = () =>
	[...Object.keys(files), archive].map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) => {
	const file = params.file;
	if (!file) return new Response(null, { status: 404 });
	const zip = file === archive;
	const body = zip
		? new Uint8Array(
				zipSync(
					Object.fromEntries(
						Object.entries({ ...files, "starter.html": starter }).map(
							([name, value]) => [
								name.endsWith(".css") ? `src/styles/${name}` : name,
								strToU8(value),
							],
						),
					),
				),
			)
		: files[file];
	return new Response(body, {
		headers: {
			"Content-Type": zip ? "application/zip" : "text/plain; charset=utf-8",
			"Content-Disposition": `attachment; filename="${file}"`,
		},
	});
};
