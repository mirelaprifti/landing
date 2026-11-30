import { createContext, useContext } from "react";
import { Icon } from "@/components/ui/Icon";
import {
	BLOG_POSTS,
	type BlogPost,
	type CommunityPick,
	getPostUrl,
} from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import {
	communityPicks,
	DAY,
	type Event,
	EVENTS,
	eventHref,
	LUMA_URL,
	relative,
	STATS,
} from "./dispatchData";
import { entryOf, MODULES, MOTW_URL, moduleTitle } from "./moduleOfTheWeek";

/* ─── The split ───────────────────────────────────────────────────────────
 * Two columns, two jobs. "In Effect" is the library itself: the latest
 * release and what it added, then this week's module. "Around Effect" is the
 * ecosystem: community work picked from This Week in Effect, then the next
 * events. Neither column repeats the other.
 */
const EVENT_LEAD_DAYS = 60;
const NEW_DAYS = 7;

/* ─── Color ───────────────────────────────────────────────────────────────
 * Each kind of news keeps the hue the blog already gives its tag (TAG_COLORS):
 * releases green, Module of the Week teal. The community takes blue
 * (the blog's TypeScript hue; no purple here).
 * Events take amber. How much color shows is the tone:
 *   mono  – none (the quiet baseline)
 *   keyed – colored kind labels, markers, and syntax
 *   glow  – keyed, plus a soft wash of each block's hue
 *   bold  – glow, plus a saturated lead and colored date tiles
 */
export type Tone = "mono" | "keyed" | "glow" | "bold";
const ToneContext = createContext<Tone>("mono");
const useTone = () => useContext(ToneContext);

type Accent = {
	/** Label text, readable on both themes. */
	text: string;
	dot: string;
	/** r,g,b for washes. */
	rgb: string;
	/** Tinted tile (bold tone). */
	tile: string;
};
const ACCENTS = {
	release: {
		text: "text-green-700 dark:text-green-400",
		dot: "bg-green-500",
		rgb: "34,197,94",
		tile: "bg-green-500/10 text-green-700 ring-1 ring-green-500/30 ring-inset dark:text-green-300",
	},
	module: {
		text: "text-teal-700 dark:text-teal-300",
		dot: "bg-teal-400",
		rgb: "45,212,191",
		tile: "bg-teal-400/10 text-teal-700 ring-1 ring-teal-400/30 ring-inset dark:text-teal-200",
	},
	community: {
		text: "text-blue-700 dark:text-blue-300",
		dot: "bg-blue-400",
		rgb: "96,165,250",
		tile: "bg-blue-400/10 text-blue-700 ring-1 ring-blue-400/30 ring-inset dark:text-blue-200",
	},
	event: {
		text: "text-amber-700 dark:text-amber-300",
		dot: "bg-amber-400",
		rgb: "251,191,36",
		tile: "bg-amber-400/10 text-amber-700 ring-1 ring-amber-400/30 ring-inset dark:text-amber-200",
	},
} satisfies Record<string, Accent>;

/** A soft corner wash in the block's hue. Image only, so hover still tints. */
function wash(tone: Tone, accent: Accent, strength: "lead" | "block") {
	if (tone === "glow")
		return {
			backgroundImage: `radial-gradient(60% 120% at 100% 0%, rgba(${accent.rgb},${strength === "lead" ? 0.14 : 0.07}), transparent 70%)`,
		};
	// Bold is flat: a solid tint on the lead only, no gradients. Painted as
	// an image layer so the hover color still shows through underneath.
	if (tone === "bold" && strength === "lead") {
		const tint = `rgba(${accent.rgb},0.14)`;
		return { backgroundImage: `linear-gradient(${tint}, ${tint})` };
	}
	return undefined;
}

/* Type: copied verbatim from the styleguide (TypographyStyleguidePage). */
const MICRO =
	"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400";
const CARD_TITLE = "text-lg font-semibold text-zinc-900 dark:text-white";
const SMALL_HEADING = "text-base font-semibold text-zinc-900 dark:text-white";
const CARD_BODY =
	"mt-1 text-sm leading-normal text-zinc-600 dark:text-zinc-400";
/** Fresh dates inside a MICRO row get ink. */
const INK = "text-zinc-900 dark:text-white";

