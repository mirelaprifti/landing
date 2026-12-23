import { motion, useReducedMotion } from "motion/react";
import type { SearchFrame } from "./searchRun";

const settle = [0.37, 0, 0.22, 1] as const;
const beat = {
	inject: 0.44,
	search: 0.64,
	failure: 0.47,
	validate: 0.6,
	trace: 0.65,
};

export const features = [
	"Dependency injection",
	"Structured concurrency",
	"Typed errors",
	"Scheduling",
	"Unified schema",
	"Built-in tracing",
] as const;

export type Feature = (typeof features)[number];

function Port({
	x,
	y = 40,
	filled = false,
}: {
	x: number;
	y?: number;
	filled?: boolean;
}) {
	return (
		<circle cx={x} cy={y} r={3.5} className={filled ? "ef-lit" : "ef-port"} />
	);
}

// A short moving stroke follows the exact geometry of the underlying wire.
function Signal({ d, duration }: { d: string; duration: number }) {
	const reduced = useReducedMotion();
	if (reduced) return null;
	return (
		<motion.path
			d={d}
			strokeWidth={4}
			initial={{ pathLength: 0, pathOffset: 0 }}
			animate={{
				opacity: [0, 1, 1, 0],
				pathLength: [0, 0.07, 0.07, 0],
				pathOffset: [0, -0.16, -0.79, -1],
			}}
			transition={{ duration, ease: "linear", times: [0, 0.18, 0.83, 1] }}
		/>
	);
}

function Service({ frame }: { frame?: SearchFrame }) {
	const upper = "M33 21 H56 C80 21 73 40 102 40 H160";
	const lower = "M33 59 H56 C80 59 73 40 102 40 H160";
	const path = frame?.offline ? lower : upper;
	return (
		<>
			<path d="M4 21H33M4 59H33" strokeDasharray="1 4" opacity=".46" />
			<path d={upper} opacity={frame?.offline ? 0.24 : 1} />
			<path d={lower} opacity={frame && !frame.offline ? 0.24 : 1} />
			<Port x={33} y={21} filled={frame && !frame.offline} />
			<Port x={33} y={59} filled={frame?.offline} />
			<Port x={102} />
			{frame?.stage === "binding" && <Signal d={path} duration={beat.inject} />}
		</>
	);
}

function Parallel({ frame }: { frame?: SearchFrame }) {
	return (
		<>
			<path d="M0 40H26M134 40H160" />
			{[21, 59].map((y, i) => {
				const d = `M26 40 C52 40 47 ${y} 72 ${y} H88 C113 ${y} 108 40 134 40`;
				return (
					<g key={y}>
						<path d={d} />
						{frame?.stage === "search" && (
							<Signal d={d} duration={i === 0 ? 0.52 : beat.search} />
						)}
					</g>
				);
			})}
			<Port x={26} />
			<Port x={134} />
		</>
	);
}

function Failure({ frame }: { frame?: SearchFrame }) {
	const failure =
		"M0 40 H40 C69 40 63 59 92 59 H100 C129 59 123 40 150 40 H160";
	const failed = !!frame?.delays.length;
	return (
		<>
			<path
				d="M0 40 H40 C69 40 63 21 92 21 H100 C129 21 123 40 150 40 H160"
				opacity={failed ? 0.26 : 1}
			/>
			<path d={failure} opacity={frame && !failed ? 0.3 : 1} />
			<Port x={40} />
			<circle cx={96} cy={59} r={10} fill="var(--page-fade)" stroke="none" />
			<path
				d="M91 54L101 64M101 54L91 64"
				opacity={frame && !failed ? 0.3 : 1}
				strokeWidth={failed ? 2.4 : 1.55}
			/>
			{failed && (
				<Signal key={frame.attempts} d={failure} duration={beat.failure} />
			)}
		</>
	);
}

