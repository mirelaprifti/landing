import {
	ArrowLeft,
	ArrowRight,
	Braces,
	ChartNoAxesGantt,
	CircleAlert,
	CircleCheck,
	Clock3,
	FileText,
	Gauge,
	GitFork,
	KeyRound,
	MessageSquare,
	Plug,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { getAssetPath } from "@/utils/assetPath";
import "./why-effect.css";

const mark = getAssetPath(
	"/assets/effect-logo/Logo symbol/SVG/effect-logomark-black.svg",
);

const features = [
	[CircleAlert, "Typed errors", "See which failures you need to handle."],
	[Plug, "Dependency injection", "Catch missing services at compile time."],
	[
		GitFork,
		"Structured concurrency",
		"Cancel child tasks when a request ends.",
	],
	[Braces, "Unified schema", "Share validation across client and server."],
	[Clock3, "Scheduling", "Retry temporary failures with backoff."],
	[
		ChartNoAxesGantt,
		"Built-in tracing",
		"Follow a request across async tasks.",
	],
] as const;

// These are the two application boundaries checked in tests/model-change.test.ts.
// The illustration never sends a prompt or needs a real API key.
const callers = [
	{
		name: "Chat endpoint",
		icon: MessageSquare,
		issue: "Unhandled rate limit",
		fix: "Returns HTTP 429",
	},
	{
		name: "Summary job",
		icon: FileText,
		issue: "Missing API key",
		fix: "API key provided",
	},
] as const;

// One quiet pass from the updated model through the shared function to both
// callers. The labels stay readable for the entire cycle, including on first paint.
const period = 12;
const connections = {
	input: {
		paths: ["M0 50 H100"],
		delay: 0.5,
		duration: 1.15,
	},
	output: {
		paths: [
			"M0 50 H16 C50 50 50 25 84 25 H100",
			"M0 50 H16 C50 50 50 75 84 75 H100",
		],
		delay: 1.95,
		duration: 1.55,
	},
};

function Connection({
	side,
	playing,
}: {
	side: keyof typeof connections;
	playing: boolean;
}) {
	const { paths, delay, duration } = connections[side];
	return (
		<div className={`ef-change-wire ef-change-${side}`}>
			<svg
				aria-hidden="true"
				viewBox="0 0 100 100"
				preserveAspectRatio="none"
				fill="none"
			>
				{paths.map((d) => (
					<g key={d} stroke="currentColor">
						<path
							d={d}
							strokeOpacity={0.28}
							vectorEffect="non-scaling-stroke"
						/>
						{playing && (
							<motion.path
								d={d}
								strokeWidth="1.6"
								strokeLinecap="round"
								vectorEffect="non-scaling-stroke"
								initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
								animate={{
									pathLength: [0, 0.36, 0.36, 0],
									pathOffset: [0, 0, 0.64, 1],
									opacity: [0, 0.9, 0.9, 0],
								}}
								transition={{
									delay,
									duration,
									times: [0, 0.29, 0.71, 1],
									ease: "linear",
									repeat: Infinity,
									repeatDelay: period - duration,
								}}
							/>
						)}
					</g>
				))}
			</svg>
		</div>
	);
}

function ServiceChange() {
	const stage = useRef<HTMLDivElement>(null);
	const inView = useInView(stage, { amount: 0.45 });
	const quiet = useReducedMotion();
	const [fixed, setFixed] = useState(false);
	const playing = inView && !quiet;
	const Status = fixed ? CircleCheck : CircleAlert;
	const Arrow = fixed ? ArrowLeft : ArrowRight;

	return (
		<figure
			className="ef-change"
			aria-label="How a change to an AI model affects two callers"
		>
			<div className="ef-change-stage" ref={stage}>
				<div className="ef-change-source">
					<div className="ef-change-head">
						<span>Local model</span>
						<ArrowRight size={16} aria-hidden="true" />
						<strong>Hosted model</strong>
					</div>
					<ul>
						<li>
							<Gauge size={16} aria-hidden="true" />
							Can hit rate limits
						</li>
						<li>
							<KeyRound size={16} aria-hidden="true" />
							Requires an API key
						</li>
					</ul>
				</div>
				<Connection side="input" playing={playing} />
				<div className="ef-change-service">
					<img src={mark} width={21} height={21} alt="Effect" />
					Generate text
					{playing && (
						<motion.span
							aria-hidden="true"
							initial={{ opacity: 0 }}
							animate={{ opacity: [0, 0.52, 0] }}
							transition={{
								duration: 1.2,
								delay: 1.2,
								ease: "easeInOut",
								repeat: Infinity,
								repeatDelay: period - 1.2,
							}}
						/>
					)}
				</div>
				<Connection side="output" playing={playing} />
				<ul className="ef-change-callers">
					{callers.map(({ name, icon: Icon, issue, fix }) => (
						<li key={name}>
							<Icon size={18} strokeWidth={1.6} aria-hidden="true" />
							<strong>{name}</strong>
							<span>
								<Status size={14} aria-hidden="true" />
								{fixed ? fix : issue}
							</span>
						</li>
					))}
				</ul>
			</div>
			<figcaption>
				<span aria-live="polite" aria-atomic="true">
					{fixed
						? "Both callers now pass the type check."
						: "TypeScript flags both issues before you deploy."}
					<span className="sr-only">
						{callers
							.map(
								({ name, issue, fix }) => ` ${name}. ${fixed ? fix : issue}.`,
							)
							.join("")}
					</span>
				</span>
				<button type="button" onClick={() => setFixed((value) => !value)}>
					{fixed ? "Show issues" : "Show fixes"}
					<Arrow size={15} aria-hidden="true" />
				</button>
			</figcaption>
		</figure>
	);
}

export function WhyEffect() {
	return (
		<section id="why-effect" className="ef-why" aria-labelledby="why-title">
			<header className="ef-why-intro">
				<div className="ef-label">Why Effect</div>
				<h2 id="why-title">Keep complexity in&nbsp;check as you scale.</h2>
				<p>
					One programming model for your entire application. Errors,
					dependencies, and concurrency stay explicit as your codebase grows.
				</p>
			</header>
			<ServiceChange />
			<dl className="ef-why-features">
				{features.map(([Icon, name, description]) => (
					<div key={name}>
						<dt>
							<Icon size={17} strokeWidth={1.65} aria-hidden="true" />
							{name}
						</dt>
						<dd>{description}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