/* Panel surface: raised a step off the page, stronger outer edge, quieter
 * lines inside. */
const PANEL_BG = "bg-zinc-50 dark:bg-[#111113]";
const LINE = "border-zinc-200/70 dark:border-[#1f1f23]";
const LINE_FILL = "bg-zinc-200/70 dark:bg-[#1f1f23]";
const DIVIDE = "divide-y divide-zinc-200/70 dark:divide-[#1f1f23]";
/** The release sits a touch lighter: it's the top story of the core column. */
const LEAD_BG = "bg-white dark:bg-[#18181b]";
/** The one hover in this section: a flat, solid tint. */
const HOVER = "transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900";
const FOCUS =
	"focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-400";
const LINK_MICRO =
	"inline-flex shrink-0 items-center gap-1 whitespace-nowrap transition-colors hover:text-zinc-900 dark:hover:text-white";

const isExternal = (href: string) => href.startsWith("http");
const externalProps = (href: string) =>
	isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

/* ─── Shared pieces ─────────────────────────────────────────────────────── */

function Dot({ accent }: { accent: Accent }) {
	return (
		<span
			aria-hidden="true"
			className={`size-1.5 shrink-0 rounded-full ${accent.dot}`}
		/>
	);
}

/** A column's (or a block's) label row: name left, one link right. */
function Header({
	label,
	accent,
	link,
}: {
	label: string;
	accent?: Accent;
	link?: { href: string; text: React.ReactNode };
}) {
	const tone = useTone();
	const colored = tone !== "mono" && accent;
	return (
		<div
			className={`flex items-center justify-between gap-3 border-b px-6 py-3 ${LINE} ${MICRO}`}
			style={
				tone === "bold" && accent
					? { borderBottomColor: `rgba(${accent.rgb},0.35)` }
					: undefined
			}
		>
			<span className="flex min-w-0 items-center gap-2 truncate">
				{colored && <Dot accent={accent} />}
				{label}
			</span>
			{link && (
				<a
					href={link.href}
					{...externalProps(link.href)}
					className={LINK_MICRO}
				>
					{link.text}
					<Icon
						name={isExternal(link.href) ? "arrow-up-right" : "arrow-right"}
						aria-hidden="true"
						className="text-xs"
					/>
				</a>
			)}
		</div>
	);
}

/** Kind on the left (in its hue), freshness on the right. */
function Meta({
	kind,
	accent,
	date,
	now,
}: {
	kind: string;
	accent: Accent;
	date: number;
	now: number;
}) {
	const tone = useTone();
	const fresh = now - date <= NEW_DAYS * DAY;
	return (
		<span
			className={`flex items-center justify-between gap-3 tabular-nums ${MICRO}`}
		>
			<span
				className={`flex min-w-0 items-center gap-2 truncate ${tone === "mono" ? "" : accent.text}`}
			>
				{tone !== "mono" && <Dot accent={accent} />}
				{kind}
			</span>
			<span className={`shrink-0 ${fresh ? INK : ""}`}>
				{relative(date, now)}
			</span>
		</span>
	);
}

/* Syntax: mono keeps weight-only shifts; the colored tones use a small theme
 * drawn from the same accents. */
const KEYWORD =
	"import|from|export|const|let|return|yield\\*?|function|async|await|new";
const IS_KEYWORD = new RegExp(`^(?:${KEYWORD})$`);
const SPLIT_WORDS = new RegExp(
	`(\\b(?:${KEYWORD})\\b|\\b[A-Z][A-Za-z]+\\b)`,
	"g",
);

