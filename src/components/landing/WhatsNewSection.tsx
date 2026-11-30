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

/* Type: copied verbatim from the styleguide (TypographyStyleguidePage). */
const MICRO =
	"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400";
const CARD_TITLE = "text-lg font-semibold text-zinc-900 dark:text-white";
const SMALL_HEADING = "text-base font-semibold text-zinc-900 dark:text-white";
const CARD_BODY =
	"mt-1 text-sm leading-normal text-zinc-600 dark:text-zinc-400";
/** Fresh dates inside a MICRO row get ink, not color. */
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

/** Kind on the left, freshness on the right; fresh dates go full ink. */
function Meta({
	kind,
	date,
	now,
}: {
	kind: string;
	date: number;
	now: number;
}) {
	const fresh = now - date <= NEW_DAYS * DAY;
	return (
		<span
			className={`flex items-center justify-between gap-3 tabular-nums ${MICRO}`}
		>
			<span className="min-w-0 truncate">{kind}</span>
			<span className={`shrink-0 ${fresh ? INK : ""}`}>
				{relative(date, now)}
			</span>
		</span>
	);
}

/**
 * Real code from the post, cropped like a window onto the editor. Monochrome:
 * comments and strings shift weight, nothing shifts hue.
 */
function CodeWindow({ code, file }: { code: string; file: string }) {
	const tokens = code.split(/(\/\/.*$|"[^"]*"|`[^`]*`)/gm);
	return (
		<div className="relative h-36 overflow-hidden border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/60">
			<div className="border-b border-zinc-200 px-3 py-1 font-mono text-[0.6875rem] text-zinc-500 dark:border-zinc-800">
				{file}
			</div>
			<pre className="p-3 font-mono text-[0.6875rem] leading-[1.6] whitespace-pre text-zinc-600 dark:text-zinc-400">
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
			</pre>
			{/* Fades the right and bottom edges, so the crop reads as "more" */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-zinc-50 dark:from-zinc-900"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-zinc-50 dark:from-zinc-900"
			/>
		</div>
	);
}

/* ─── In Effect ─────────────────────────────────────────────────────────── */

function ReleaseBlock({ release, now }: { release: BlogPost; now: number }) {
	const version = release.title.replace(/^Effect\s+/, "");
	// A version number is a release; a new library (Effect UI) is a launch
	const kind = /\d/.test(version) ? `Release · ${version}` : "New library";
	return (
		<a
			href={getPostUrl(release)}
			{...externalProps(getPostUrl(release))}
			className={`block p-6 ${LEAD_BG} ${HOVER} ${FOCUS}`}
		>
			<Meta kind={kind} date={Date.parse(release.date)} now={now} />
			<span className={`mt-3 block ${CARD_TITLE}`}>
				{release.headline ?? `${release.title} is out`}
			</span>
			{/* What the release added, by name: the modules you'd import */}
			{release.highlights && (
				<span className="mt-4 grid gap-x-6 sm:grid-cols-2 gap-y-1.5">
					{release.highlights.map((h) => (
						<span
							key={h}
							className="flex items-center gap-2 truncate font-mono text-xs text-zinc-700 dark:text-zinc-300"
						>
							<span
								aria-hidden="true"
								className="text-zinc-400 dark:text-zinc-600"
							>
								+
							</span>
							{h}
						</span>
					))}
				</span>
			)}
		</a>
	);
}

function ModuleBlock({ module, now }: { module: BlogPost; now: number }) {
	const n = String(entryOf(module)).padStart(2, "0");
	const file = module.packageName
		? `${module.packageName.split("/").pop()}.ts`
		: "example.ts";
	return (
		<a
			href={getAssetPath(MOTW_URL)}
			className={`flex flex-1 flex-col p-6 ${HOVER} ${FOCUS}`}
		>
			<Meta
				kind={`Module of the Week · ${n}`}
				date={Date.parse(module.date)}
				now={now}
			/>
			<span className={`mt-3 block ${SMALL_HEADING}`}>
				{module.headline ?? moduleTitle(module)}
			</span>
			{module.packageName && (
				<span className={`block truncate font-mono ${CARD_BODY}`}>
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
	return (
		<li className="flex">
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
						{pick.kind} · {pick.by}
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

function EventRow({ event, now }: { event: Event; now: number }) {
	const external = isExternal(event.href);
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
						{event.status && ` · ${event.status}`}
					</span>
				</span>
				<span className={`shrink-0 text-right tabular-nums ${MICRO}`}>
					<span className={`block ${INK}`}>{event.date}</span>
					<span className="mt-1 block">
						{relative(Date.parse(event.starts), now)}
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
 * What's new: split by where it happened. The library
 * on the left, the ecosystem on the right.
 */
export function WhatsNewSection() {
	const now = Date.now();
	// Sits straight under the hero (no divider), whose own bottom padding
	// already opens the gap: together they match the page rhythm
	return (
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
	);
}
