import { readFileSync } from "node:fs";
import type { Card } from "./cards";
import { Artwork, Print } from "./og-art";
import { headline } from "./og-fonts";

const wordmark = readFileSync("public/assets/editorial/effect.svg", "base64");

export function OgTemplate(card: Card) {
	const { lines, size } = headline(card.title);
	const leading = size * 1.065;
	const first = 325 + size * 0.34 - ((lines.length - 1) * leading) / 2;
	return (
		<svg
			width="1200"
			height="630"
			viewBox="0 0 1200 630"
			xmlns="http://www.w3.org/2000/svg"
			xmlnsXlink="http://www.w3.org/1999/xlink"
			fontFamily="Inter"
			fill="#fafafa"
		>
			<Print />
			<rect width="1200" height="630" fill="#0b0b0d" />
			{card.art !== "mark" && (
				<rect width="1200" height="630" fill="url(#paper)" mask="url(#fade)" />
			)}
			<g transform="translate(926 315)">
				<Artwork {...card} />
			</g>
			<image
				x="72"
				y="65"
				width="176"
				height="50"
				xlinkHref={`data:image/svg+xml;base64,${wordmark}`}
			/>
			{card.section && (
				<g>
					<path d="M277 74V106" stroke="#525255" strokeWidth="2" />
					<text x="304" y="99" fontSize="26" fill="#c6c6ca" letterSpacing="-.6">
						{card.section}
					</text>
				</g>
			)}
			{lines.map((line, i) => (
				<text
					key={i}
					x="68"
					y={first + i * leading}
					fontSize={size}
					fontWeight="700"
					letterSpacing={-0.04 * size}
				>
					{line}
				</text>
			))}
			<text
				x="72"
				y="554"
				fill="#aaaab1"
				fontSize="26"
				letterSpacing="-.45"
				xmlSpace="preserve"
			>
				{card.detail || "effect.website"}
			</text>
		</svg>
	);
}
