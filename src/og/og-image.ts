import { Resvg } from "@resvg/resvg-js";
import { renderToStaticMarkup } from "react-dom/server";
import type { Card } from "./cards";
import { font } from "./og-fonts";
import { OgTemplate } from "./og-template";

export function generateOgImage(card: Card) {
	const svg = renderToStaticMarkup(OgTemplate(card));
	return Buffer.from(new Resvg(svg, { font }).render().asPng());
}
