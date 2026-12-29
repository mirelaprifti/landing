import { readFileSync } from "node:fs";
import { ClosingArtwork } from "../components/landing/ClosingArtwork";
import type { Card } from "./cards";

const symbol = readFileSync(
	"public/assets/effect-logo/Logo symbol/SVG/effect-logomark-white.svg",
	"base64",
);
const ink = "#f3f3f4";
const paper = "#0b0b0d";
const strands = Array.from({ length: 45 }, (_, i) => i / 44);

// A still for each family of illustrations. Work in a shared 500px square,
// centered at the origin, with room for the contours to run off the edge.
export function Artwork({ art, number }: Card) {
	switch (art) {
		case "mark":
			return (
				<g color={ink} transform="scale(1.4)">
					<defs>
						<radialGradient id="mark-falloff">
							<stop offset=".48" stopColor="white" />
							<stop offset="1" stopColor="white" stopOpacity="0" />
						</radialGradient>
						<mask
							id="mark-frame"
							maskUnits="userSpaceOnUse"
							x="-245"
							y="-220"
							width="490"
							height="440"
						>
							<ellipse rx="245" ry="220" fill="url(#mark-falloff)" />
						</mask>
					</defs>
					<g mask="url(#mark-frame)">
						<ClosingArtwork mark={`data:image/svg+xml;base64,${symbol}`} />
					</g>
				</g>
			);
		case "number": {
			const size = number.length <= 2 ? 300 : Math.floor(750 / number.length);
			return (
				<g>
					{[0, 1, 2].map((i) => (
						<text
							key={i}
							x={4 - i * 7}
							y={size * 0.36 + 10 - i * 7}
							textAnchor="middle"
							fontWeight="700"
							fontSize={size}
							letterSpacing="-12"
							fill="url(#ink)"
							opacity={[0.15, 0.36, 1][i]}
						>
							{number}
						</text>
					))}
				</g>
			);
		}
		case "layers":
			return (
				<g>
					{[102, 0, -102].map((y) => (
						<g key={y} transform={`translate(0 ${y})`}>
							<path d="M-200 0 0 -109 200 0 0 109Z" fill={paper} />
							<path
								d="M-200 0 0 -109 200 0 0 109Z"
								fill="url(#ink)"
								opacity={0.62 - y / 300}
							/>
							<path
								d="M-200 0 0 109 200 0"
								fill="none"
								stroke={ink}
								strokeWidth="2"
								opacity=".8"
							/>
						</g>
					))}
				</g>
			);
		case "module":
			return (
				<g stroke={ink} strokeWidth="2" fill="none">
					{[0, 180].map((rotate) => (
						<g key={rotate} transform={`rotate(${rotate})`}>
							{[-1, 1].map((side) => (
								<g key={side} transform={`scale(1 ${side})`}>
									<path
										d="M75 26 H130 L208 104 H380 M48 66 H108 L192 150 H330"
										stroke="url(#trace)"
									/>
									<circle cx="130" cy="26" r="5" fill={ink} />
									<circle cx="108" cy="66" r="5" fill={paper} />
								</g>
							))}
							<path
								d="M90 0H330"
								strokeDasharray="1 9"
								strokeLinecap="round"
								strokeWidth="3"
								stroke="url(#trace)"
							/>
						</g>
					))}
					<path d="M0 -126 108 -64V64L0 126 -108 64V-64Z" fill={paper} />
					<path d="M0 -126 108 -64 0 0 -108 -64Z" fill="url(#ink)" />
					<path d="M0 0 108 -64V64L0 126Z" fill="url(#ink)" fillOpacity=".42" />
					<path
						d="M0 0 -108 -64V64L0 126Z"
						fill="url(#ink)"
						fillOpacity=".12"
					/>
				</g>
			);
		case "signal":
			return (
				<g
					stroke={ink}
					strokeLinecap="round"
					strokeWidth="6"
					strokeDasharray=".1 10"
				>
					{strands.map((t) => {
						const h =
							8 +
							Math.sin(t * Math.PI) ** 2 *
								205 *
								(0.3 + 0.7 * Math.cos(12 * t) ** 2);
						return (
							<path
								key={t}
								d={`M${(t - 0.5) * 506} ${-h} V${h}`}
								opacity={0.3 + 0.7 * Math.sin(t * Math.PI)}
							/>
						);
					})}
				</g>
			);
		case "pages":
			return (
				<g stroke={ink} fill="none" strokeWidth="1.8">
					{strands.map((t) => (
						<path
							key={t}
							opacity={0.36 + 0.6 * t}
							d={`M-202 ${124 - 235 * t} Q-96 ${48 - 362 * t} 0 ${190 - 242 * t} Q96 ${48 - 362 * t} 202 ${124 - 235 * t}`}
						/>
					))}
				</g>
			);
		case "orbit":
			return (
				<g stroke={ink} fill="none" strokeWidth="1.9">
					{strands.map((t) => (
						<ellipse
							key={t}
							rx="216"
							ry="89"
							transform={`rotate(${142 * t - 89})`}
							opacity={0.28 + 0.7 * Math.sin(t * Math.PI)}
						/>
					))}
				</g>
			);
		case "wave":
		case "weave":
			return (
				<g
					stroke="url(#strand)"
					fill="none"
					strokeWidth="2"
					strokeLinecap="round"
				>
					{strands.map((t, i) => {
						if (art === "wave" && i % 2) return null;
						const y = t * 178 - 89;
						const d =
							art === "weave"
								? `M-350 ${y} C-95 ${y} -122 ${-430 + 372 * t} 0 0 S110 ${-y} 350 ${-y}`
								: `M-300 ${-y * 0.6} C-122 ${-y * 0.6} ${-124 + t * 90} ${-360 + 148 * t} ${-22 + t * 110} ${-157 + 300 * t} C${60 + t * 110} ${46 + 452 * t} 192 ${-y * 1.5} 365 ${-y * 1.5}`;
						return (
							<path
								key={t}
								d={d}
								opacity={0.55 + 0.45 * Math.sin(t * Math.PI)}
							/>
						);
					})}
				</g>
			);
	}
}

export function Print() {
	return (
		<defs>
			<pattern id="ink" patternUnits="userSpaceOnUse" width="7" height="7">
				<circle cx="3.5" cy="3.5" r="2.85" fill={ink} />
			</pattern>
			<pattern id="paper" patternUnits="userSpaceOnUse" width="7" height="7">
				<circle cx="3.5" cy="3.5" r="1.05" fill={ink} />
			</pattern>
			<linearGradient
				id="trace"
				gradientUnits="userSpaceOnUse"
				x1="95"
				x2="244"
			>
				<stop stopColor={ink} stopOpacity=".96" />
				<stop offset="1" stopColor={ink} stopOpacity="0" />
			</linearGradient>
			<linearGradient
				id="strand"
				gradientUnits="userSpaceOnUse"
				x1="-242"
				x2="330"
			>
				<stop stopColor={ink} stopOpacity="0" />
				<stop offset=".35" stopColor={ink} />
				<stop offset=".78" stopColor={ink} stopOpacity=".94" />
				<stop offset="1" stopColor={ink} stopOpacity=".25" />
			</linearGradient>
			<radialGradient id="field">
				<stop stopColor="white" stopOpacity=".24" />
				<stop offset="1" stopColor="white" stopOpacity="0" />
			</radialGradient>
			<mask id="fade">
				<ellipse cx="929" cy="315" rx="480" ry="450" fill="url(#field)" />
			</mask>
		</defs>
	);
}