function Backoff({ frame }: { frame?: SearchFrame }) {
	const reduced = useReducedMotion();
	return (
		<>
			<path d="M0 40H160" />
			<path
				d="M32 40 C32 18 64 18 64 40 M64 40 C64 -2 128 -2 128 40"
				opacity=".36"
			/>
			{[32, 64, 128].map((x, i) => (
				<Port key={x} x={x} filled={frame && frame.attempts > i} />
			))}
			<path
				d="M32 53v7m8-7v3m8-3v3m8-3v3m8-3v7m8-7v3m8-3v3m8-3v3m8-3v7m8-7v3m8-3v3m8-3v3m8-3v7"
				opacity=".55"
			/>
			{frame?.delays.map((ms, i) => (
				<motion.path
					key={ms}
					d={
						i === 0
							? "M32 40 C32 18 64 18 64 40"
							: "M64 40 C64 -2 128 -2 128 40"
					}
					initial={reduced ? false : { pathLength: 0 }}
					animate={{ pathLength: 1 }}
					transition={{ duration: ms / 1000, ease: "linear" }}
				/>
			))}
		</>
	);
}

function Validation({ frame }: { frame?: SearchFrame }) {
	const reduced = useReducedMotion();
	const validating = frame?.stage === "cache" || frame?.stage === "complete";
	return (
		<>
			<path d="M0 40H41M119 40H160" />
			{[1, 0, -1].map((offset) => (
				<motion.path
					key={offset}
					className="ef-port"
					d="M41 40L80 25L119 40L80 55Z"
					initial={false}
					animate={{
						y:
							validating && !reduced
								? [offset * 11, offset * 16, offset * 11]
								: offset * 11,
					}}
					transition={{ duration: beat.validate, ease: settle }}
				/>
			))}
			{frame?.stage === "complete" && (
				<motion.path
					d="M74 28L79 33L87 25"
					initial={reduced ? false : { pathLength: 0 }}
					animate={{ pathLength: 1 }}
					transition={{ duration: 0.26 }}
				/>
			)}
		</>
	);
}

function Spans({ frame }: { frame?: SearchFrame }) {
	const reduced = useReducedMotion();
	const completed = frame?.stage === "complete";
	const elapsed =
		frame?.spans.reduce((end, span) => Math.max(end, span.end), 0) ?? 0;
	const bars = frame
		? frame.spans
				.filter((span) => span.name !== "search")
				.map((span) => {
					const scale = 100 / Math.max(1, elapsed);
					return {
						id: span.start,
						start: 26 + span.start * scale,
						end: 26 + span.end * scale,
						y: span.name === "docs" ? 34 : span.name === "code" ? 46 : 58,
					};
				})
		: [
				{ id: "a", start: 33, end: 66, y: 34 },
				{ id: "b", start: 33, end: 58, y: 46 },
				{ id: "c", start: 73, end: 108, y: 46 },
				{ id: "d", start: 98, end: 119, y: 58 },
			];
	return (
		<>
			<path d="M0 40H8C20 40 14 22 26 22H126" />
			<path d="M126 22H156" strokeDasharray="1 4" opacity=".46" />
			<Port x={26} y={22} />
			<Port x={126} y={22} filled={completed} />
			{bars.map(({ id, start, end, y }) => (
				<motion.path
					key={id}
					initial={frame && !reduced ? { d: `M${start} ${y}H${start}` } : false}
					animate={{ d: `M${start} ${y}H${end}` }}
					transition={{ duration: reduced ? 0 : beat.trace, ease: settle }}
					strokeWidth={2.2}
				/>
			))}
		</>
	);
}

const symbols = {
	"Dependency injection": Service,
	"Structured concurrency": Parallel,
	"Typed errors": Failure,
	Scheduling: Backoff,
	"Unified schema": Validation,
	"Built-in tracing": Spans,
};

export function SearchSignal({
	feature,
	frame,
}: {
	feature: Feature;
	frame?: SearchFrame;
}) {
	const Glyph = symbols[feature];
	return (
		<svg
			viewBox="0 0 160 80"
			aria-hidden="true"
			className="ef-signal"
			shapeRendering="geometricPrecision"
		>
			{feature !== "Dependency injection" && (
				<path d="M-64 40H0" className="ef-wire" />
			)}
			{feature !== "Built-in tracing" && (
				<path d="M160 40H224" className="ef-wire" />
			)}
			<Glyph frame={frame} />
		</svg>
	);
}
