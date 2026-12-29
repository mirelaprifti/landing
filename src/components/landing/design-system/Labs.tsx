import { ArrowRight, Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getAssetPath } from "@/utils/assetPath";
import { Illustration, type Motif } from "../MarketingPage";
import { Snippet } from "./Explorer";

export function CopyValue({ value, label }: { value: string; label: string }) {
	const [status, setStatus] = useState("");
	useEffect(() => {
		if (!status) return;
		const id = setTimeout(() => setStatus(""), 1800);
		return () => clearTimeout(id);
	}, [status]);
	return (
		<button
			type="button"
			className="ds-copy"
			title={value}
			aria-label={`Copy ${label}${status ? `, ${status}` : ""}`}
			onClick={async () => {
				try {
					await navigator.clipboard.writeText(value);
					setStatus("Copied");
				} catch {
					setStatus("Copy failed");
				}
			}}
		>
			<code>{label}</code>
			{status === "Copied" ? (
				<Check size={14} aria-hidden="true" />
			) : (
				<Copy size={14} aria-hidden="true" />
			)}
			<span
				aria-live="polite"
				className={status === "Copy failed" ? "" : "sr-only"}
			>
				{status}
			</span>
		</button>
	);
}

const grids = {
	Marketing: [
		"1.24fr 1fr",
		"4%",
		"740px",
		"Headline and next step",
		"Illustration",
		"Keep the illustration quiet around the text.",
	],
	Enterprise: [
		"2fr 3fr",
		"clamp(24px, 6vw, 88px)",
		"740px",
		"Service",
		"Timeline or answers",
		"Reuse this split across adjacent sections.",
	],
	Article: [
		"minmax(0, 720px) 236px",
		"clamp(40px, 6vw, 80px)",
		"760px",
		"Article",
		"Contents",
		"Move the outline above the article as a disclosure.",
	],
	Archive: [
		"1fr clamp(188px, 18vw, 212px)",
		"clamp(32px, 5vw, 60px)",
		"760px",
		"Articles",
		"Topics",
		"Replace the topic list with a labeled select above the results.",
	],
} as const;
export function GridLab() {
	const [layout, setLayout] = useState<keyof typeof grids>("Enterprise");
	const [small, setSmall] = useState(false);
	const [cols, gap, width, left, right, note] = grids[layout];
	const rail = layout === "Article" || layout === "Archive";
	return (
		<>
			<div className="ds-row ds-settings">
				<label>
					Pattern{" "}
					<select
						value={layout}
						onChange={(e) => setLayout(e.target.value as keyof typeof grids)}
					>
						{Object.keys(grids).map((name) => (
							<option key={name}>{name}</option>
						))}
					</select>
				</label>
				<label>
					<input
						type="checkbox"
						checked={small}
						onChange={() => setSmall(!small)}
					/>{" "}
					Phone layout
				</label>
			</div>
			<figure className="ds-layout">
				<div
					className={small ? "ds-phone" : ""}
					style={{
						gridTemplateColumns: small ? "1fr" : rail ? "3fr 1fr" : cols,
					}}
				>
					<span>{left}</span>
					<span style={{ order: small && rail ? -1 : 0 }}>
						{small && rail
							? layout === "Archive"
								? "Select topic"
								: "On this page"
							: right}
					</span>
				</div>
				<figcaption>
					{note} Stack at {width} and below. Diagram shown to illustrate order.
				</figcaption>
			</figure>
			<Snippet language="CSS">{`.layout {
  display: grid;
  grid-template-columns: ${cols};
  gap: ${gap};
  align-items: start;
}
.layout > * { min-width: 0; }
@media (max-width: ${width}) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }${rail ? "\n  .layout > aside { order: -1; }" : ""}
}`}</Snippet>
		</>
	);
}

