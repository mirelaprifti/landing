import { CircleAlert, CircleCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import type { runExample } from "@/lib/model-change/run";
import { type Caller, snippets, type Version } from "@/lib/model-change/source";
import { highlightTs } from "./DocsCode";

const versions = [
	["local", "Local model"],
	["hosted", "Hosted model"],
	["fixed", "With fixes"],
] as const;
const callers = ["chat", "summary"] as const;
const initial = { version: "hosted" } as const;
const issues = {
	chat: "Chat doesn’t handle rate limits.",
	summary: "The summary job needs an API key.",
};
const loadExample = () => import("@/lib/model-change/run");

// Keep the code in place. The edited line appears first, followed by its
// effect on each caller and then the outcome. All times are in seconds.
const timing = {
	at: { edit: 0, chat: 0.06, summary: 0.11, outcome: 0.16 },
	duration: 0.26,
	settle: [0.22, 1, 0.36, 1] as const,
};

type Result = ReturnType<typeof runExample>;
type State =
	| { version: "hosted" }
	| { version: "local" | "fixed"; result?: Result; failed?: boolean };

function Line({
	text,
	change,
	error,
	delay,
}: {
	text: string;
	change?: "added" | "removed";
	error?: boolean;
	delay?: number;
}) {
	const line = (
		<span
			className="ef-source-line"
			data-change={change}
			data-error={error || undefined}
		>
			{change && (
				<span aria-hidden="true" className="ef-diff-sign">
					{change === "added" ? "+" : "−"}
				</span>
			)}
			<span>{highlightTs(text)}</span>
		</span>
	);
	if (delay === undefined || (!change && !error)) return line;
	return (
		<motion.span
			className="ef-source-edit"
			initial={{ opacity: 0.55 }}
			animate={{ opacity: 1 }}
			transition={{ duration: timing.duration, delay, ease: timing.settle }}
		>
			{line}
		</motion.span>
	);
}

function outcome(state: State, caller: Caller) {
	if (state.version === "hosted") return issues[caller];
	if (state.failed) return "Couldn’t run the example. Try again.";
	if (!state.result) return "Running locally…";
	const { chat, summary } = state.result;
	if (caller === "chat") {
		return chat.status === 429
			? `Rate limit handled · HTTP ${chat.status}`
			: `Chat replied · HTTP ${chat.status}`;
	}
	if (summary === "None") return "Fallback summary used";
	return state.version === "fixed"
		? "API key provided · Summary ready"
		: "Summary generated locally";
}

function CallerPanel({
	caller,
	selected,
	state,
	animate,
}: {
	caller: Caller;
	selected: boolean;
	state: State;
	animate: boolean;
}) {
	const { version } = state;
	const code = snippets[version][caller];
	const problem = version === "hosted" || state.failed;
	const Status = problem ? CircleAlert : CircleCheck;
	const message = outcome(state, caller);
	return (
		<div className="ef-caller" data-selected={selected}>
			<div className="ef-file">{caller}.ts</div>
			<pre>
				<code>
					{code.map((line) => {
						const added =
							version === "fixed" && !snippets.hosted[caller].includes(line);
						const error = version === "hosted" && line.includes("generate(");
						return (
							<Line
								key={line + (error ? "-error" : "")}
								text={line}
								change={added ? "added" : undefined}
								error={error}
								delay={animate ? timing.at[caller] : undefined}
							/>
						);
					})}
				</code>
			</pre>
			<div className="ef-caller-result" data-problem={!!problem}>
				<motion.span
					key={message}
					initial={animate ? { opacity: 0.45 } : false}
					animate={{ opacity: 1 }}
					transition={{
						duration: timing.duration,
						delay: timing.at.outcome,
						ease: timing.settle,
					}}
				>
					{(problem || state.result) && <Status size={15} aria-hidden="true" />}
					{message}
				</motion.span>
			</div>
		</div>
	);
}

export function ModelChange() {
	const [state, setState] = useState<State>(initial);
	const [file, setFile] = useState<Caller>("chat");
	const quiet = useReducedMotion();
	const animate = !quiet && state !== initial;
	const selection = useId();
	const { version } = state;
	const local = version === "local";
	const hosted = version === "hosted";
	const status = hosted
		? `${Object.keys(issues).length} type errors`
		: state.failed
			? "Run failed"
			: state.result
				? "0 type errors"
				: "Running…";

	async function select(next: Version) {
		if (next === version && (hosted || !state.failed)) return;
		if (next === "hosted") {
			setState({ version: "hosted" });
			return;
		}
		// A slower import must never replace a newer selection.
		const pending = { version: next };
		setState(pending);
		try {
			const { runExample } = await loadExample();
			const result = runExample(next);
			setState((current) =>
				current === pending ? { version: next, result } : current,
			);
		} catch {
			setState((current) =>
				current === pending ? { version: next, failed: true } : current,
			);
		}
	}

	return (
		<motion.figure
			className="ef-change"
			aria-label="Switch AI models and see how the two callers change"
			viewport={{ once: true, margin: "0px 0px 360px 0px" }}
			onViewportEnter={() => {
				// Warm the runtime as the demo approaches. Selection retries a failed load.
				void loadExample().catch(() => undefined);
			}}
		>
			<div className="ef-change-toolbar">
				<fieldset className="ef-versions" aria-label="Example version">
					{versions.map(([id, label]) => (
						<button
							key={id}
							type="button"
							aria-pressed={version === id}
							onClick={() => select(id)}
						>
							{version === id && (
								<motion.span
									layoutId={quiet ? undefined : selection}
									className="ef-selection"
									transition={{
										duration: timing.duration,
										ease: timing.settle,
									}}
								/>
							)}
							{label}
						</button>
					))}
				</fieldset>
				<output
					className="ef-check"
					data-problem={hosted || !!state.failed}
					aria-live="polite"
				>
					{!hosted && state.result && (
						<span className="ef-ran">Ran locally · </span>
					)}
					{status}
					<span className="sr-only">
						. {outcome(state, "chat")} {outcome(state, "summary")}
					</span>
				</output>
			</div>
			<div className="ef-model-row">
				<div>
					<div className="ef-file">model.ts</div>
					<pre>
						<code>
							<Line
								text={snippets.local.model}
								change={local ? undefined : "removed"}
								delay={animate ? timing.at.edit : undefined}
							/>
							{!local && (
								<Line
									text={snippets.hosted.model}
									change="added"
									delay={animate ? timing.at.edit : undefined}
								/>
							)}
						</code>
					</pre>
				</div>
				<dl className="ef-model-type">
					<div>
						<dt>Returns</dt>
						<dd>string</dd>
					</div>
					<div>
						<dt>Can fail with</dt>
						<dd>{local ? "never" : "RateLimited"}</dd>
					</div>
					<div>
						<dt>Needs</dt>
						<dd>{local ? "never" : "ApiKey"}</dd>
					</div>
				</dl>
			</div>
			<fieldset className="ef-file-picker" aria-label="Caller">
				{callers.map((caller) => (
					<button
						type="button"
						key={caller}
						aria-pressed={file === caller}
						onClick={() => setFile(caller)}
					>
						{caller}.ts
					</button>
				))}
			</fieldset>
			<div className="ef-callers">
				{callers.map((caller) => (
					<CallerPanel
						key={caller}
						caller={caller}
						selected={file === caller}
						state={state}
						animate={animate}
					/>
				))}
			</div>
		</motion.figure>
	);
}
