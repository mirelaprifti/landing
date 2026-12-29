import { ArrowRight, ArrowUpRight } from "lucide-react";
import { type ReactNode, useId } from "react";
import { getAssetPath } from "@/utils/assetPath";
import { GridOverlay } from "../GridOverlay";
import { Button } from "../ui/Button";
import { Footer } from "./Footer";
import { Navigation } from "./Navigation";
import "./marketing.css";

export function MarketingPage({
	path,
	children,
}: {
	path: string;
	children: ReactNode;
}) {
	return (
		<div className="ef-market relative min-h-screen antialiased">
			<Navigation skipToMain themeable activePath={path} />
			<GridOverlay />
			<main id="main-content" tabIndex={-1} className="relative pt-16">
				{children}
			</main>
			<Footer activePath={path} />
		</div>
	);
}

export type Motif =
	| "sheets"
	| "layers"
	| "signal"
	| "steps"
	| "structure"
	| "library"
	| "weave"
	| "mark"
	| "orbit";
const mark = getAssetPath(
	"/assets/effect-logo/Logo symbol/SVG/effect-logomark-black.svg",
);

// One continuous family of engraved contours. Use a single dot pitch and a soft falloff at the edges.
export function Illustration({ art }: { art: Motif }) {
	const uid = useId();
	const contours = Array.from({ length: 37 }, (_, i) => i);
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			className="ef-print"
			viewBox="-250 -136 500 272"
			aria-hidden="true"
		>
			<defs>
				<pattern
					id={`${uid}-paper`}
					patternUnits="userSpaceOnUse"
					width="5"
					height="5"
				>
					<circle cx="2.5" cy="2.5" r=".7" fill="currentColor" />
				</pattern>
				<pattern
					id={`${uid}-dots`}
					patternUnits="userSpaceOnUse"
					width="4"
					height="4"
				>
					<circle cx="2" cy="2" r="1.52" fill="currentColor" />
				</pattern>
				{art === "mark" && (
					<mask id={`${uid}-emblem`} style={{ maskType: "alpha" }}>
						<image href={mark} x="-90" y="-90" width="180" height="180" />
					</mask>
				)}
			</defs>
			<rect
				x="-250"
				y="-136"
				width="500"
				height="272"
				fill={`url(#${uid}-paper)`}
				opacity=".26"
			/>
			{art === "mark" && (
				<rect
					x="-90"
					y="-90"
					width="180"
					height="180"
					fill={`url(#${uid}-dots)`}
					mask={`url(#${uid}-emblem)`}
				/>
			)}
			{art === "structure" && (
				<g stroke="currentColor" strokeWidth="1.1">
					{[-2, -1, 0, 1, 2].map((x) => (
						<g
							key={x}
							transform={`translate(${x * 58} ${Math.abs(x) * 21 - 26})`}
						>
							<path
								d="M-26 -45 L0 -59 L26 -45 V49 L0 63 L-26 49 Z M-26 -45 L0 -31 L26 -45 M0 -31 V63"
								fill="none"
								strokeOpacity=".6"
							/>
							<path
								d="M0 -31 L26 -45 V49 L0 63Z"
								fill={`url(#${uid}-dots)`}
								stroke="none"
							/>
							<path
								d="M-26 -45 L0 -59 L26 -45 L0 -31 Z"
								fill={`url(#${uid}-paper)`}
								stroke="none"
							/>
						</g>
					))}
				</g>
			)}
			{art === "layers" &&
				[44, 0, -44].map((offset) => (
					<g key={offset} transform={`translate(0 ${offset})`}>
						<path
							d="M-126 0 0 -66 126 0 0 66Z"
							fill="var(--page-fade, white)"
							stroke="currentColor"
							strokeOpacity=".58"
						/>
						<path
							d="M-126 0 0 -66 126 0 0 66Z"
							fill={`url(#${uid}-dots)`}
							opacity={0.55 - offset / 150}
						/>
					</g>
				))}
			<g
				stroke="currentColor"
				fill="none"
				strokeLinecap="round"
				strokeWidth="1.1"
			>
				{contours.map((i) => {
					const t = i / 36;
					const opacity = (0.25 + 0.6 * Math.sin(Math.PI * t)).toFixed(3);
					switch (art) {
						case "sheets":
							return (
								<path
									key={i}
									d={`M-176 ${40 - 102 * t} Q-84 ${-46 - 126 * t} 0 ${100 - 130 * t} Q84 ${-46 - 126 * t} 176 ${40 - 102 * t}`}
									opacity={opacity}
								/>
							);
						case "weave":
							return (
								<path
									key={i}
									className="ef-weave-strand"
									style={{ animationDelay: `${-i * 170}ms` }}
									d={`M-248 ${-32 + 64 * t} C-90 ${-32 + 64 * t} -94 ${-218 + 210 * t} 0 0 S90 ${32 - 64 * t} 248 ${32 - 64 * t}`}
									opacity={opacity}
								/>
							);
						case "library":
							return (
								<path
									key={i}
									d="M-128 65V-70 H-111 V65Z M-95 65V-93 H-78 V65Z M-62 65V-80 H-45 V65Z M-29 65L21 -69 L37 -63 L-13 65Z M10 65L54 -52L69 -46L27 65Z"
									transform={`translate(${(i - 18) * 1.15 + 30} ${(18 - i) * 0.65 + 14})`}
									opacity={(0.12 + 0.008 * i).toFixed(3)}
									strokeWidth=".8"
								/>
							);
						case "steps":
							return (
								<path
									key={i}
									transform={`translate(${i * 2 - 36} ${i * 1.15 - 21})`}
									d="M-175 84H-101V42H-36V0H29V-42H94V-84H174"
									opacity={opacity}
								/>
							);
						case "orbit":
							return (
								<ellipse
									key={i}
									rx="135"
									ry="51"
									transform={`rotate(${i * 3 - 54})`}
									opacity={opacity}
								/>
							);
						case "signal": {
							const h = Math.round(
								3 +
									Math.cos((t - 0.5) * Math.PI) ** 2 *
										94 *
										(0.38 + 0.62 * Math.cos(12 * t) ** 2),
							);
							return (
								<path
									key={i}
									d={`M${(i - 18) * 10} ${-h} v${2 * h}`}
									strokeWidth="4"
									strokeDasharray=".15 6"
									opacity={opacity}
								/>
							);
						}
					}
					return null;
				})}
			</g>
		</svg>
	);
}

