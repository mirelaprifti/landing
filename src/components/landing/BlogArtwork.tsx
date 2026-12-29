import { useState } from "react";
import type { BlogPost } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { announcement, MODULE, majorVersion } from "./blogIndex";
import { moduleTitle } from "./moduleOfTheWeek";

function initials(title: string) {
	const words =
		title.replace(/^Introducing /i, "").match(/[\p{L}\p{N}]+/gu) ?? [];
	return words
		.slice(0, 3)
		.map((word) => word[0])
		.join("")
		.toUpperCase();
}

export function BlogArtwork({ post }: { post: BlogPost }) {
	if (post.card?.art === "audit") return <AuditArt />;
	if (post.card?.art === "sync") return <SyncArt />;
	if (post.tags.includes(MODULE)) return <ModuleArt post={post} />;
	const version = majorVersion(post);
	if (version) return <VersionArt version={version} />;
	if (announcement(post) === "product") return <InterfaceArt post={post} />;
	return <PrintArt post={post} />;
}

function InterfaceArt({ post }: { post: BlogPost }) {
	const [failed, setFailed] = useState(false);
	return (
		<svg viewBox="0 0 360 134" aria-hidden="true">
			{[2, 1, 0].map((n) => (
				<g key={n} transform={`translate(${90 + n * 18} ${35 - n * 10})`}>
					<rect
						width="146"
						height="85"
						rx="6"
						fill="var(--ef-panel)"
						stroke="currentColor"
						strokeOpacity={0.85 - n * 0.26}
					/>
					<path d="M0 16h146" stroke="currentColor" opacity=".22" />
					<path
						d="M10 8h.1m5 0h.1m5 0h.1"
						stroke="currentColor"
						strokeWidth="2.6"
						strokeLinecap="round"
						opacity=".65"
					/>
				</g>
			))}
			{post.logo && !failed ? (
				<image
					className="eb-ui-logo"
					href={post.logo.startsWith("/") ? getAssetPath(post.logo) : post.logo}
					onError={() => setFailed(true)}
					x="124"
					y="67"
					width="78"
					height="38"
				/>
			) : (
				<text
					x="163"
					y="98"
					textAnchor="middle"
					fill="currentColor"
					fontSize="34"
					fontWeight="600"
					letterSpacing="-1.5"
				>
					{initials(post.title)}
				</text>
			)}
		</svg>
	);
}

// A version printed on a drafting grid. Only stable major releases use this plate.
function VersionArt({ version }: { version: string }) {
	return (
		<svg viewBox="0 0 360 134" aria-hidden="true" fill="currentColor">
			<g stroke="currentColor" fill="none">
				<path
					d="M0 27H360 M0 107H360 M80 0V134 M280 0V134"
					opacity=".25"
					strokeDasharray="3 4"
				/>
				<path d="M0 67H360 M180 0V134" opacity=".12" />
				{[80, 280].flatMap((x) =>
					[27, 107].map((y) => (
						<path
							key={`${x}-${y}`}
							d={`M${x - 4} ${y}h8m-4 -4v8`}
							opacity=".8"
						/>
					)),
				)}
			</g>
			<text
				x="178"
				y="91"
				fontSize="69"
				fontWeight="560"
				textAnchor="middle"
				letterSpacing="-4"
			>
				v{version}
			</text>
		</svg>
	);
}

// Fit the published module name between the input and output ports.
function ModuleArt({ post }: { post: BlogPost }) {
	const name = moduleTitle(post).replace(/, Part \d+$/i, "");
	const label =
		name.length <= 18
			? name
			: post.packageName?.split("/").pop() || initials(name);
	const width = Math.min(196, Math.max(108, label.length * 14 + 34));
	const size = Math.min(24, (width - 26) / (label.length * 0.61));
	return (
		<svg
			className="eb-module-art"
			viewBox="0 0 360 134"
			aria-hidden="true"
			fill="none"
		>
			{[1, -1].map((side) => (
				<g
					key={side}
					transform={`translate(180 67) scale(${side} ${side}) translate(${width / 2} 0)`}
					stroke="currentColor"
				>
					<path
						d="M0 -14h20l24 -24h144 M0 14h36l24 24h128"
						strokeOpacity=".56"
					/>
					<path d="M0 0h185" strokeDasharray="3 4" opacity=".45" />
					<circle cx="20" cy="-14" r="3" fill="var(--ef-panel)" />
					<circle cx="36" cy="14" r="3" fill="currentColor" />
					<circle cx="58" cy="0" r="3" fill="var(--ef-panel)" />
				</g>
			))}
			<rect
				x={180 - width / 2}
				y="39"
				width={width}
				height="56"
				rx="8"
				fill="var(--ef-panel)"
				stroke="currentColor"
				strokeOpacity=".8"
			/>
			<text
				x="180"
				y="68"
				dominantBaseline="middle"
				textAnchor="middle"
				fontFamily="JetBrains Mono, monospace"
				fontSize={size}
				fontWeight="500"
				fill="currentColor"
			>
				{label}
			</text>
		</svg>
	);
}