function Code({ code }: { code: string }) {
	const tone = useTone();
	const tokens = code.split(/(\/\/.*$|"[^"]*"|`[^`]*`)/gm);
	if (tone === "mono")
		return (
			<>
				{tokens.map((t, i) =>
					t.startsWith("//") ? (
						<span key={i} className="text-zinc-400 dark:text-zinc-600">
							{t}
						</span>
					) : t.startsWith('"') || t.startsWith("`") ? (
						<span key={i} className="text-zinc-900 dark:text-zinc-200">
							{t}
						</span>
					) : (
						t
					),
				)}
			</>
		);
	return (
		<>
			{tokens.map((t, i) => {
				if (t.startsWith("//"))
					return (
						<span key={i} className="text-zinc-400 italic dark:text-zinc-600">
							{t}
						</span>
					);
				if (t.startsWith('"') || t.startsWith("`"))
					return (
						<span key={i} className="text-green-700 dark:text-green-300">
							{t}
						</span>
					);
				// Keywords blue, Capitalized names teal, the rest plain
				return t.split(SPLIT_WORDS).map((part, j) =>
					IS_KEYWORD.test(part) ? (
						<span
							key={`${i}-${j}`}
							className="text-blue-700 dark:text-blue-300"
						>
							{part}
						</span>
					) : /^[A-Z][A-Za-z]+$/.test(part) ? (
						<span
							key={`${i}-${j}`}
							className="text-teal-700 dark:text-teal-300"
						>
							{part}
						</span>
					) : (
						part
					),
				);
			})}
		</>
	);
}

/** Real code from the post, cropped like a window onto the editor. */
function CodeWindow({ code, file }: { code: string; file: string }) {
	const tone = useTone();
	const bold = tone === "bold";
	const surface = bold
		? "bg-zinc-950 border-zinc-800 dark:bg-black/60"
		: "bg-zinc-50 border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900/60";
	const fade = bold
		? "from-zinc-950 dark:from-black"
		: "from-zinc-50 dark:from-zinc-900";
	return (
		<div className={`relative h-36 overflow-hidden border ${surface}`}>
			<div
				className={`flex items-center gap-2 border-b px-3 py-1 font-mono text-[0.6875rem] text-zinc-500 ${bold ? "border-zinc-800" : "border-zinc-200 dark:border-zinc-800"}`}
			>
				{bold && (
					<span aria-hidden="true" className="flex gap-1">
						<span className="size-1.5 rounded-full bg-red-400/70" />
						<span className="size-1.5 rounded-full bg-amber-400/70" />
						<span className="size-1.5 rounded-full bg-green-400/70" />
					</span>
				)}
				{file}
			</div>
			<pre
				className={`p-3 font-mono text-[0.6875rem] leading-[1.6] whitespace-pre ${bold ? "text-zinc-300 [&_.text-green-700]:text-green-300 [&_.text-teal-700]:text-teal-300 [&_.text-blue-700]:text-blue-300" : "text-zinc-600 dark:text-zinc-400"}`}
			>
				<Code code={code} />
			</pre>
			{/* Fades the right and bottom edges, so the crop reads as "more".
			 * Bold has no gradients: the crop is a clean cut. */}
			{!bold && (
				<>
					<div
						aria-hidden="true"
						className={`pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l ${fade}`}
					/>
					<div
						aria-hidden="true"
						className={`pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t ${fade}`}
					/>
				</>
			)}
		</div>
	);
}

/* ─── In Effect ─────────────────────────────────────────────────────────── */

function ReleaseBlock({ release, now }: { release: BlogPost; now: number }) {
	const tone = useTone();
	const accent = ACCENTS.release;
	const version = release.title.replace(/^Effect\s+/, "");
	// A version number is a release; a new library (Effect UI) is a launch
	const kind = /\d/.test(version) ? `Release · ${version}` : "New library";
	return (
		<a
			href={getPostUrl(release)}
			{...externalProps(getPostUrl(release))}
			className={`block p-6 ${LEAD_BG} ${HOVER} ${FOCUS}`}
			style={wash(tone, accent, "lead")}
		>
			<Meta
				kind={kind}
				accent={accent}
				date={Date.parse(release.date)}
				now={now}
			/>
			<span className={`mt-3 block ${CARD_TITLE}`}>
				{release.headline ?? `${release.title} is out`}
			</span>
			{/* What the release added, by name */}
			{release.highlights &&
				(tone === "bold" ? (
					<span className="mt-4 flex flex-wrap gap-2">
						{release.highlights.map((h) => (
							<span
								key={h}
								className={`px-2 py-1 font-mono text-xs ${accent.tile}`}
							>
								{h}
							</span>
						))}
					</span>
				) : (
					<span className="mt-4 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
						{release.highlights.map((h) => (
							<span
								key={h}
								className="flex items-center gap-2 truncate font-mono text-xs text-zinc-700 dark:text-zinc-300"
							>
								<span
									aria-hidden="true"
									className={
										tone === "mono"
											? "text-zinc-400 dark:text-zinc-600"
											: accent.text
									}
								>
									+
								</span>
								{h}
							</span>
						))}
					</span>
				))}
		</a>
	);
}

function ModuleBlock({ module, now }: { module: BlogPost; now: number }) {
	const tone = useTone();
	const accent = ACCENTS.module;
	const n = String(entryOf(module)).padStart(2, "0");
	const file = module.packageName
		? `${module.packageName.split("/").pop()}.ts`
		: "example.ts";
	return (
		<a
			href={getAssetPath(MOTW_URL)}
			className={`flex flex-1 flex-col p-6 ${HOVER} ${FOCUS}`}
			style={wash(tone, accent, "block")}
		>
			<Meta
				kind={`Module of the Week · ${n}`}
				accent={accent}
				date={Date.parse(module.date)}
				now={now}
			/>
			<span className={`mt-3 block ${SMALL_HEADING}`}>
				{module.headline ?? moduleTitle(module)}
			</span>
			{module.packageName && (
				<span
					className={`block truncate font-mono ${CARD_BODY} ${tone === "bold" ? accent.text : ""}`}
				>
					{module.packageName}
				</span>
			)}
			{module.snippet && (
				<span className="mt-4 block">
					<CodeWindow code={module.snippet} file={file} />
				</span>
			)}
		</a>
	);
}

function CoreColumn({ now }: { now: number }) {
	const published = (p: BlogPost) => Date.parse(p.date) <= now;
	const release = BLOG_POSTS.filter(
		(p) => p.tags.includes("Release") && published(p),
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
	const module = MODULES.find(published);
	const patch = STATS.find((s) => s.label === "Latest patch");

	return (
		<div className={`flex min-w-0 flex-col ${PANEL_BG}`}>
			<Header
				label="In Effect"
				accent={ACCENTS.release}
				link={
					patch && {
						href: patch.href,
						text: (
							<>
								<span className="max-sm:hidden">Latest</span>
								<span className={`tabular-nums ${INK}`}>{patch.value}</span>
							</>
						),
					}
				}
			/>
			<div className={`flex flex-1 flex-col ${DIVIDE}`}>
				{release && <ReleaseBlock release={release} now={now} />}
				{module && <ModuleBlock module={module} now={now} />}
			</div>
		</div>
	);
}

/* ─── Around Effect ─────────────────────────────────────────────────────── */

function PickRow({ pick }: { pick: CommunityPick }) {
	const tone = useTone();
	return (
		<li className="flex flex-1">
			<a
				href={pick.url}
				target="_blank"
				rel="noopener noreferrer"
				className={`group flex min-w-0 flex-1 items-center gap-4 px-6 py-4 ${HOVER} ${FOCUS}`}
			>
				{/* The creator's avatar, square like the event covers, in its own colours */}
				{pick.image && (
					<img
						src={pick.image}
						alt=""
						loading="lazy"
						className={`size-10 shrink-0 border object-cover ${LINE}`}
					/>
				)}
				<span className="min-w-0 flex-1">
					<span className={`block truncate ${SMALL_HEADING}`}>
						{pick.title}
					</span>
					<span className={`block truncate ${CARD_BODY}`}>
						<span className={tone === "mono" ? "" : ACCENTS.community.text}>
							{pick.kind}
						</span>{" "}
						· {pick.by}
					</span>
				</span>
				<Icon
					name="arrow-up-right"
					aria-hidden="true"
					className="shrink-0 text-xs text-zinc-400 transition-colors group-hover:text-zinc-900 dark:text-zinc-600 dark:group-hover:text-white"
				/>
			</a>
		</li>
	);
}

const MONTH = /^([A-Za-z]{3})\s+(.+)$/;

function EventRow({ event, now }: { event: Event; now: number }) {
	const tone = useTone();
	const accent = ACCENTS.event;
	const external = isExternal(event.href);
	const [, month, days] = event.date.match(MONTH) ?? [, "", event.date];
	return (
		<li className="flex">
			<a
				href={eventHref(event)}
				{...externalProps(event.href)}
				className={`flex min-w-0 flex-1 items-center gap-4 px-6 py-4 ${HOVER} ${FOCUS}`}
			>
				<img
					src={external ? event.image : getAssetPath(event.image)}
					alt=""
					loading="lazy"
					className={`size-10 shrink-0 border border-zinc-200 dark:border-zinc-800 ${
						event.logo ? "bg-white object-contain p-2" : "object-cover"
					}`}
				/>
				<span className="min-w-0 flex-1">
					<span className={`block truncate ${SMALL_HEADING}`}>
						{event.title}
					</span>
					<span className={`block truncate ${CARD_BODY}`}>
						{event.place}
						{event.status && (
							<span className={tone === "mono" ? "" : accent.text}>
								{` · ${event.status}`}
							</span>
						)}
					</span>
				</span>
				{tone === "bold" ? (
					// A small calendar tile in the event hue
					<span
						className={`flex w-16 shrink-0 flex-col items-center py-1.5 font-mono tabular-nums ${accent.tile}`}
					>
						<span className="text-[0.625rem] font-medium tracking-wider uppercase">
							{month}
						</span>
						<span className="text-sm font-semibold">{days}</span>
					</span>
				) : (
					<span className={`shrink-0 text-right tabular-nums ${MICRO}`}>
						<span className={`block ${tone === "mono" ? INK : accent.text}`}>
							{event.date}
						</span>
						<span className="mt-1 block">
							{relative(Date.parse(event.starts), now)}
						</span>
					</span>
				)}
			</a>
		</li>
	);
}

function EcosystemColumn({ now }: { now: number }) {
	const events = EVENTS.filter(
		(e) =>
			Date.parse(e.ends) > now &&
			Date.parse(e.starts) - now <= EVENT_LEAD_DAYS * DAY,
	)
		.sort((a, b) => Date.parse(a.starts) - Date.parse(b.starts))
		.slice(0, 2);
	// Fewer events leave room for more picks, so the columns stay even
	const picks = communityPicks(now).slice(
		0,
		6 - Math.max(events.length, 1) - 1,
	);
	const issue = BLOG_POSTS.filter(
		(p) => p.tags.includes("This Week In Effect") && Date.parse(p.date) <= now,
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
	const n = issue?.title.match(/#(\d+)/)?.[1];

	return (
		<div className={`flex min-w-0 flex-col ${PANEL_BG}`}>
			<Header
				label="Around Effect"
				accent={ACCENTS.community}
				link={
					issue && {
						href: getPostUrl(issue),
						text: (
							<>
								<span className="max-sm:hidden">This Week in Effect</span>
								<span className="sm:hidden">TWiE</span>
								{n && <span className="tabular-nums">#{n}</span>}
							</>
						),
					}
				}
			/>
			<ul className={`flex flex-1 flex-col ${DIVIDE}`}>
				{picks.map(({ pick }) => (
					<PickRow key={pick.url} pick={pick} />
				))}
			</ul>
			{events.length > 0 && (
				<>
					<div className={`border-t ${LINE}`}>
						<Header
							label="Upcoming"
							accent={ACCENTS.event}
							link={{
								href: LUMA_URL,
								text: (
									<>
										<span className="max-sm:hidden">All on</span> Luma
									</>
								),
							}}
						/>
					</div>
					<ul className={DIVIDE}>
						{events.map((e) => (
							<EventRow key={e.title} event={e} now={now} />
						))}
					</ul>
				</>
			)}
		</div>
	);
}

/* ─── Section ───────────────────────────────────────────────────────────── */

/**
 * What's new: split by where it happened. The library on the left, the
 * ecosystem on the right.
 */
export function WhatsNewSection({ tone = "mono" }: { tone?: Tone }) {
	const now = Date.now();
	// Sits straight under the hero (no divider), whose own bottom padding
	// already opens the gap: together they match the page rhythm
	return (
		<ToneContext.Provider value={tone}>
			<section className="relative w-full pt-12 pb-24 md:pt-16">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					{/* Small label (styleguide eyebrow) so the panel leads; still the h2 */}
					<h2 className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
						// What's new
					</h2>
					<div
						className={`grid grid-cols-1 gap-px border border-zinc-300 lg:grid-cols-2 dark:border-[#303034] ${LINE_FILL}`}
					>
						<CoreColumn now={now} />
						<EcosystemColumn now={now} />
					</div>
				</div>
			</section>
		</ToneContext.Provider>
	);
}
