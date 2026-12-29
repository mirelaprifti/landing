import { readFileSync } from "node:fs";
import type { APIRoute, GetStaticPaths } from "astro";
import { strToU8, zipSync } from "fflate";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import guide from "../../../DESIGN.md?raw";
import starter from "../../../design-system/starter.html?raw";
import {
	catalog,
	example,
	names,
	sourcePath,
} from "../../components/landing/design-system/catalog";
import { Illustration } from "../../components/landing/MarketingPage";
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

function buildKit() {
	const entries: Record<string, Uint8Array> = {
		"starter.html": strToU8(starter),
	};
	for (const [name, value] of Object.entries(files)) {
		entries[name.endsWith(".css") ? `src/styles/${name}` : name] =
			strToU8(value);
	}
	for (const name of [
		"fonts.css",
		"inter-latin-wght-normal.woff2",
		"jetbrains-mono-latin-wght-normal.woff2",
		"inter-LICENSE.txt",
		"jetbrains-mono-LICENSE.txt",
	]) {
		entries[`fonts/${name}`] = readFileSync(`design-system/fonts/${name}`);
	}
	for (const color of ["black", "white"]) {
		for (const [folder, mark] of [
			["Combination mark", "logo"],
			["Logo symbol", "logomark"],
		]) {
			const file = `effect-${mark}-${color}.svg`;
			entries[`logos/${file}`] = readFileSync(
				`public/assets/effect-logo/${folder}/SVG/${file}`,
			);
		}
	}
	for (const art of ["layers", "signal", "orbit"] as const) {
		const svg = renderToStaticMarkup(createElement(Illustration, { art }), {
			identifierPrefix: art,
		});
		entries[`illustrations/${art}.svg`] = strToU8(svg);
	}
	return new Uint8Array(zipSync(entries));
}

export const GET: APIRoute = ({ params }) => {
	const file = params.file;
	if (!file) return new Response(null, { status: 404 });
	const zip = file === archive;
	const body = zip ? buildKit() : files[file];
	return new Response(body, {
		headers: {
			"Content-Type": zip ? "application/zip" : "text/plain; charset=utf-8",
			"Content-Disposition": `attachment; filename="${file}"`,
		},
	});
};
