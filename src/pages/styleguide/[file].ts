import type { APIRoute, GetStaticPaths } from "astro";
import { strToU8, zipSync } from "fflate";
import guide from "../../../DESIGN.md?raw";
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
	"Adapt imports, data and callbacks to your project.",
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
