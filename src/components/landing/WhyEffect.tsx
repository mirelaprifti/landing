import { Play, RotateCcw } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { type Feature, features, SearchSignal } from "./SearchSignal";
import type { SearchFrame } from "./searchRun";
import "./why-effect.css";

const overview: Record<Feature, string> = {
	"Dependency injection": "Swap a service",
	"Structured concurrency": "Search docs and code",
	"Typed errors": "Know what can fail",
	Scheduling: "Retry with backoff",
	"Unified schema": "Validate every result",
	"Built-in tracing": "See every attempt",
};

function details(frame?: SearchFrame) {
	if (!frame) return overview;
	const { offline, stage, delays, attempts, spans, documents } = frame;
	const labels = { ...overview };
	labels["Dependency injection"] = offline
		? "Code search offline"
		: "Code search online";
	labels["Built-in tracing"] = "Tracing this request";
	if (attempts)
		labels["Structured concurrency"] = documents
			? "Docs ready"
			: "Searching in parallel";
	if (delays.length) {
		labels["Typed errors"] = "Service unavailable";
		labels.Scheduling =
			stage === "retry"
				? `Running retry ${attempts - 1}`
				: `Retry after ${delays.map((ms) => `${ms / 1000}s`).join(" → ")}`;
	}
	if (stage === "cache") labels["Unified schema"] = "Checking cache";
	if (stage === "complete") {
		const docCalls = spans.filter((span) => span.name === "docs").length;
		labels["Structured concurrency"] =
			docCalls === 1 ? "Docs searched once" : `${docCalls} docs searches`;
		labels["Unified schema"] = spans.some((span) => span.name === "cache")
			? "Cached data verified"
			: "Live data verified";
		labels["Built-in tracing"] =
			`${spans.length} spans · ${(spans[0].end / 1000).toFixed(2)}s`;
		if (!delays.length) {
			labels["Typed errors"] = "No errors";
			labels.Scheduling = "No retries";
		}
	}
	return labels;
}

function message(frame?: SearchFrame) {
	if (!frame) return "When one service fails, Effect can retry just that call.";
	if (frame.stage === "complete") {
		return frame.spans.some((span) => span.name === "cache")
			? `Search returned ${frame.documents} live docs and ${frame.matches} cached code matches.`
			: `Code search is back. All ${(frame.documents ?? 0) + (frame.matches ?? 0)} results came from live services.`;
	}
	if (frame.stage === "cache")
		return "Code search is still down. Checking the last saved results.";
	if (frame.delays.length)
		return "Docs are ready. Effect retries only the code search.";
	return frame.offline
		? "Searching docs and code for “retry” while code search is offline."
		: "Running the same search with both services online.";
}

const activeFeature: Record<SearchFrame["stage"], Feature> = {
	binding: "Dependency injection",
	search: "Structured concurrency",
	backoff: "Scheduling",
	retry: "Typed errors",
	cache: "Unified schema",
	complete: "Built-in tracing",
};

export function WhyEffect() {
	const panel = useRef<HTMLOListElement>(null);
	const visible = useInView(panel, { once: true, margin: "200px 0px" });
	const reduced = useReducedMotion();
	const controller = useRef<AbortController | null>(null);
	const [frame, setFrame] = useState<SearchFrame>();
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState(false);
	useEffect(() => {
		if (visible) void import("./searchRun").catch(() => {});
	}, [visible]);
	useEffect(() => () => controller.current?.abort(), []);

	async function play() {
		if (busy) return;
		controller.current = new AbortController();
		const { signal } = controller.current;
		setBusy(true);
		setError(false);
		try {
			const { runSearch } = await import("./searchRun");
			if (!signal.aborted) await runSearch(!frame?.offline, setFrame, signal);
		} catch {
			if (!signal.aborted) {
				setError(true);
				setFrame(undefined);
			}
		} finally {
			if (!signal.aborted) setBusy(false);
		}
	}

	const captions = details(frame);
	const current = frame && activeFeature[frame.stage];
	const restore = frame?.offline;
	return (
		<section id="why-effect" className="ef-why" aria-labelledby="why-title">
			<header className="ef-why-intro">
				<div className="ef-label">Why Effect</div>
				<h2 id="why-title">Keep complexity in&nbsp;check as you scale.</h2>
				<p aria-live="polite" aria-atomic="true">
					{error ? "The demo couldn’t run. Please try again." : message(frame)}
				</p>
			</header>
			<ol ref={panel} className="ef-flow" aria-label="How the search works">
				{features.map((feature) => {
					const currentStep =
						busy &&
						(feature === current ||
							(feature === "Typed errors" && frame?.stage === "backoff"));
					return (
						<li
							key={feature}
							data-active={currentStep}
							aria-current={busy && feature === current ? "step" : undefined}
						>
							<SearchSignal feature={feature} frame={frame} />
							<div className="ef-flow-label">
								<h3>{feature}</h3>
								<motion.span
									key={captions[feature]}
									initial={reduced || !frame ? false : { opacity: 0.5, y: 2 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.32, ease: [0.37, 0, 0.22, 1] }}
								>
									{captions[feature]}
								</motion.span>
							</div>
						</li>
					);
				})}
			</ol>
			<button
				className="ef-simulate"
				type="button"
				onClick={play}
				aria-disabled={busy}
			>
				{busy ? (
					<span className="ef-progress" aria-hidden="true" />
				) : restore ? (
					<RotateCcw size={15} aria-hidden="true" />
				) : (
					<Play size={14} fill="currentColor" aria-hidden="true" />
				)}
				{busy
					? "Running search…"
					: error
						? "Try again"
						: restore
							? "Restore service"
							: "Simulate an outage"}
			</button>
		</section>
	);
}
