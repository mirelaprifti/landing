import {
	Braces,
	ChevronDown,
	ChevronRight,
	CircleCheck,
	Ellipsis,
	FileCode,
	FileLock,
	FilePlus,
	FolderOpen,
	FolderPlus,
	type LucideIcon,
	PanelBottomClose,
	RotateCcw,
	RotateCw,
	Share2,
	TriangleAlert,
	X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { type EffectVersion, VersionSwitch } from "../ui/VersionSwitch";
import { Navigation } from "./Navigation";

/**
 * Playground — revision of the PR 1702 build.
 *
 * Same structure as the shipped build (tree · editor · output), with the
 * review notes applied. Each change is tagged `// R` where it lands, matching
 * the numbered findings on /play-review.
 *
 * ?state=loading opens the boot state.
 */

type FileName =
	| "main.ts"
	| "DevTools.ts"
	| "dprint.json"
	| "package.json"
	| "pnpm-lock.yaml"
	| "tsconfig.json";

// R9 · file type reads from the icon shape, not a single generic glyph.
const FILE_ICON: Record<FileName, LucideIcon> = {
	"main.ts": FileCode,
	"DevTools.ts": FileCode,
	"dprint.json": Braces,
	"package.json": Braces,
	"pnpm-lock.yaml": FileLock,
	"tsconfig.json": Braces,
};

const SRC_FILES: FileName[] = ["DevTools.ts", "main.ts"];
const ROOT_FILES: FileName[] = [
	"dprint.json",
	"package.json",
	"pnpm-lock.yaml",
	"tsconfig.json",
];

const VERSION_PKG: Record<EffectVersion, string> = {
	v4: "4.0.0-rc.5",
	v3: "3.19.0",
};

const SOURCE = `import * as NodeRuntime from "@effect/platform-node/NodeRuntime"
import * as Effect from "effect/Effect"
import { DevToolsLayer } from "./DevTools.js"

// 1. handle-request: nesting, concurrency, every kind of attribute, every log level.
const query = Effect.fn("db.query")(function*(table: string, id: number) {
  yield* Effect.annotateCurrentSpan({
    "db.system": "postgresql",
    "db.statement": \`SELECT * FROM \${table} WHERE owner_id = $1 AND deleted_at IS NULL ORDER BY updated_at DESC LIMIT 50\`,
    "db.rows": id * 3,
  })
  yield* Effect.sleep(\`\${8 + id * 6} millis\`)
})

const fetchUser = Effect.fn("fetchUser")(function*(id: number) {
  yield* Effect.log(\`fetching user \${id}\`)
  yield* query("users", id)
  yield* Effect.all([query("posts", id), query("comments", id)], { concurrency: 2 })
})

// 2. poll: check for new work once a second.
const poll = Effect.fn("poll")(function*(n: number) {
  yield* Effect.log(\`poll \${n}: nothing new\`)
  yield* Effect.sleep("1 second")
})

const program = Effect.gen(function*() {
  yield* fetchUser(1)
  for (let n = 1; n <= 8; n++) yield* poll(n)
})

program.pipe(Effect.provide(DevToolsLayer), NodeRuntime.runMain)`;

/** The one diagnostic in the sample — dprint's line-width rule on line 9. */
const PROBLEM = {
	line: 9,
	col: 5,
	message: "Line exceeds the 120 character limit",
	source: "dprint",
};

// Site syntax scheme — tok-* classes from globals.css (GitHub light/dark). R5
const TOKEN_RE =
	/(\/\/.*$)|(`[^`]*`|"[^"]*")|\b(import|as|from|const|function|yield|let|for)\b|\.([a-zA-Z]+)(?=\()|\b(\d+)\b/g;

function highlight(line: string): React.ReactNode[] {
	const out: React.ReactNode[] = [];
	let last = 0;
	let m: RegExpExecArray | null;
	TOKEN_RE.lastIndex = 0;
	// biome-ignore lint/suspicious/noAssignInExpressions: regex scan loop
	while ((m = TOKEN_RE.exec(line))) {
		if (m.index > last) out.push(line.slice(last, m.index));
		if (m[4]) {
			out.push(".");
			out.push(
				<span key={m.index} className="tok-entity">
					{m[4]}
				</span>,
			);
		} else {
			const cls = m[1]
				? "tok-comment"
				: m[2]
					? "tok-string"
					: m[3]
						? "tok-keyword"
						: "tok-constant";
			out.push(
				<span key={m.index} className={cls}>
					{m[0]}
				</span>,
			);
		}
		last = TOKEN_RE.lastIndex;
	}
	if (last < line.length) out.push(line.slice(last));
	return out;
}

type LogLine = { time: string; level: "INFO" | "WARN"; text: string };

const LOGS: LogLine[] = [
	{ time: "09:31:28.640", level: "INFO", text: "fetching user 1" },
	...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
		time: `09:31:${String(28 + n).padStart(2, "0")}.${String(680 + n * 9).padStart(3, "0")}`,
		level: "INFO" as const,
		text: `poll ${n}: nothing new`,
	})),
];

type Span = {
	name: string;
	start: number;
	duration: number;
	depth: number;
	attrs?: Record<string, string>;
};

const TOTAL_MS = 8180;
const SPANS: Span[] = [
	{ name: "program", start: 0, duration: 8180, depth: 0 },
	{ name: "fetchUser", start: 0, duration: 30, depth: 1, attrs: { id: "1" } },
	{
		name: "db.query",
		start: 1,
		duration: 14,
		depth: 2,
		attrs: {
			"db.system": "postgresql",
			"db.statement":
				"SELECT * FROM users WHERE owner_id = $1 AND deleted_at IS NULL …",
			"db.rows": "3",
		},
	},
	{
		name: "db.query",
		start: 15,
		duration: 14,
		depth: 2,
		attrs: { "db.system": "postgresql", "db.rows": "3" },
	},
	{
		name: "db.query",
		start: 15,
		duration: 14,
		depth: 2,
		attrs: { "db.system": "postgresql", "db.rows": "3" },
	},
	...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
		name: "poll",
		start: 30 + (n - 1) * 1019,
		duration: 1009,
		depth: 1,
		attrs: { n: String(n) },
	})),
];

type PanelTab = "terminal" | "traces" | "problems";
type MobileView = "code" | PanelTab;
type StudyState = "ready" | "running" | "loading";

/* ---------------------------------------------------------------- pieces */

// R8 · one underline treatment for every tab strip: 2px, foreground colour.
const TAB =
	"-mb-px flex h-full items-center gap-2 border-b-2 font-mono text-xs font-medium tracking-wider uppercase transition-colors";
const TAB_ON =
	"border-zinc-900 text-zinc-900 dark:border-white dark:text-white";
// R8 · inactive tabs at zinc-500/400 — readable, still clearly secondary.
const TAB_OFF =
	"border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white";

// R4 · one secondary-button recipe for every toolbar action (28px, inset ring).
const TOOL_BTN =
	"inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-2.5 text-xs font-medium text-zinc-700 inset-ring inset-ring-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-200 dark:inset-ring-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white";
const ICON_BTN =
	"inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white";

function ProblemCount({ n }: { n: number }) {
	return (
		<span className="inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-amber-100 px-1 font-mono text-[10px] leading-none font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
			{n}
		</span>
	);
}

function TreeRow({
	name,
	depth,
	active,
	problems,
	onSelect,
}: {
	name: FileName;
	depth: number;
	active: boolean;
	problems?: number;
	onSelect: (f: FileName) => void;
}) {
	const Icon = FILE_ICON[name];
	return (
		<li>
			<button
				type="button"
				onClick={() => onSelect(name)}
				aria-current={active ? "true" : undefined}
				className={`flex h-7 w-full items-center gap-2 rounded-md pr-2 text-left font-mono text-[13px] transition-colors ${
					active
						? "bg-zinc-200/70 text-zinc-900 dark:bg-zinc-800/80 dark:text-white"
						: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
				}`}
				style={{ paddingLeft: `${depth * 14 + 26}px` }}
			>
				<Icon
					size={14}
					strokeWidth={1.75}
					className="shrink-0 text-zinc-400 dark:text-zinc-500"
					aria-hidden="true"
				/>
				<span className="truncate">{name}</span>
				{/* R3 · the tree carries the problem count; nothing else repeats it */}
				{problems ? (
					<span className="ml-auto" title={`${problems} warning`}>
						<ProblemCount n={problems} />
					</span>
				) : null}
			</button>
		</li>
	);
}

function Skeleton({ className = "" }: { className?: string }) {
	return (
		<span
			className={`block h-2.5 animate-pulse rounded-sm bg-zinc-200 dark:bg-zinc-800 ${className}`}
		/>
	);
}

/* ------------------------------------------------------------------ page */

export function PlaygroundRevisionPage() {
	const [active, setActive] = useState<FileName>("main.ts");
	const [srcOpen, setSrcOpen] = useState(true);
	const [tab, setTab] = useState<PanelTab>("terminal");
	const [mobileView, setMobileView] = useState<MobileView>("code");
	const [panelOpen, setPanelOpen] = useState(true);
	const [version, setVersion] = useState<EffectVersion>("v4");
	const [study, setStudy] = useState<StudyState>("ready");
	const [shown, setShown] = useState(LOGS.length);
	const [selectedSpan, setSelectedSpan] = useState(2);
	const [filesOpen, setFilesOpen] = useState(false);
	const [moreOpen, setMoreOpen] = useState(false);

	const lines = useMemo(() => SOURCE.split("\n"), []);

	// /play-revision?state=loading opens the boot state (linked from /play-review).
	useEffect(() => {
		const s = new URLSearchParams(window.location.search).get("state");
		if (s === "loading") setStudy("loading");
	}, []);
	const loading = study === "loading";
	const running = study === "running" || shown < LOGS.length;

	// Re-run replays the transcript so the panel shows a run in progress.
	useEffect(() => {
		if (shown >= LOGS.length) {
			if (study === "running") setStudy("ready");
			return;
		}
		const t = setTimeout(() => setShown((n) => n + 1), 140);
		return () => clearTimeout(t);
	}, [shown, study]);

	const rerun = () => {
		setStudy("running");
		setShown(0);
		setTab("terminal");
		setMobileView((v) => (v === "code" ? v : "terminal"));
	};

	useEffect(() => {
		if (!filesOpen && !moreOpen) return;
		const close = () => {
			setFilesOpen(false);
			setMoreOpen(false);
		};
		const key = (e: KeyboardEvent) => e.key === "Escape" && close();
		document.addEventListener("click", close);
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("click", close);
			document.removeEventListener("keydown", key);
		};
	}, [filesOpen, moreOpen]);

	const ActiveIcon = FILE_ICON[active];

	/* ----- output panel bodies (shared by desktop panel and mobile views) */

	const terminal = (
		<div className="px-4 py-3 font-mono text-[13px] leading-6">
			{/* R6 · regular weight; colour only on the level; one timestamp format */}
			{LOGS.slice(0, shown).map((l) => (
				<div
					key={l.time}
					className="flex gap-3 whitespace-pre-wrap text-zinc-800 dark:text-zinc-200"
				>
					<span className="shrink-0 text-zinc-400 tabular-nums dark:text-zinc-500">
						{l.time}
					</span>
					<span className="shrink-0 text-green-700 dark:text-green-400">
						{l.level}
					</span>
					<span className="hidden shrink-0 text-zinc-400 md:inline dark:text-zinc-500">
						#1
					</span>
					<span className="min-w-0">{l.text}</span>
				</div>
			))}
			{shown >= LOGS.length ? (
				<div className="mt-3 flex gap-3 border-t border-zinc-200 pt-3 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
					<span className="shrink-0 text-zinc-400 tabular-nums dark:text-zinc-500">
						09:31:36.760
					</span>
					<span className="flex min-w-0 items-start gap-2">
						<CircleCheck
							size={13}
							className="mt-[5px] shrink-0 text-green-600 dark:text-green-400"
							aria-hidden="true"
						/>
						<span>
							Exited with code 0
							<span className="text-zinc-400 dark:text-zinc-500">
								{" "}
								· watching for changes
							</span>
						</span>
					</span>
				</div>
			) : (
				<div className="mt-1 flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
					<span className="h-3.5 w-1.5 animate-pulse bg-zinc-400 dark:bg-zinc-500" />
				</div>
			)}
		</div>
	);

	const sel = SPANS[selectedSpan];
	const traces = (
		<div className="grid min-h-full grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px]">
			<div className="min-w-0 py-2">
				<div className="grid grid-cols-[minmax(120px,180px)_minmax(0,1fr)_64px] gap-3 px-4 pb-1.5 font-mono text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
					<span>Span</span>
					<span>Timeline · 8.18s</span>
					<span className="text-right">Duration</span>
				</div>
				{SPANS.map((s, i) => {
					const left = (s.start / TOTAL_MS) * 100;
					const width = Math.max((s.duration / TOTAL_MS) * 100, 0.5);
					const on = i === selectedSpan;
					return (
						<button
							// biome-ignore lint/suspicious/noArrayIndexKey: static span list
							key={i}
							type="button"
							onClick={() => setSelectedSpan(i)}
							className={`grid h-7 w-full grid-cols-[minmax(120px,180px)_minmax(0,1fr)_64px] items-center gap-3 px-4 text-left font-mono text-xs transition-colors ${
								on
									? "bg-zinc-100 dark:bg-zinc-800/70"
									: "hover:bg-zinc-50 dark:hover:bg-zinc-900"
							}`}
						>
							<span
								className="truncate text-zinc-800 dark:text-zinc-200"
								style={{ paddingLeft: `${s.depth * 12}px` }}
							>
								{s.name}
								{s.attrs?.n ? (
									<span className="text-zinc-400 dark:text-zinc-500">
										{" "}
										{s.attrs.n}
									</span>
								) : null}
							</span>
							<span className="relative h-2">
								<span
									className={`absolute top-0 h-2 rounded-[2px] ${
										on
											? "bg-zinc-900 dark:bg-white"
											: s.depth === 0
												? "bg-zinc-400 dark:bg-zinc-500"
												: "bg-zinc-300 dark:bg-zinc-700"
									}`}
									style={{ left: `${left}%`, width: `${width}%` }}
								/>
							</span>
							<span className="text-right text-zinc-500 tabular-nums dark:text-zinc-400">
								{s.duration >= 1000
									? `${(s.duration / 1000).toFixed(2)}s`
									: `${s.duration}ms`}
							</span>
						</button>
					);
				})}
			</div>
			<aside className="hidden border-l border-zinc-200 px-4 py-3 md:block dark:border-zinc-800">
				<p className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
					{sel.name}
				</p>
				<dl className="mt-3 space-y-2 font-mono text-xs">
					<div className="flex justify-between gap-3">
						<dt className="text-zinc-500 dark:text-zinc-400">duration</dt>
						<dd className="text-zinc-900 tabular-nums dark:text-white">
							{sel.duration}ms
						</dd>
					</div>
					{Object.entries(sel.attrs ?? {}).map(([k, v]) => (
						<div key={k} className="flex flex-col gap-0.5">
							<dt className="text-zinc-500 dark:text-zinc-400">{k}</dt>
							<dd className="wrap-break-word text-zinc-900 dark:text-white">
								{v}
							</dd>
						</div>
					))}
				</dl>
			</aside>
		</div>
	);

	const problems = (
		<ul className="py-1">
			<li>
				<button
					type="button"
					className="flex w-full items-start gap-2.5 px-4 py-2 text-left text-[13px] hover:bg-zinc-50 dark:hover:bg-zinc-900"
				>
					<TriangleAlert
						size={14}
						className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
						aria-hidden="true"
					/>
					<span className="min-w-0">
						<span className="text-zinc-900 dark:text-white">
							{PROBLEM.message}
						</span>
						<span className="ml-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
							{PROBLEM.source} · src/main.ts:{PROBLEM.line}:{PROBLEM.col}
						</span>
					</span>
				</button>
			</li>
		</ul>
	);

	const panelBody = (which: PanelTab) =>
		which === "terminal" ? terminal : which === "traces" ? traces : problems;

	const panelTabs: { id: PanelTab; label: string; count?: number }[] = [
		{ id: "terminal", label: "Terminal" },
		{ id: "traces", label: "Traces" },
		{ id: "problems", label: "Problems", count: 1 },
	];

	/* ----- code */

	const code = (
		<div className="relative min-h-0 flex-1">
			{/* R11 · a fade at the right edge signals the line continues */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-y-0 right-0 z-1 w-12 bg-linear-to-l from-white to-transparent dark:from-zinc-950"
			/>
			<div className="absolute inset-0 overflow-auto">
				<pre className="m-0 min-w-max py-3 pr-16 font-mono text-[13px] leading-6">
					{lines.map((line, i) => {
						const n = i + 1;
						const isProblem = n === PROBLEM.line;
						return (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: line number
								key={i}
								className={`group/line flex ${n === 1 ? "bg-zinc-100/80 dark:bg-zinc-900/70" : ""}`}
							>
								<span
									className={`sticky left-0 w-12 shrink-0 bg-inherit pr-4 text-right tabular-nums select-none md:w-14 ${
										n === 1
											? "text-zinc-900 dark:text-zinc-200"
											: "text-zinc-400 dark:text-zinc-600"
									}`}
								>
									{n}
								</span>
								<span className="relative whitespace-pre tok-fg">
									{isProblem ? (
										<span className="relative">
											<span className="underline decoration-amber-500 decoration-wavy decoration-1 underline-offset-[5px]">
												{highlight(line)}
											</span>
											{/* hover diagnostic */}
											<span className="pointer-events-none absolute top-7 left-8 z-10 hidden w-max max-w-sm items-start gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 font-sans text-xs whitespace-normal text-zinc-700 shadow-lg group-hover/line:flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
												<TriangleAlert
													size={13}
													className="mt-px shrink-0 text-amber-600 dark:text-amber-400"
												/>
												<span>
													{PROBLEM.message}
													<span className="ml-1.5 text-zinc-500 dark:text-zinc-400">
														{PROBLEM.source}
													</span>
												</span>
											</span>
										</span>
									) : line ? (
										highlight(line)
									) : (
										" "
									)}
								</span>
							</div>
						);
					})}
				</pre>
			</div>
		</div>
	);

	const codeSkeleton = (
		<div className="flex-1 space-y-3.5 px-6 py-5">
			{[48, 30, 40, 0, 72, 58, 44, 36, 80, 28, 12, 50, 10].map((w, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
				<div key={i} style={{ width: `${w}%` }}>
					<Skeleton className={w === 0 ? "opacity-0" : ""} />
				</div>
			))}
		</div>
	);

	/* ----- render */

	return (
		<div className="relative flex h-dvh flex-col overflow-hidden bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-white">
			{/* R10 · "Play" is the page's one name, and the nav marks it current */}
			<Navigation activePath="/play" />

			<div className="flex min-h-0 flex-1 flex-col pt-16 in-[.has-announcement]:pt-26">
				<div className="flex min-h-0 flex-1">
					{/* ---------- sidebar (md+) */}
					<aside className="hidden w-60 shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 md:flex dark:border-zinc-800 dark:bg-zinc-950">
						<div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-200 pr-2 pl-4 dark:border-zinc-800">
							<span className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
								Files
							</span>
							<span className="flex">
								<button
									type="button"
									className={ICON_BTN}
									aria-label="New file"
								>
									<FilePlus size={14} strokeWidth={1.75} />
								</button>
								<button
									type="button"
									className={ICON_BTN}
									aria-label="New folder"
								>
									<FolderPlus size={14} strokeWidth={1.75} />
								</button>
							</span>
						</div>
						{loading ? (
							<div className="space-y-3 px-4 py-4">
								<Skeleton className="w-16" />
								<Skeleton className="ml-5 w-24" />
								<Skeleton className="ml-5 w-20" />
								<Skeleton className="w-24" />
								<Skeleton className="w-28" />
								<Skeleton className="w-20" />
							</div>
						) : (
							<nav className="overflow-y-auto px-2 py-2" aria-label="Files">
								<ul className="flex flex-col gap-px">
									<li>
										<button
											type="button"
											onClick={() => setSrcOpen((o) => !o)}
											aria-expanded={srcOpen}
											className="flex h-7 w-full items-center gap-1.5 rounded-md pr-2 pl-2 text-left font-mono text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
										>
											{srcOpen ? (
												<ChevronDown
													size={13}
													className="shrink-0 text-zinc-400"
												/>
											) : (
												<ChevronRight
													size={13}
													className="shrink-0 text-zinc-400"
												/>
											)}
											<FolderOpen
												size={14}
												strokeWidth={1.75}
												className="shrink-0 text-zinc-400 dark:text-zinc-500"
											/>
											src
										</button>
										{srcOpen && (
											<ul className="flex flex-col gap-px">
												{SRC_FILES.map((f) => (
													<TreeRow
														key={f}
														name={f}
														depth={1}
														active={active === f}
														problems={f === "main.ts" ? 1 : undefined}
														onSelect={setActive}
													/>
												))}
											</ul>
										)}
									</li>
									{ROOT_FILES.map((f) => (
										<TreeRow
											key={f}
											name={f}
											depth={0}
											active={active === f}
											onSelect={setActive}
										/>
									))}
								</ul>
							</nav>
						)}
					</aside>

					{/* ---------- editor column */}
					<section className="flex min-w-0 flex-1 flex-col">
						{/* toolbar row */}
						<div className="flex h-10 shrink-0 items-stretch border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
							{/* desktop: tab · R3 no unsaved dot — edits save and re-run on their own */}
							<div className="hidden items-stretch md:flex">
								<div
									className={`-mb-px flex h-full items-center gap-2 border-r border-b-2 border-r-zinc-200 bg-white px-4 text-[13px] ${TAB_ON} dark:border-r-zinc-800 dark:bg-zinc-950`}
								>
									<ActiveIcon
										size={14}
										strokeWidth={1.75}
										className="text-zinc-400 dark:text-zinc-500"
									/>
									<span className="font-mono">{active}</span>
									<button
										type="button"
										aria-label={`Close ${active}`}
										className="-mr-1 ml-1 rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
									>
										<X size={12} />
									</button>
								</div>
							</div>

							{/* mobile: file picker (R1) */}
							<div className="relative flex items-center pl-2 md:hidden">
								<button
									type="button"
									onClick={(e) => {
										e.stopPropagation();
										setFilesOpen((o) => !o);
										setMoreOpen(false);
									}}
									aria-expanded={filesOpen}
									className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-[13px] text-zinc-900 hover:bg-zinc-100 dark:text-white dark:hover:bg-zinc-800"
								>
									<ActiveIcon
										size={14}
										strokeWidth={1.75}
										className="text-zinc-400"
									/>
									{active}
									<ChevronDown size={13} className="text-zinc-400" />
								</button>
								{filesOpen && (
									<div className="absolute top-full left-2 z-20 mt-1 w-56 rounded-md border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
										{[
											...SRC_FILES.map((f) => ({ f, d: "src/" })),
											...ROOT_FILES.map((f) => ({ f, d: "" })),
										].map(({ f, d }) => {
											const Icon = FILE_ICON[f];
											return (
												<button
													key={f}
													type="button"
													onClick={() => setActive(f)}
													className={`flex h-8 w-full items-center gap-2 rounded px-2 text-left font-mono text-[13px] ${
														active === f
															? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white"
															: "text-zinc-600 dark:text-zinc-300"
													}`}
												>
													<Icon
														size={14}
														strokeWidth={1.75}
														className="text-zinc-400"
													/>
													<span className="text-zinc-400 dark:text-zinc-500">
														{d}
													</span>
													<span className="-ml-2">{f}</span>
													{f === "main.ts" && (
														<span className="ml-auto">
															<ProblemCount n={1} />
														</span>
													)}
												</button>
											);
										})}
									</div>
								)}
							</div>

							{/* actions */}
							<div className="ml-auto flex items-center gap-2 px-2 md:px-3">
								{/* R7 · the team's segmented switch, kept — with its (rc) label */}
								<div className="hidden md:block">
									<VersionSwitch
										value={version}
										onChange={setVersion}
										aria-label="Effect version for this playground"
									/>
								</div>
								<div className="md:hidden">
									<VersionSwitch
										value={version}
										onChange={setVersion}
										labels={{ v4: "v4", v3: "v3" }}
										aria-label="Effect version for this playground"
									/>
								</div>
								<span className="hidden h-4 w-px bg-zinc-200 md:block dark:bg-zinc-800" />
								{/* R4 · "Reset code" — distinct from the output panel's "Re-run" */}
								<button
									type="button"
									className={TOOL_BTN.replace(
										"inline-flex",
										"hidden md:inline-flex",
									)}
									title="Discard your edits and restore the example"
								>
									<RotateCcw size={13} />
									Reset code
								</button>
								<button type="button" className={TOOL_BTN} aria-label="Share">
									<Share2 size={13} />
									<span className="hidden sm:inline">Share</span>
								</button>
								{/* mobile overflow keeps Reset reachable without crowding */}
								<div className="relative md:hidden">
									<button
										type="button"
										aria-label="More actions"
										aria-expanded={moreOpen}
										onClick={(e) => {
											e.stopPropagation();
											setMoreOpen((o) => !o);
											setFilesOpen(false);
										}}
										className={ICON_BTN}
									>
										<Ellipsis size={16} />
									</button>
									{moreOpen && (
										<div className="absolute top-full right-0 z-20 mt-1 w-44 rounded-md border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
											<button
												type="button"
												className="flex h-8 w-full items-center gap-2 rounded px-2 text-left text-[13px] text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
											>
												<RotateCcw size={13} /> Reset code
											</button>
											<button
												type="button"
												onClick={rerun}
												className="flex h-8 w-full items-center gap-2 rounded px-2 text-left text-[13px] text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
											>
												<RotateCw size={13} /> Re-run
											</button>
										</div>
									)}
								</div>
							</div>
						</div>

						{/* mobile view strip (R1) — one panel at a time */}
						<div
							role="tablist"
							aria-label="Playground view"
							className="flex h-10 shrink-0 gap-5 overflow-x-auto border-b border-zinc-200 px-4 md:hidden dark:border-zinc-800"
						>
							{(
								[{ id: "code", label: "Code" }, ...panelTabs] as {
									id: MobileView;
									label: string;
									count?: number;
								}[]
							).map((t) => (
								<button
									key={t.id}
									type="button"
									role="tab"
									aria-selected={mobileView === t.id}
									onClick={() => setMobileView(t.id)}
									className={`${TAB} shrink-0 ${mobileView === t.id ? TAB_ON : TAB_OFF}`}
								>
									{t.label}
									{t.count ? <ProblemCount n={t.count} /> : null}
								</button>
							))}
						</div>

						{/* body */}
						<div className="flex min-h-0 flex-1 flex-col bg-white dark:bg-zinc-950">
							{loading ? (
								codeSkeleton
							) : (
								<>
									<div
										className={`min-h-0 flex-1 flex-col ${mobileView === "code" ? "flex" : "hidden"} md:flex`}
									>
										{code}
									</div>
									{mobileView !== "code" && (
										<div className="min-h-0 flex-1 overflow-auto md:hidden">
											{panelBody(mobileView)}
										</div>
									)}
								</>
							)}
						</div>
					</section>
				</div>

				{/* ---------- output panel (md+) */}
				<div
					className={`hidden shrink-0 flex-col border-t border-zinc-200 bg-zinc-50 md:flex dark:border-zinc-800 dark:bg-zinc-950 ${
						panelOpen ? "h-60" : "h-10"
					}`}
				>
					<div className="flex h-10 shrink-0 items-stretch border-b border-zinc-200 pl-4 dark:border-zinc-800">
						<div role="tablist" aria-label="Output" className="flex gap-6">
							{panelTabs.map((t) => (
								<button
									key={t.id}
									type="button"
									role="tab"
									aria-selected={tab === t.id}
									onClick={() => {
										setTab(t.id);
										setPanelOpen(true);
									}}
									className={`${TAB} ${tab === t.id ? TAB_ON : TAB_OFF}`}
								>
									{t.label}
									{t.count ? <ProblemCount n={t.count} /> : null}
								</button>
							))}
						</div>
						<div className="ml-auto flex items-center gap-1 pr-2">
							{/* R4 · "Re-run", same ghost recipe as the panel toggle beside it */}
							<button
								type="button"
								onClick={rerun}
								disabled={loading}
								className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
							>
								<RotateCw size={13} className={running ? "animate-spin" : ""} />
								Re-run
							</button>
							<button
								type="button"
								onClick={() => setPanelOpen((o) => !o)}
								aria-label={panelOpen ? "Collapse output" : "Expand output"}
								className={ICON_BTN}
							>
								<PanelBottomClose
									size={14}
									className={panelOpen ? "" : "rotate-180"}
								/>
							</button>
						</div>
					</div>
					{panelOpen && (
						<div className="min-h-0 flex-1 overflow-auto bg-white dark:bg-zinc-950">
							{loading ? (
								<div className="space-y-3 px-4 py-4">
									<Skeleton className="w-72" />
									<Skeleton className="w-56" />
								</div>
							) : (
								panelBody(tab)
							)}
						</div>
					)}
				</div>

				{/* ---------- status bar · R2 language-server state lives here */}
				<footer className="flex h-7 shrink-0 items-center gap-4 border-t border-zinc-200 bg-zinc-50 px-4 font-mono text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
					<span className="flex items-center gap-1.5">
						<span
							className={`h-1.5 w-1.5 rounded-full ${
								loading
									? "animate-pulse bg-amber-500"
									: running
										? "animate-pulse bg-amber-500"
										: "bg-green-500"
							}`}
						/>
						{loading
							? "Installing dependencies…"
							: running
								? "Running"
								: "Ready"}
					</span>
					{!loading && (
						<button
							type="button"
							onClick={() => {
								setTab("problems");
								setPanelOpen(true);
								setMobileView("problems");
							}}
							className="flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white"
						>
							<TriangleAlert
								size={11}
								className="text-amber-600 dark:text-amber-400"
							/>
							1
						</button>
					)}
					<span className="ml-auto hidden sm:inline">Ln 1, Col 1</span>
					<span className="hidden sm:inline">TypeScript 5.9</span>
					<span>effect@{VERSION_PKG[version]}</span>
				</footer>
			</div>
		</div>
	);
}
