import { createContext, useContext } from "react";
import { Icon } from "@/components/ui/Icon";
import {
	BLOG_POSTS,
	type BlogPost,
	type CommunityPick,
	getPostUrl,
} from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { CarouselLayout } from "./DispatchCarousel";
import { EventLogSyncDemo } from "./EventLogSyncDemo";
import {
	communityPicks,
	DAY,
	type Event,
	EVENTS,
	eventHref,
	LUMA_URL,
	STATS,
} from "./dispatchData";
import { MODULES, MOTW_URL, moduleTitle } from "./moduleOfTheWeek";

/* ─── The split ───────────────────────────────────────────────────────────
 * Two columns, two jobs. "In Effect" is the library itself: the latest
 * release and what it added, then this week's module. "Around Effect" is the
 * ecosystem: community work picked from This Week in Effect, then the next
 * events. Neither column repeats the other.
 */
const EVENT_LEAD_DAYS = 60;

/* ─── Color ───────────────────────────────────────────────────────────────
 * Each kind of news keeps the hue the blog already gives its tag (TAG_COLORS):
 * Module of the Week teal. The community takes blue (the blog's TypeScript
 * hue). Releases are ink: no green, no purple here.
 * Events take amber. How much color shows is the tone:
 *   mono  – none (the quiet baseline)
 *   keyed – colored kind labels, markers, and syntax
 *   glow  – keyed, plus a soft wash of each block's hue
 *   bold  – tinted badges for kinds, chips and dates; no surface fills
 */
export type Tone = "mono" | "keyed" | "glow" | "bold";
const ToneContext = createContext<Tone>("mono");
const useTone = () => useContext(ToneContext);

type Accent = {
	/** Label text, readable on both themes. */
	text: string;
	/** r,g,b for washes. */
	rgb: string;
	/** Stripe-style badge: soft fill, colored text, no outline. */
	tile: string;
};
const ACCENTS = {
	release: {
		text: "text-zinc-900 dark:text-white",
		rgb: "255,255,255",
		tile: "bg-zinc-900/[0.06] text-zinc-900 dark:bg-white/10 dark:text-white",
	},
	module: {
		text: "text-teal-700 dark:text-teal-300",
		rgb: "45,212,191",
		tile: "bg-teal-400/15 text-teal-700 dark:text-teal-200",
	},
	community: {
		text: "text-blue-700 dark:text-blue-300",
		rgb: "96,165,250",
		tile: "bg-blue-400/15 text-blue-700 dark:text-blue-200",
	},
	event: {
		text: "text-amber-700 dark:text-amber-300",
		rgb: "251,191,36",
		tile: "bg-amber-400/15 text-amber-700 dark:text-amber-200",
	},
} satisfies Record<string, Accent>;