const motifs: Record<Motif, string> = {
	layers:
		"Layers describe a stack of related ideas. Keep the edges parallel and the overlap visible.",
	weave:
		"Use intersecting strands for collaboration. Preserve a clear crossing point.",
	mark: "Use the dotted logomark as a supporting texture. Use approved artwork for the actual brand signature.",
	signal:
		"Use a pulse to show activity. Label real axes and units when the shape represents measurements.",
	structure:
		"Use columns for a system with distinct parts. Keep the projection consistent.",
	sheets:
		"Use contours to suggest a continuous surface. Fade the outside edges into the page.",
	steps: "Use steps to introduce a sequence. Put the instructions in the text.",
	library:
		"A row of volumes suggests a collection. Use it beside a short introduction.",
	orbit:
		"Use concentric forms to suggest related ideas around a common center.",
};
export function ArtLab() {
	const [art, setArt] = useState<Motif>("weave");
	return (
		<>
			<div className="ds-illustration">
				<Illustration art={art} />
			</div>
			<div className="ds-options">
				{(Object.keys(motifs) as Motif[]).map((name) => (
					<button
						type="button"
						key={name}
						onClick={() => setArt(name)}
						aria-pressed={name === art}
					>
						{name}
					</button>
				))}
			</div>
			<p aria-live="polite">{motifs[art]}</p>
			<Snippet>{`import { Illustration } from "@/components/landing/MarketingPage"\n\n<Illustration art="${art}" />`}</Snippet>
			<div className="ds-art-notes">
				<figure>
					<img
						src={getAssetPath("/assets/images/ben-davis-talk.jpg")}
						width="1280"
						height="720"
						loading="lazy"
						alt="Ben Davis presenting at an Effect event"
					/>
					<figcaption>
						<strong>Photography</strong>Use original event photography for
						people and places. Check permission, crop around the speaker, and
						keep captions outside the image.
					</figcaption>
				</figure>
				<figure>
					<div className="ds-diagram">
						<span>Request</span>
						<ArrowRight aria-hidden="true" size={18} />
						<span>Retry</span>
						<ArrowRight aria-hidden="true" size={18} />
						<span>Result</span>
					</div>
					<figcaption>
						<strong>Diagrams</strong>Read left to right. Label each change of
						state. Explain the outcome in prose so meaning survives a small
						screen or missing graphic.
					</figcaption>
				</figure>
			</div>
		</>
	);
}

const speeds = {
	Feedback: ["--ef-fast", "150ms", "Hover, press, or copy confirmation"],
	Panel: ["--ef-standard", "220ms", "Disclosure or menu entrance"],
	Illustration: ["--ef-slow", "350ms", "Small shifts in supporting artwork"],
} as const;
export function MotionLab() {
	const [mode, setMode] = useState<keyof typeof speeds>("Panel");
	const [run, setRun] = useState(0);
	const [reduced, setReduced] = useState(false);
	const [token, , usage] = speeds[mode];
	return (
		<>
			<div className="ds-row ds-settings">
				<label>
					Purpose{" "}
					<select
						value={mode}
						onChange={(e) => setMode(e.target.value as keyof typeof speeds)}
					>
						{Object.entries(speeds).map(([k, [, ms]]) => (
							<option key={k} value={k}>
								{k} · {ms}
							</option>
						))}
					</select>
				</label>
				<label>
					<input
						type="checkbox"
						checked={reduced}
						onChange={() => setReduced(!reduced)}
					/>{" "}
					Simulate reduced motion
				</label>
			</div>
			<div className="ds-motion">
				<div>
					<span
						className={run && !reduced ? "ds-move" : ""}
						key={run}
						style={{ animationDuration: `var(${token})` }}
					/>
				</div>
				<Button type="button" size="sm" onClick={() => setRun(run + 1)}>
					Replay
				</Button>
			</div>
			<p>
				{usage}. Use an ease-out curve for arrival. The sample respects the
				device setting. With reduced motion, show the final position
				immediately.
			</p>
			<Snippet language="CSS">{`@media (prefers-reduced-motion: no-preference) {
  .example { transition: transform var(${token}) var(--ef-ease-out); }
}`}</Snippet>
		</>
	);
}

