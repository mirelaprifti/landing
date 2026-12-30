import {
	Activity,
	Check,
	ChevronDown,
	ChevronRight,
	CircleCheck,
	Copy,
	Download,
	FileCode2,
	FileJson,
	Folder,
	Link2,
	PanelBottomClose,
	PanelLeft,
	RotateCcw,
	Terminal,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { scrollableCode } from "../../utils/scrollableCode";
import { Button } from "../ui/Button";
import { type EffectVersion, VersionSwitch } from "../ui/VersionSwitch";
import { Navigation } from "./Navigation";
import {
	defaultVersion,
	playgroundPackages,
	sharedVersion,
} from "./playgroundVersions";

const files = [
	"main.ts",
	"DevTools.ts",
	"package.json",
	"dprint.json",
	"tsconfig.json",
] as const;
type FileName = (typeof files)[number];

function project(version: EffectVersion): Record<FileName, string> {
	return {
		"main.ts": `import { Effect } from "effect"
import { traced } from "./DevTools"

const greet = (name: string) =>
  Effect.gen(function* () {
    yield* Effect.log("Hello, " + name + "!")
  }).pipe(traced("greet"))

const program = Effect.gen(function* () {
  yield* Effect.log("Welcome to the Effect Playground")
  yield* greet("World")
}).pipe(traced("program"))

Effect.runPromise(program)`,
		"DevTools.ts": `import { Effect } from "effect"

export const traced = (name: string) =>
  Effect.withSpan(name, {
    attributes: { source: "Playground" }
  })`,
		"package.json": JSON.stringify(
			{
				name: "effect-playground",
				private: true,
				type: "module",
				dependencies: {
					effect:
						version === "v3"
							? `^${playgroundPackages.v3}`
							: playgroundPackages.v4,
				},
			},
			null,
			2,
		),
		"tsconfig.json": JSON.stringify(
			{
				compilerOptions: {
					target: "ESNext",
					module: "ESNext",
					moduleResolution: "Bundler",
					strict: true,
					noEmit: true,
				},
				include: ["src"],
			},
			null,
			2,
		),
		"dprint.json": JSON.stringify(
			{
				typescript: { semiColons: "asi", indentWidth: 2 },
				excludes: ["node_modules"],
			},
			null,
			2,
		),
	};
}

const TOKEN_RE =
	/(\/\/.*$)|(`[^`]*`|"[^"]*")|\b(import|as|from|const|function|yield|let|for|export|string|true)\b|\.([a-zA-Z]+)(?=\()|\b(\d+)\b/g;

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

const muted = "text-zinc-600 dark:text-zinc-400";
const label =
	"font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400";
const rule = "border-zinc-200 dark:border-zinc-800";
const small = "h-8 px-2.5 text-[13px] max-sm:size-8 max-sm:p-0";
const surface = "bg-zinc-50 dark:bg-zinc-950";

function Output({ trace }: { trace: boolean }) {
	if (trace)
		return (
			<div className="space-y-3 px-4 py-4 font-mono text-xs">
				{["program", "greet"].map((name, i) => (
					<div key={name} className="flex items-center gap-4">
						<span className="w-20">
							{i ? "└ " : ""}
							{name}
						</span>
						<div className="flex flex-1 justify-end rounded-sm bg-zinc-100 dark:bg-zinc-800">
							<div
								className={`h-3 rounded-sm ${i ? "w-1/4 bg-blue-500" : "w-full bg-violet-500"}`}
							/>
						</div>
						<span className="w-10 text-right">{i ? 1 : 4} ms</span>
					</div>
				))}
			</div>
		);
	return (
		<div className="space-y-1 px-4 py-3 font-mono text-[13px] leading-5">
			{["Welcome to the Effect Playground", "Hello, World!"].map(
				(message, i) => (
					<div className="flex gap-3" key={message}>
						<span className={`hidden sm:inline ${muted}`}>
							09:31:36.75{i ? 9 : 6}
						</span>
						<span className="text-green-700 dark:text-green-400">INFO</span>
						{message}
					</div>
				),
			)}
			<div className={`flex items-center gap-2 pt-2 ${muted}`}>
				<CircleCheck size={14} className="text-green-600 dark:text-green-400" />
				Exited with code 0
			</div>
		</div>
	);
}

export function PlaygroundMockPage() {
	const [active, setActive] = useState<FileName>("main.ts");
	const [version, setVersion] = useState<EffectVersion>(defaultVersion);
	const [expanded, setExpanded] = useState(true);
	const [sidebar, setSidebar] = useState(true);
	const [tab, setTab] = useState<"Terminal" | "Traces" | null>("Terminal");
	const [copied, setCopied] = useState<
		"code" | "link" | "code-error" | "link-error" | null
	>(null);
	const [shareUrl, setShareUrl] = useState("");
	const share = useRef<HTMLDialogElement>(null);
	const reset = useRef<HTMLDialogElement>(null);
	const source = project(version)[active];

	useEffect(() => {
		const params = new URLSearchParams(location.search);
		setVersion(sharedVersion(params.get("version")));
		const file = files.find((f) => f === params.get("file"));
		if (file) setActive(file);
	}, []);
	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(null), 1600);
		return () => clearTimeout(timer);
	}, [copied]);

	async function copy(kind: "code" | "link") {
		try {
			await navigator.clipboard.writeText(kind === "code" ? source : shareUrl);
			setCopied(kind);
		} catch {
			setCopied(kind === "code" ? "code-error" : "link-error");
		}
	}
	function fileRow(file: FileName) {
		const Icon = file.endsWith(".ts") ? FileCode2 : FileJson;
		const selected = file === active;
		return (
			<button
				type="button"
				key={file}
				aria-pressed={selected}
				onClick={() => setActive(file)}
				className={`flex h-8 w-full items-center gap-2 rounded-md font-mono text-[13px] ${file.endsWith(".ts") ? "pl-8" : "pl-3"} ${selected ? "bg-zinc-200/80 text-zinc-950 dark:bg-zinc-800 dark:text-white" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"}`}
			>
				<Icon
					size={15}
					className={
						file.endsWith(".ts")
							? "text-blue-600 dark:text-blue-400"
							: "text-zinc-500"
					}
				/>
				{file}
			</button>
		);
	}
	const dialogStyle = `m-auto w-[min(26rem,92vw)] rounded-xl border ${rule} bg-white p-5 text-inherit shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-xs dark:bg-zinc-900`;
	return (
		<div
			className={`h-dvh in-[.has-announcement]:h-[calc(100dvh-2.5rem)] ${surface} text-zinc-900 dark:text-white`}
		>
			<Navigation skipToMain activePath="/play" />
			<main
				id="main-content"
				tabIndex={-1}
				className="mx-auto flex h-full max-w-[77.75rem] flex-col pt-16 md:px-8 md:pb-6"
			>
				<header className="flex shrink-0 items-center gap-2 px-3 py-4 max-[370px]:px-2 md:gap-4 md:px-0 md:py-5">
					<h1 className="text-lg font-semibold tracking-tight max-[370px]:text-base sm:text-3xl">
						Playground
					</h1>
					<VersionSwitch
						value={version}
						onChange={setVersion}
						className="max-[370px]:[&_button]:px-1.5"
					/>
					<div className="ml-auto flex gap-1 sm:gap-2">
						<Button
							variant="ghost"
							className={small}
							aria-label="Reset playground"
							onClick={() => reset.current?.showModal()}
						>
							<RotateCcw size={14} />
							<span className="hidden sm:inline">Reset</span>
						</Button>
						<Button
							variant="primary"
							className={small}
							aria-label="Share"
							onClick={() => {
								const url = new URL(location.pathname, location.origin);
								url.searchParams.set("version", version);
								url.searchParams.set("file", active);
								setShareUrl(url.href);
								share.current?.showModal();
							}}
						>
							<Link2 size={15} />
							<span className="hidden sm:inline">Share</span>
						</Button>
					</div>
				</header>
				<div
					className={`flex min-h-0 flex-1 overflow-hidden border-y md:rounded-xl md:border md:shadow-sm ${rule}`}
				>
					{sidebar && (
						<aside
							className={`hidden w-48 shrink-0 flex-col overflow-auto border-r lg:w-56 md:flex ${rule}`}
						>
							<h2
								className={`flex h-11 shrink-0 items-center border-b px-5 ${rule} ${label}`}
							>
								{"// Files"}
							</h2>
							<nav aria-label="Project files" className="p-2">
								<button
									type="button"
									aria-expanded={expanded}
									onClick={() => setExpanded(!expanded)}
									className={`flex h-8 w-full items-center gap-2 rounded-md px-2 font-mono text-[13px] hover:bg-zinc-100 dark:hover:bg-zinc-900 ${muted}`}
								>
									{expanded ? (
										<ChevronDown size={13} />
									) : (
										<ChevronRight size={13} />
									)}
									<Folder size={15} />
									src
								</button>
								{expanded && files.slice(0, 2).map(fileRow)}
								{files.slice(2).map(fileRow)}
							</nav>
						</aside>
					)}
					<section
						aria-label="Source and output"
						className="flex min-w-0 flex-1 flex-col bg-white dark:bg-zinc-900/40"
					>
						<div
							className={`flex h-11 shrink-0 items-center gap-2 border-b px-2 ${rule}`}
						>
							<Button
								variant="ghost"
								className="hidden size-8 p-0 md:flex"
								aria-label="Toggle files"
								aria-expanded={sidebar}
								onClick={() => setSidebar(!sidebar)}
							>
								<PanelLeft size={15} />
							</Button>
							<div className="hidden items-center gap-2 font-mono text-[13px] md:flex">
								{active.endsWith(".ts") && (
									<>
										<span className={muted}>src</span>
										<ChevronRight size={12} className={muted} />
									</>
								)}
								{active}
							</div>
							<select
								aria-label="Project file"
								value={active}
								onChange={(e) => setActive(e.target.value as FileName)}
								className="min-w-0 bg-transparent font-mono text-[13px] md:hidden"
							>
								{files.map((f) => (
									<option key={f} value={f}>
										{f.endsWith(".ts") ? "src/" : ""}
										{f}
									</option>
								))}
							</select>
							<span
								className={`ml-auto hidden font-mono text-xs sm:inline ${muted}`}
							>
								{active.endsWith(".ts") ? "TypeScript" : "JSON"}
							</span>
							<Button
								variant="ghost"
								className="ml-auto size-8 p-0 sm:ml-0"
								aria-label="Copy code"
								title="Copy code"
								onClick={() => copy("code")}
							>
								{copied === "code" ? <Check size={15} /> : <Copy size={15} />}
							</Button>
							<output className="sr-only">
								{copied === "code"
									? "Code copied"
									: copied === "code-error"
										? "Copy failed"
										: ""}
							</output>
						</div>
						<pre
							ref={scrollableCode}
							title={`Source code for ${active}`}
							key={active}
							className="tok-fg focus-visible:outline-offset-[-3px] min-h-0 flex-1 overflow-auto py-4 font-mono text-[13px] leading-6 lg:text-sm lg:leading-6 [@media(max-height:760px)]:leading-[21px]"
						>
							<code>
								{source.split("\n").map((line, i) => (
									<span
										// biome-ignore lint/suspicious/noArrayIndexKey: fixed source line numbers
										key={i}
										className="block w-max min-w-full pr-4 max-sm:w-full max-sm:whitespace-pre-wrap max-sm:wrap-anywhere max-sm:pl-9 max-sm:pr-2 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
									>
										<span
											className="inline-block w-11 pr-4 max-sm:-ml-9 max-sm:w-9 max-sm:pr-3 text-right text-zinc-600 select-none md:w-16 md:pr-6 dark:text-zinc-400"
											aria-hidden="true"
										>
											{i + 1}
										</span>
										{highlight(line)}
									</span>
								))}
							</code>
						</pre>
						<div
							className={`flex h-11 shrink-0 items-stretch gap-5 border-t px-3 sm:px-5 ${rule} ${surface}`}
						>
							{(["Terminal", "Traces"] as const).map((name) => (
								<button
									type="button"
									key={name}
									aria-pressed={tab === name}
									onClick={() => setTab(name)}
									className={`flex items-center gap-2 border-b-2 pt-0.5 text-[13px] font-medium ${tab === name ? "border-current" : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"}`}
								>
									{name === "Terminal" ? (
										<Terminal size={15} />
									) : (
										<Activity size={15} />
									)}
									{name}
								</button>
							))}
							<span
								className={`ml-auto flex items-center gap-2 font-mono text-xs ${muted}`}
							>
								<span className="size-1.5 rounded-full bg-green-500" />
								Ready
							</span>
							<Button
								variant="ghost"
								className="size-8 self-center p-0"
								aria-label={tab ? "Collapse output" : "Expand output"}
								onClick={() => setTab(tab ? null : "Terminal")}
							>
								<PanelBottomClose
									size={15}
									className={tab ? "" : "rotate-180"}
								/>
							</Button>
						</div>
						{tab && (
							<div
								className={`h-[clamp(6.5rem,15dvh,9rem)] shrink-0 overflow-auto border-t ${rule}`}
							>
								<Output trace={tab === "Traces"} />
							</div>
						)}
					</section>
				</div>
			</main>
			<dialog
				ref={share}
				aria-labelledby="share-heading"
				className={dialogStyle}
			>
				<div className="flex items-center justify-between">
					<h2
						id="share-heading"
						className="text-xl font-semibold tracking-tight"
					>
						Share playground
					</h2>
					<Button
						variant="ghost"
						className="size-8 p-0"
						aria-label="Close"
						onClick={() => share.current?.close()}
					>
						<X size={16} />
					</Button>
				</div>
				<p className={`mt-2 text-sm ${muted}`}>
					This link opens {active} with Effect {version}.
				</p>
				<div className="my-4 flex gap-2">
					<input
						aria-label="Share link"
						readOnly
						value={shareUrl}
						onFocus={(e) => e.target.select()}
						className={`min-w-0 flex-1 rounded-md border px-2 font-mono text-xs ${rule} ${surface}`}
					/>
					<Button size="sm" variant="primary" onClick={() => copy("link")}>
						<span aria-live="polite">
							{copied === "link"
								? "Copied"
								: copied === "link-error"
									? "Copy failed"
									: "Copy link"}
						</span>
					</Button>
				</div>
				<a
					className="inline-flex items-center gap-2 text-sm hover:underline"
					download={active}
					href={`data:text/plain;charset=utf-8,${encodeURIComponent(source)}`}
				>
					<Download size={14} />
					Download {active}
				</a>
			</dialog>
			<dialog
				ref={reset}
				aria-labelledby="reset-heading"
				className={dialogStyle}
			>
				<h2 id="reset-heading" className="text-xl font-semibold tracking-tight">
					Reset playground?
				</h2>
				<p className={`my-4 text-sm ${muted}`}>
					Return to main.ts with Effect {defaultVersion} and restore the default
					layout.
				</p>
				<div className="flex justify-end gap-2">
					<Button size="sm" onClick={() => reset.current?.close()}>
						Cancel
					</Button>
					<Button
						size="sm"
						variant="primary"
						onClick={() => {
							setActive("main.ts");
							setVersion(defaultVersion);
							setSidebar(true);
							setExpanded(true);
							setTab("Terminal");
							reset.current?.close();
						}}
					>
						Reset
					</Button>
				</div>
			</dialog>
		</div>
	);
}