/** A soft corner wash in the block's hue. Image only, so hover still tints. */
function wash(tone: Tone, accent: Accent, strength: "lead" | "block") {
	if (tone === "glow")
		return {
			backgroundImage: `radial-gradient(60% 120% at 100% 0%, rgba(${accent.rgb},${strength === "lead" ? 0.14 : 0.07}), transparent 70%)`,
		};
	// Bold has no fill: color lives in the badges, not the surfaces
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

/** A column's (or a block's) label row: name left, one link right. */
function Header({
	label,
	link,
}: {
	label: string;
	link?: { href: string; text: React.ReactNode };
}) {
	return (
		<div
			className={`flex items-center justify-between gap-3 border-b px-6 py-3 ${LINE} ${MICRO}`}
		>
			<span className="min-w-0 truncate">{label}</span>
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

/** The kind of news: a badge in its hue (bold), colored text, or plain. */
function Meta({ kind, accent }: { kind: string; accent: Accent }) {
	const tone = useTone();
	return (
		<span className={`flex items-center tabular-nums ${MICRO}`}>
			{tone === "bold" ? (
				<span className={`min-w-0 truncate px-1.5 py-0.5 ${accent.tile}`}>
					{kind}
				</span>
			) : (
				<span
					className={`min-w-0 truncate ${tone === "mono" ? "" : accent.text}`}
				>
					{kind}
				</span>
			)}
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
						<span key={i} className="text-amber-700 dark:text-amber-200">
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
		<div
			className={`relative min-h-36 flex-1 overflow-hidden border ${surface}`}
		>
			<div
				className={`flex items-center gap-2 border-b px-3 py-1 font-mono text-[0.6875rem] text-zinc-500 ${bold ? "border-zinc-800" : "border-zinc-200 dark:border-zinc-800"}`}
			>
				{file}
			</div>
			<pre
				className={`p-3 font-mono text-[0.6875rem] leading-[1.6] whitespace-pre ${bold ? "text-zinc-300 [&_.text-amber-700]:text-amber-200 [&_.text-teal-700]:text-teal-300 [&_.text-blue-700]:text-blue-300" : "text-zinc-600 dark:text-zinc-400"}`}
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

/** A launch's mark, white on dark (inverted on light). */
function LaunchLogo({ src }: { src: string }) {
	return (
		<img
			src={getAssetPath(src)}
			alt=""
			className="h-8 w-auto shrink-0 invert dark:invert-0"
		/>
	);
}

function ReleaseBlock({ release }: { release: BlogPost }) {
	const tone = useTone();
	const accent = ACCENTS.release;
	const version = release.title.replace(/^Effect\s+/, "");
	// A version number is a release; a new module (Effect UI) is a launch
	const kind = /\d/.test(version) ? `Release · ${version}` : "New module";
	return (
		<a
			href={getPostUrl(release)}
			{...externalProps(getPostUrl(release))}
			className={`block p-6 ${LEAD_BG} ${HOVER} ${FOCUS}`}
			style={wash(tone, accent, "lead")}
		>
			{/* Text on the left; the launch's own mark in the top-right corner,
			    its top on the badge's top so the eyebrow reads as one edge */}
			<span className="flex items-start justify-between gap-6">
				<span className="min-w-0">
					<Meta kind={kind} accent={accent} />
					<span className={`mt-3 block ${CARD_TITLE}`}>
						{release.headline ?? `${release.title} is out`}
					</span>
					{/* A launch gets its one-line pitch under the title. Full
					    width; "pretty" only keeps a lone last word from wrapping */}
					{kind === "New module" && (
						<span
							className={`block text-pretty whitespace-pre-line ${CARD_BODY}`}
						>
							{release.excerpt}
						</span>
					)}
				</span>
				{release.logo && <LaunchLogo src={release.logo} />}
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

function ModuleBlock({ module }: { module: BlogPost }) {
	const tone = useTone();
	const accent = ACCENTS.module;
	const file = module.packageName
		? `${module.packageName.split("/").pop()}.ts`
		: "example.ts";
	const Demo = MODULE_DEMOS[module.slug];
	return (
		// Not one big link: the illustration has its own buttons, so only the
		// title links to the series
		<div
			className="flex flex-1 flex-col p-6"
			style={wash(tone, accent, "block")}
		>
			{/* Eyebrow: the series, then the package it covers */}
			<span className="flex items-center gap-3">
				<Meta kind="Module of the Week" accent={accent} />
				{module.packageName && (
					<span className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
						{module.packageName}
					</span>
				)}
			</span>
			<a
				href={getAssetPath(MOTW_URL)}
				className={`mt-3 inline-flex items-center gap-1.5 self-start transition-colors hover:text-zinc-600 dark:hover:text-zinc-300 ${SMALL_HEADING} ${FOCUS}`}
			>
				{module.headline ?? moduleTitle(module)}
				<Icon name="arrow-right" aria-hidden="true" className="text-xs" />
			</a>
			{/* The post's own description, then who wrote it */}
			<p className={CARD_BODY}>{module.excerpt}</p>
			{module.authors[0] && (
				<span className={`mt-2 block ${CARD_BODY}`}>
					by{" "}
					<span className="text-zinc-900 dark:text-white">
						{module.authors[0].name}
					</span>
				</span>
			)}
			{Demo ? (
				<div className="mt-5 flex flex-1 flex-col">
					<Demo />
				</div>
			) : (
				module.snippet && (
					<span className="mt-4 flex flex-1 flex-col">
						<CodeWindow code={module.snippet} file={file} />
					</span>
				)
			)}
		</div>
	);
}

/** The post's own interactive illustration, when we've rebuilt it. */
const MODULE_DEMOS: Record<string, () => React.ReactNode> = {
	"module-of-the-week/event-log": EventLogSyncDemo,
};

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
				{release && <ReleaseBlock release={release} />}
				{module && <ModuleBlock module={module} />}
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

/** The event's banner: a square poster, shown whole. */
function EventBanner({
	event,
	className = "w-full border border-zinc-200 dark:border-zinc-800",
}: {
	event: Event;
	className?: string;
}) {
	const src = isExternal(event.image) ? event.image : getAssetPath(event.image);
	return (
		<span
			className={`block aspect-square shrink-0 overflow-hidden ${className}`}
		>
			<img src={src} alt="" loading="lazy" className="size-full object-cover" />
		</span>
	);
}

/** One upcoming event, shown with its own banner (the Luma cover, or the
 *  event's official banner when it isn't on Luma). The banner carries the
 *  name and date; the caption repeats them for scanning and screen readers. */
function EventCard({ event }: { event: Event }) {
	return (
		// Inset in its cell, so the banners sit apart with room around them
		<li className={`flex min-w-0 p-4 ${PANEL_BG}`}>
			<a
				href={eventHref(event)}
				{...externalProps(event.href)}
				className={`group relative block min-w-0 flex-1 self-start overflow-hidden border border-zinc-200 dark:border-zinc-800 ${FOCUS}`}
			>
				<EventBanner
					event={event}
					className="w-full transition-[filter] group-hover:brightness-110"
				/>
				{/* Details set into the foot of the banner, on the same scrim as the
				    Effect Days speaker cards: dark in both themes, light ink */}
				<span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/60 to-transparent p-3 pt-12 lg:p-4 lg:pt-16">
					<span className="block truncate text-base leading-[1.1] font-semibold text-white lg:text-lg lg:leading-[1.1]">
						{event.title}
					</span>
					<span className="mt-1 block truncate text-xs leading-normal text-zinc-300 lg:text-sm">
						{event.date} · {event.place.split(",")[0]}
						{event.status && (
							<span className="text-amber-300">{` · ${event.status}`}</span>
						)}
					</span>
				</span>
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
					<ul className={`grid grid-cols-1 gap-px sm:grid-cols-2 ${LINE_FILL}`}>
						{events.map((e) => (
							<EventCard key={e.title} event={e} />
						))}
					</ul>
				</>
			)}
		</div>
	);
}

/* ─── Focused layout ──────────────────────────────────────────────────────
 * One thing to look at first: the biggest news, with what people already
 * built on it as proof. Under it, one quiet row of three small items.
 */

function Badge({ accent, children }: { accent: Accent; children: string }) {
	return (
		<span className={`min-w-0 truncate px-1.5 py-0.5 ${accent.tile}`}>
			{children}
		</span>
	);
}

function FocusLead({ post }: { post: BlogPost }) {
	const href = getPostUrl(post);
	const version = post.title.replace(/^Effect\s+/, "");
	const kind = /\d/.test(version) ? `Release · ${version}` : "New module";
	return (
		<div className={`lg:col-span-3 ${LEAD_BG}`}>
			<a
				href={href}
				{...externalProps(href)}
				className={`block px-6 pt-6 pb-5 ${HOVER} ${FOCUS}`}
			>
				<span className="block min-w-0">
					<span className={`flex items-center gap-3 tabular-nums ${MICRO}`}>
						{post.logo && <LaunchLogo src={post.logo} />}
						<Badge accent={ACCENTS.release}>{kind}</Badge>
					</span>
					<span className={`mt-4 block ${CARD_TITLE}`}>
						{post.headline ?? post.title}
					</span>
					<span className={`block max-w-2xl ${CARD_BODY}`}>{post.excerpt}</span>
				</span>
			</a>
			{/* Proof: what the community built on it in its first week */}
			{post.builds && (
				<div
					className={`flex flex-wrap items-center gap-x-6 gap-y-2 border-t px-6 py-3 ${LINE}`}
				>
					<span className={MICRO}>Already built on it</span>
					{post.builds.map((b) => (
						<a
							key={b.url}
							href={b.url}
							target="_blank"
							rel="noopener noreferrer"
							className="group inline-flex items-center gap-1 text-sm text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
						>
							{b.title}
							<span className="text-zinc-500">· {b.by}</span>
							<Icon
								name="arrow-up-right"
								aria-hidden="true"
								className="text-xs text-zinc-400 group-hover:text-zinc-900 dark:text-zinc-600 dark:group-hover:text-white"
							/>
						</a>
					))}
				</div>
			)}
		</div>
	);
}

/** One small item in the bottom row: badge, title, one line. */
function FocusCell({
	badge,
	accent,
	title,
	line,
	href,
	mono,
	image,
}: {
	badge: string;
	accent: Accent;
	title: string;
	line: string;
	href: string;
	mono?: boolean;
	/** A banner beside the text (events). */
	image?: React.ReactNode;
}) {
	return (
		<a
			href={href}
			{...externalProps(href)}
			className={`flex min-w-0 items-start gap-4 p-6 ${PANEL_BG} ${HOVER} ${FOCUS}`}
		>
			<span className="min-w-0 flex-1">
				<span
					className={`flex items-center justify-between gap-3 tabular-nums ${MICRO}`}
				>
					<Badge accent={accent}>{badge}</Badge>
				</span>
				<span className={`mt-4 block truncate ${SMALL_HEADING}`}>{title}</span>
				<span
					className={`block truncate ${CARD_BODY} ${mono ? "font-mono" : ""}`}
				>
					{line}
				</span>
			</span>
			{image}
		</a>
	);
}

function FocusLayout({ now }: { now: number }) {
	const published = (p: BlogPost) => Date.parse(p.date) <= now;
	const lead = BLOG_POSTS.filter(
		(p) => p.tags.includes("Release") && published(p),
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
	const module = MODULES.find(published);
	const patch = STATS.find((s) => s.label === "Latest patch");
	const event = EVENTS.filter((e) => Date.parse(e.ends) > now).sort(
		(a, b) => Date.parse(a.starts) - Date.parse(b.starts),
	)[0];

	return (
		<div
			className={`grid grid-cols-1 gap-px border border-zinc-300 sm:grid-cols-3 dark:border-[#303034] ${LINE_FILL}`}
		>
			{lead && (
				<div className="grid sm:col-span-3">
					<FocusLead post={lead} />
				</div>
			)}
			{patch && (
				<FocusCell
					badge="Latest patch"
					accent={ACCENTS.community}
					title={`Effect ${patch.value}`}
					line={patch.note ?? ""}
					href={patch.href}
				/>
			)}
			{module && (
				<FocusCell
					badge="Module of the Week"
					accent={ACCENTS.module}
					title={module.headline ?? moduleTitle(module)}
					line={module.packageName ?? ""}
					href={getAssetPath(MOTW_URL)}
					mono
				/>
			)}
			{event && (
				<FocusCell
					badge="Next event"
					accent={ACCENTS.event}
					title={event.title}
					line={[event.date, event.place.split(",")[0], event.status]
						.filter(Boolean)
						.join(" · ")}
					href={eventHref(event)}
					image={
						<EventBanner
							event={event}
							className="w-20 border border-zinc-200 dark:border-zinc-800"
						/>
					}
				/>
			)}
		</div>
	);
}

/* ─── Roomy layout ────────────────────────────────────────────────────────
 * Feedback on the split: "not prominent enough, too much cramped into small
 * boxes". So: a real section title, the launch on its own full-width row at
 * a larger size, then two roomy cells, then the community as a strip.
 */

function RoomyFeature({ post }: { post: BlogPost }) {
	const href = getPostUrl(post);
	return (
		<div className="grid gap-px lg:col-span-2 lg:grid-cols-[1fr_20rem]">
			<a
				href={href}
				{...externalProps(href)}
				className={`block p-8 md:p-10 ${LEAD_BG} ${HOVER} ${FOCUS}`}
			>
				<Meta kind="New module" accent={ACCENTS.release} />
				<span className="mt-5 block text-2xl leading-tight font-semibold text-zinc-900 md:text-3xl dark:text-white">
					{post.headline ?? post.title}
				</span>
				<span className="mt-3 block text-base leading-relaxed whitespace-pre-line text-zinc-600 dark:text-zinc-400">
					{post.excerpt}
				</span>
				<span
					className={`mt-8 inline-flex items-center gap-1 ${MICRO} text-zinc-900 dark:text-white`}
				>
					Read the announcement
					<Icon name="arrow-up-right" aria-hidden="true" className="text-xs" />
				</span>
			</a>
			{/* The mark, given room: the launch's visual */}
			<div
				className={`flex items-center justify-center p-10 max-lg:hidden ${LEAD_BG}`}
			>
				{post.logo && (
					<img
						src={getAssetPath(post.logo)}
						alt=""
						className="h-20 w-auto invert dark:invert-0"
					/>
				)}
			</div>
			{post.builds && (
				<div
					className={`flex flex-wrap items-center gap-x-6 gap-y-2 px-8 py-4 md:px-10 lg:col-span-2 ${LEAD_BG}`}
				>
					<span className={MICRO}>Already built on it</span>
					{post.builds.map((b) => (
						<a
							key={b.url}
							href={b.url}
							target="_blank"
							rel="noopener noreferrer"
							className="group inline-flex items-center gap-1 text-sm text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
						>
							{b.title}
							<span className="text-zinc-500">· {b.by}</span>
							<Icon
								name="arrow-up-right"
								aria-hidden="true"
								className="text-xs text-zinc-400 group-hover:text-zinc-900 dark:text-zinc-600 dark:group-hover:text-white"
							/>
						</a>
					))}
				</div>
			)}
		</div>
	);
}

function RoomyLayout({ now }: { now: number }) {
	const published = (p: BlogPost) => Date.parse(p.date) <= now;
	const lead = BLOG_POSTS.filter(
		(p) => p.tags.includes("Release") && published(p),
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
	const module = MODULES.find(published);
	const events = EVENTS.filter(
		(e) =>
			Date.parse(e.ends) > now &&
			Date.parse(e.starts) - now <= EVENT_LEAD_DAYS * DAY,
	)
		.sort((a, b) => Date.parse(a.starts) - Date.parse(b.starts))
		.slice(0, 2);
	const picks = communityPicks(now).slice(0, 3);
	const issue = BLOG_POSTS.filter(
		(p) => p.tags.includes("This Week In Effect") && published(p),
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];

	return (
		<div
			className={`grid grid-cols-1 gap-px border border-zinc-300 lg:grid-cols-2 dark:border-[#303034] ${LINE_FILL}`}
		>
			{lead && <RoomyFeature post={lead} />}
			{module && (
				<div className={`flex min-w-0 flex-col ${PANEL_BG}`}>
					<ModuleBlock module={module} />
				</div>
			)}
			{events.length > 0 && (
				<div className={`flex min-w-0 flex-col ${PANEL_BG}`}>
					<Header
						label="Upcoming events"
						link={{
							href: LUMA_URL,
							text: (
								<>
									<span className="max-sm:hidden">All on</span> Luma
								</>
							),
						}}
					/>
					<ul
						className={`grid flex-1 grid-cols-1 gap-px sm:grid-cols-2 ${LINE_FILL}`}
					>
						{events.map((e) => (
							<EventCard key={e.title} event={e} />
						))}
					</ul>
				</div>
			)}
			{picks.length > 0 && (
				<div className={`min-w-0 lg:col-span-2 ${PANEL_BG}`}>
					<Header
						label="From the community"
						link={
							issue && {
								href: getPostUrl(issue),
								text: (
									<>
										<span className="max-sm:hidden">This Week in Effect</span>
										<span className="sm:hidden">TWiE</span>
										<span className="tabular-nums">
											#{issue.title.match(/#(\d+)/)?.[1]}
										</span>
									</>
								),
							}
						}
					/>
					<ul
						className={`grid grid-cols-1 gap-px sm:grid-cols-3 ${LINE_FILL} [&>li]:bg-zinc-50 dark:[&>li]:bg-[#111113]`}
					>
						{picks.map(({ pick }) => (
							<PickRow key={pick.url} pick={pick} />
						))}
					</ul>
				</div>
			)}
		</div>
	);
}

/* ─── Section ───────────────────────────────────────────────────────────── */

/**
 * What's new: split by where it happened. The library on the left, the
 * ecosystem on the right.
 */
export type Layout = "split" | "focus" | "roomy" | "carousel";

export function WhatsNewSection({
	tone = "mono",
	layout = "split",
}: {
	tone?: Tone;
	layout?: Layout;
}) {
	const now = Date.now();
	const issue = BLOG_POSTS.filter(
		(p) => p.tags.includes("This Week In Effect") && Date.parse(p.date) <= now,
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
	// Sits under the hero's divider. The hero's own bottom padding opens the
	// space above the line; this smaller top padding keeps the label with
	// its section below it
	return (
		<ToneContext.Provider value={tone}>
			<section className="relative w-full pt-12 pb-24 md:pt-16">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					{/* Roomy: the page's section header (eyebrow + title), like the
					    sections below */}
					{(layout === "roomy" || layout === "carousel") && (
						<div className="mb-12">
							<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
								// What's new
							</p>
							<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 md:text-3xl dark:text-white">
								Latest from Effect
							</h2>
						</div>
					)}
					{/* Eyebrow (styleguide); the focused layout credits its source beside it */}
					<div
						className={`mb-3 flex items-baseline justify-between gap-3 ${layout === "roomy" || layout === "carousel" ? "hidden" : ""}`}
					>
						<h2 className="font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
							// What's new
						</h2>
						{layout === "focus" && issue && (
							<a
								href={getPostUrl(issue)}
								target="_blank"
								rel="noopener noreferrer"
								className={`${MICRO} ${LINK_MICRO} max-sm:hidden`}
							>
								From {issue.title}
								<Icon
									name="arrow-up-right"
									aria-hidden="true"
									className="text-xs"
								/>
							</a>
						)}
					</div>
					{layout === "carousel" ? (
						<CarouselLayout now={now} />
					) : layout === "roomy" ? (
						<RoomyLayout now={now} />
					) : layout === "focus" ? (
						<FocusLayout now={now} />
					) : (
						<div
							className={`grid grid-cols-1 gap-px overflow-hidden border border-zinc-300 lg:grid-cols-2 dark:border-[#303034] ${LINE_FILL}`}
						>
							<CoreColumn now={now} />
							<EcosystemColumn now={now} />
						</div>
					)}
				</div>
			</section>
		</ToneContext.Provider>
	);
}
