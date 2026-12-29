import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export const font = {
	loadSystemFonts: false,
	defaultFontFamily: "Inter",
	fontFiles: ["Regular", "Bold"].map((weight) =>
		resolve(`src/og/fonts/Inter-${weight}.ttf`),
	),
};

// Measure the actual outlines at 100px using the same font and renderer as the PNG.
const metrics = new Map<string, number>();
function measure(line: string) {
	const cached = metrics.get(line);
	if (cached !== undefined) return cached;
	const text = createElement(
		"text",
		{ fontSize: 100, fontWeight: 700, letterSpacing: -4, y: 100 },
		line,
	);
	const svg = renderToStaticMarkup(
		createElement(
			"svg",
			{ xmlns: "http://www.w3.org/2000/svg", width: 8000, height: 150 },
			text,
		),
	);
	const width = new Resvg(svg, { font }).getBBox()?.width ?? 0;
	metrics.set(line, width);
	return width;
}

// Balance adjacent lines instead of leaving a word on its own. Preserve
// intentional breaks in short display headlines and fit long module names.
export function headline(title: string) {
	const words = title.trim().split(/\s+/);
	const maxWidth = 598;
	const sizeOf = (lines: string[]) =>
		Math.min(
			100,
			292 / lines.length,
			(maxWidth * 100) / Math.max(...lines.map(measure)),
		);
	let lines = title.split("\n");
	if (lines.length === 1) {
		const widths = words.map(measure);
		for (let count = 2; count <= Math.min(4, words.length); count++) {
			if (sizeOf(lines) >= 70) break;
			const next: string[] = [];
			let start = 0;
			for (let remaining = count; remaining > 1; remaining--) {
				const target =
					widths.slice(start).reduce((sum, w) => sum + w + 22, 0) / remaining;
				let total = widths[start] + 22;
				let end = start + 1;
				while (
					end <= words.length - remaining &&
					total + (widths[end] + 22) / 2 < target
				) {
					total += widths[end++] + 22;
				}
				next.push(words.slice(start, end).join(" "));
				start = end;
			}
			next.push(words.slice(start).join(" "));
			if (sizeOf(next) > sizeOf(lines)) lines = next;
		}
	}
	return { lines, size: Math.floor(sizeOf(lines)) };
}