export function FormLab() {
	const [title, setTitle] = useState("");
	const [state, setState] = useState("idle");
	const [fail, setFail] = useState(false);
	const input = useRef<HTMLInputElement>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const busy = state === "busy";
	useEffect(() => {
		if (!busy) return;
		const id = setTimeout(() => setState(fail ? "failed" : "saved"), 800);
		return () => clearTimeout(id);
	}, [busy, fail]);
	return (
		<>
			<form
				className="ds-form"
				onSubmit={(e) => {
					e.preventDefault();
					if (!title.trim()) {
						setState("invalid");
						input.current?.focus();
						return;
					}
					setState("busy");
				}}
			>
				<label className="ds-field">
					Page title
					<input
						ref={input}
						value={title}
						aria-required="true"
						aria-invalid={state === "invalid"}
						aria-describedby="ds-help"
						placeholder="Introducing Effect UI"
						readOnly={busy}
						onChange={(e) => {
							setTitle(e.target.value);
							setState("idle");
						}}
					/>
				</label>
				<p id="ds-help" aria-live="polite">
					{state === "invalid"
						? "Enter a page title before saving."
						: state === "failed"
							? "Couldn’t save. Your title is still here. Turn off simulated failure and try again."
							: state === "saved"
								? "Draft saved in this example."
								: busy
									? "Saving draft…"
									: "Local example only. Nothing is sent or stored."}
				</p>
				<div className="ds-row">
					<label>
						<input
							type="checkbox"
							checked={fail}
							disabled={busy}
							onChange={() => setFail(!fail)}
						/>{" "}
						Simulate failure
					</label>
				</div>
				<div className="ds-row">
					<Button
						type="submit"
						variant="primary"
						disabled={busy}
						aria-busy={busy}
					>
						{busy ? "Saving…" : state === "failed" ? "Try again" : "Save draft"}
					</Button>
					<Button
						type="button"
						variant="secondary"
						disabled={busy}
						aria-haspopup="dialog"
						onClick={() => dialog.current?.showModal()}
					>
						Reset example
					</Button>
				</div>
			</form>
			<dialog
				ref={dialog}
				aria-labelledby="ds-dialog-title"
				className="ds-dialog"
			>
				<h3 id="ds-dialog-title">Reset this example?</h3>
				<p>The draft title and any simulated error will be cleared.</p>
				<div className="ds-row">
					<Button type="button" onClick={() => dialog.current?.close()}>
						Cancel
					</Button>
					<Button
						type="button"
						variant="primary"
						onClick={() => {
							setTitle("");
							setFail(false);
							setState("idle");
							dialog.current?.close();
						}}
					>
						Reset example
					</Button>
				</div>
			</dialog>
			<Snippet language="HTML">
				{
					'<label for="title">Page title</label>\n<input id="title" required aria-describedby="hint">\n<p id="hint" aria-live="polite">Enter a title before saving.</p>'
				}
			</Snippet>
		</>
	);
}

const checks = [
	[
		"Structure",
		"One h1, a useful first action, and a clear outline. Titles, summaries and metadata agree across views.",
	],
	[
		"Layout",
		"Compare an existing sibling at 320, 390, 768, 1024 and 1440px. Test each changed breakpoint, long content and zoom.",
	],
	[
		"Themes",
		"Check light, dark and system modes. Confirm text contrast over images, forced colors, and non-color state cues.",
	],
	[
		"Keyboard",
		"Test Tab, Shift+Tab, Enter, Space, Escape, scrolling, focus return, skip links and sticky-header clearance.",
	],
	[
		"Assistive technology",
		"Verify names, reading order, announcements and form errors in VoiceOver or NVDA. Review captions and transcripts.",
	],
	[
		"Motion",
		"Check reduced motion and pause controls. Keep the final state readable with animation disabled.",
	],
	[
		"States",
		"Exercise loading, empty, disabled, error, retry, success, browser Back, refresh and deep links.",
	],
	[
		"Delivery",
		"Check the built base path, SEO previews, tests and asset sizes. Include both themes and document exceptions.",
	],
];
export function Review() {
	const [done, setDone] = useState<string[]>([]);
	const report = checks
		.map(
			([name, detail]) =>
				`- [${done.includes(name) ? "x" : " "}] ${name} — ${detail}`,
		)
		.join("\n");
	return (
		<>
			<div className="ds-progress">
				<output>
					{done.length} of {checks.length} reviewed
				</output>
				<progress
					max={checks.length}
					value={done.length}
					aria-label="Review progress"
				/>
			</div>
			{checks.map(([name, description]) => (
				<label key={name} className="ds-check">
					<input
						type="checkbox"
						checked={done.includes(name)}
						onChange={(e) =>
							setDone(
								e.target.checked
									? [...done, name]
									: done.filter((n) => n !== name),
							)
						}
					/>
					<span>
						<strong>{name}</strong>
						{description}
					</span>
				</label>
			))}
			<div className="ds-row">
				<CopyValue label="review checklist" value={report} />
				<Button
					size="sm"
					variant="ghost"
					type="button"
					disabled={!done.length}
					onClick={() => setDone([])}
				>
					<X size={14} aria-hidden="true" />
					Clear checks
				</Button>
			</div>
			<small>
				Checks stay on this page until you reload. Copy the checklist into your
				review before leaving.
			</small>
		</>
	);
}