function PrintArt({ post }: { post: BlogPost }) {
	const [failed, setFailed] = useState(false);
	return (
		<svg viewBox="0 0 360 134" aria-hidden="true" fill="currentColor">
			{post.coverImage && !failed ? (
				<image
					href={
						post.coverImage.startsWith("/")
							? getAssetPath(post.coverImage)
							: post.coverImage
					}
					onError={() => setFailed(true)}
					width="360"
					height="134"
					preserveAspectRatio="xMidYMid slice"
				/>
			) : (
				<>
					{[-12, -6, 0].map((angle) => (
						<rect
							key={angle}
							transform={`rotate(${angle} 180 67)`}
							x="120"
							y="22"
							width="120"
							height="90"
							rx="5"
							stroke="currentColor"
							strokeOpacity={1 + angle / 16}
							fill="var(--ef-panel)"
						/>
					))}
					<text
						x="180"
						y="81"
						fontSize="40"
						fontWeight="560"
						textAnchor="middle"
						letterSpacing="-2"
					>
						{initials(post.title)}
					</text>
				</>
			)}
		</svg>
	);
}

function SyncArt() {
	return (
		<svg
			viewBox="0 0 360 134"
			fill="none"
			stroke="currentColor"
			aria-hidden="true"
		>
			<g opacity=".18" strokeDasharray="3 4">
				<path d="M0 67H360M0 32H360M0 102H360" />
			</g>
			<path d="M0 67H124C148 67 149 32 173 32H228C253 32 254 67 278 67H360" />
			<path d="M76 67C100 67 101 102 125 102H181C205 102 206 67 230 67H280" />
			<path d="M120 67H234" strokeDasharray="3 4" strokeOpacity=".6" />
			{[
				[76, 67],
				[121, 67],
				[179, 32],
				[230, 32],
				[278, 67],
				[129, 102],
				[180, 102],
			].map(([x, y]) => (
				<circle
					key={x}
					cx={x}
					cy={y}
					r="5"
					fill="var(--ef-panel)"
					strokeWidth="1.6"
				/>
			))}
			<circle cx="230" cy="67" r="13" fill="currentColor" />
			<path
				d="m224 67 4 4 8-8"
				stroke="var(--ef-panel)"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}

function AuditArt() {
	return (
		<svg viewBox="0 0 360 134" fill="currentColor" aria-hidden="true">
			<defs>
				<pattern
					id="eb-dots"
					width="3.5"
					height="3.5"
					patternUnits="userSpaceOnUse"
				>
					<circle cx="1.75" cy="1.75" r="1.46" />
				</pattern>
				<g id="eb-count" fill="url(#eb-dots)">
					<path d="M87 52Q87 26 115 26Q143 26 143 50C143 64 135 70 123 79L106 92H144V107H86V94L116 67C124 60 126 57 126 51Q126 41 115 41Q104 41 104 52Z" />
					<path
						fillRule="evenodd"
						d="M181 26Q211 26 211 67Q211 108 181 108Q151 108 151 67Q151 26 181 26ZM181 41Q168 41 168 67Q168 93 181 93Q194 93 194 67Q194 41 181 41Z"
					/>
					<path d="M217 27H274V41L243 107H224L256 42H217Z" />
				</g>
			</defs>
			<use href="#eb-count" x="7" y="7" opacity=".12" />
			<use href="#eb-count" x="3.5" y="3.5" opacity=".24" />
			<use href="#eb-count" />
		</svg>
	);
}