interface IntroProps {
	label: ReactNode;
	title: ReactNode;
	description?: ReactNode;
	art?: Motif;
	visual?: ReactNode;
	children?: ReactNode;
}

export function PageIntro({
	label,
	title,
	description,
	art,
	visual,
	children,
}: IntroProps) {
	return (
		<header className="ef-masthead">
			<div className="ef-width ef-masthead-grid">
				<div className="ef-masthead-copy">
					<div className="ef-label">{label}</div>
					<h1>{title}</h1>
					{description && <p>{description}</p>}
					{children && <div className="ef-masthead-actions">{children}</div>}
				</div>
				{(visual || art) && (
					<div className="ef-masthead-art">
						{visual || (art && <Illustration art={art} />)}
					</div>
				)}
			</div>
		</header>
	);
}

export function Action({
	href,
	children,
	secondary = false,
}: {
	href: string;
	children: ReactNode;
	secondary?: boolean;
}) {
	const external = href.startsWith("http");
	const Arrow = external ? ArrowUpRight : ArrowRight;
	return (
		<Button
			href={href.startsWith("/") ? getAssetPath(href) : href}
			variant={secondary ? "secondary" : "primary"}
			{...(external && { target: "_blank", rel: "noopener noreferrer" })}
		>
			{children}
			<Arrow size={16} aria-hidden="true" />
		</Button>
	);
}

export function SectionLinks({ children }: { children: ReactNode }) {
	return (
		<nav aria-label="On this page" className="ef-jumps">
			<div className="ef-width">{children}</div>
		</nav>
	);
}
