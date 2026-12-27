import { motion, useReducedMotion } from "motion/react";
import "./support-timeline.css";

// The middle example from the 4.0 announcement shows both support phases.
const milestones = [
	{ label: "If 5.0 ships in", year: 2028 },
	{ label: "Bug fixes until", year: 2029 },
	{ label: "Security fixes until", year: 2030 },
];

const phases = ["full", "security"] as const;
// Both ends of the sweep are outside the scale, so the repeat is invisible.
const sweep = {
	still: { x: "-100%", transition: { duration: 0 } },
	playing: {
		x: "100%",
		transition: {
			duration: 8,
			ease: [0.28, 0.16, 0.72, 0.84] as const,
			repeat: Infinity,
			repeatDelay: 4,
		},
	},
};
const ticks = Array.from({ length: 11 }, (_, i) => ({
	x: `${((i + 1) * 100) / 12}%`,
	quarter: (i + 1) % 3 === 0,
}));

function SupportScale() {
	const reduced = useReducedMotion();
	return (
		<motion.div
			className="ef-lts-scale"
			aria-hidden="true"
			initial="still"
			animate="still"
			whileInView={reduced ? undefined : "playing"}
			viewport={{ amount: 0.5 }}
		>
			{phases.map((phase) => (
				<svg key={phase} width="100%" height="28" stroke="currentColor">
					{ticks.map(({ x, quarter }) => (
						<line
							key={x}
							x1={x}
							x2={x}
							y1={quarter ? 2 : 7}
							y2="12"
							opacity={quarter ? 0.58 : 0.28}
						/>
					))}
					<line
						x1="0"
						x2="100%"
						y1="19"
						y2="19"
						strokeWidth="2"
						strokeLinecap="round"
						strokeDasharray={phase === "security" ? "0.1 4" : undefined}
					/>
				</svg>
			))}
			<motion.div className="ef-lts-shade" variants={sweep} />
		</motion.div>
	);
}

export function SupportTimeline() {
	return (
		<figure className="ef-lts ef-panel">
			<figcaption className="sr-only">
				Example of Effect 4.x support after the 5.0 release
			</figcaption>
			<div className="ef-lts-plot">
				<SupportScale />
				<ol>
					{milestones.map(({ label, year }) => (
						<li key={year}>
							<span>{label}</span>
							<time dateTime={`${year}-09`}>Sep {year}</time>
						</li>
					))}
				</ol>
			</div>
		</figure>
	);
}
