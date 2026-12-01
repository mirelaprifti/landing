import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { BLOG_POSTS, type BlogPost, getPostUrl } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import {
	communityPicks,
	DAY,
	type Event,
	EVENTS,
	eventHref,
} from "./dispatchData";
import { MODULES, moduleTitle } from "./moduleOfTheWeek";

/* ─── Carousel layout ─────────────────────────────────────────────────────
 * Feedback: "a carousel with more screen real estate to properly show each
 * thing", "I'd not know to click on Chad", and the MotW demo "means nothing
 * without the context of the blog post". So: one story at a time, each with
 * a picture that explains itself and a clear call to action. Community picks
 * sit below, each with the line that says why it matters.
 */

const EVENT_LEAD_DAYS = 60;

/* Type: copied verbatim from the styleguide (TypographyStyleguidePage). */
const MICRO =
	"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400";
const SMALL_HEADING = "text-base font-semibold text-zinc-900 dark:text-white";
const CARD_BODY =
	"mt-1 text-sm leading-normal text-zinc-600 dark:text-zinc-400";

const PANEL_BG = "bg-zinc-50 dark:bg-[#111113]";
const LEAD_BG = "bg-white dark:bg-[#18181b]";
const LINE = "border-zinc-200/70 dark:border-[#1f1f23]";
const LINE_FILL = "bg-zinc-200/70 dark:bg-[#1f1f23]";
const HOVER = "transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900";
const FOCUS =
	"focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-400";

/** Square badges, as in the rest of the section. */
const BADGE = {
	launch: "bg-zinc-900/[0.06] text-zinc-900 dark:bg-white/10 dark:text-white",
	module: "bg-teal-400/15 text-teal-700 dark:text-teal-200",
	event: "bg-amber-400/15 text-amber-700 dark:text-amber-200",
};

/** "Native mobile views" → "native mobile views" mid-sentence; a name with
 *  capitals inside its first word ("SwiftUI controls") stays as written. */
const midSentence = (title: string) => {
	const [first] = title.split(" ");
	return /[A-Z]/.test(first.slice(1))
		? title
		: title.charAt(0).toLowerCase() + title.slice(1);
};

const isExternal = (href: string) => href.startsWith("http");
const externalProps = (href: string) =>
	isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

type Cta = { label: string; href: string };
type Slide = {
	key: string;
	/** Short name for the tab row. */
	tab: string;
	badge: string;
	badgeStyle: string;
	/** Beside the badge: a package, a date. */
	aside?: string;
	title: string;
	body: string;
	/** A small line under the body: author, place. */
	meta?: React.ReactNode;
	ctas: Cta[];
	visual: React.ReactNode;
};

/* ─── Visuals ───────────────────────────────────────────────────────────── */

/** The launch's mark, large, on the panel. */
function LogoVisual({ src }: { src: string }) {
	return (
		<div className="flex size-full items-center justify-center p-10">
			<img
				src={getAssetPath(src)}
				alt=""
				className="h-24 w-auto invert dark:invert-0"
			/>
		</div>
	);
}

/** The post's video thumbnail, with a play mark; links to YouTube. */
function VideoVisual({ id, title }: { id: string; title: string }) {
	return (
		<a
			href={`https://www.youtube.com/watch?v=${id}`}
			target="_blank"
			rel="noopener noreferrer"
			className={`group relative flex size-full items-center justify-center p-8 ${FOCUS}`}
		>
			<span className="relative block aspect-video w-full overflow-hidden border border-zinc-200 dark:border-zinc-800">
				{/* sddefault is 4:3 with bars; cover crops them off */}
				<img
					src={`https://i.ytimg.com/vi/${id}/sddefault.jpg`}
					alt=""
					loading="lazy"
					className="size-full object-cover transition-[filter] group-hover:brightness-110"
				/>
				<span className="absolute inset-0 flex items-center justify-center">
					<span className="flex size-14 items-center justify-center bg-black/70 text-white transition-colors group-hover:bg-black/85">
						<Icon name="play" aria-hidden="true" className="text-2xl" />
					</span>
				</span>
			</span>
			<span className="sr-only">Watch: {title}</span>
		</a>
	);
}

/** An event's poster, shown whole. */
function PosterVisual({ event }: { event: Event }) {
	const src = isExternal(event.image) ? event.image : getAssetPath(event.image);
	return (
		<div className="flex size-full items-center justify-center p-8">
			<img
				src={src}
				alt=""
				loading="lazy"
				className="aspect-square h-full max-h-80 w-auto border border-zinc-200 object-cover dark:border-zinc-800"
			/>
		</div>
	);
}

/* ─── Slides ────────────────────────────────────────────────────────────── */

function buildSlides(now: number): Slide[] {
	const published = (p: BlogPost) => Date.parse(p.date) <= now;
	const slides: Slide[] = [];

	const launch = BLOG_POSTS.filter(
		(p) => p.tags.includes("Release") && published(p),
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];
	if (launch)
		slides.push({
			key: "launch",
			tab: launch.title,
			badge: /\d/.test(launch.title) ? "Release" : "New module",
			badgeStyle: BADGE.launch,
			title: launch.headline ?? launch.title,
			// The line break only matters at the narrow width of the old card
			body: launch.excerpt.replace(/\n/g, " "),
			meta: launch.builds && (
				<>
					Already built on it:{" "}
					{launch.builds.slice(0, 3).map((b, i) => (
						<span key={b.url}>
							{i > 0 && ", "}
							<a
								href={b.url}
								target="_blank"
								rel="noopener noreferrer"
								className="text-zinc-900 underline decoration-zinc-400 underline-offset-2 hover:decoration-zinc-900 dark:text-white dark:decoration-zinc-600 dark:hover:decoration-white"
							>
								{midSentence(b.title)}
							</a>
						</span>
					))}
				</>
			),
			ctas: [{ label: "Read the announcement", href: getPostUrl(launch) }],
			visual: launch.logo ? <LogoVisual src={launch.logo} /> : null,
		});

	const module = MODULES.find(published);
	if (module)
		slides.push({
			key: "module",
			tab: "Module of the Week",
			badge: "Module of the Week",
			badgeStyle: BADGE.module,
			aside: module.packageName,
			title: module.headline ?? moduleTitle(module),
			body: module.excerpt,
			meta: module.authors[0] && (
				<>
					by{" "}
					<span className="text-zinc-900 dark:text-white">
						{module.authors[0].name}
					</span>
				</>
			),
			ctas: [
				{ label: "Read the post", href: getPostUrl(module) },
				...(module.video
					? [
							{
								label: "Watch the video",
								href: `https://www.youtube.com/watch?v=${module.video.youtubeId}`,
							},
						]
					: []),
			],
			visual: module.video ? (
				<VideoVisual
					id={module.video.youtubeId}
					title={module.headline ?? module.title}
				/>
			) : null,
		});

	EVENTS.filter(
		(e) =>
			Date.parse(e.ends) > now &&
			Date.parse(e.starts) - now <= EVENT_LEAD_DAYS * DAY,
	)
		.sort((a, b) => Date.parse(a.starts) - Date.parse(b.starts))
		.slice(0, 2)
		.forEach((e) => {
			const luma = e.href.includes("luma.com");
			slides.push({
				key: e.title,
				tab: e.title.replace(/\s+\d{4}$/, ""),
				badge: luma ? "Meetup" : "Conference",
				badgeStyle: BADGE.event,
				aside: e.date,
				title: e.title,
				body: e.blurb ?? e.place,
				meta: (
					<>
						{e.place}
						{e.status && (
							<span className="text-amber-700 dark:text-amber-300">
								{` · ${e.status}`}
							</span>
						)}
					</>
				),
				ctas: [
					{
						label: luma ? "RSVP on Luma" : "See the program",
						href: eventHref(e),
					},
				],
				visual: <PosterVisual event={e} />,
			});
		});

	return slides;
}

function CtaLink({ cta, primary }: { cta: Cta; primary: boolean }) {
	const external = isExternal(cta.href);
	return (
		<a
			href={cta.href}
			{...externalProps(cta.href)}
			className={`inline-flex items-center gap-1.5 border px-4 py-2 text-sm font-medium transition-colors ${FOCUS} ${
				primary
					? "border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-700 dark:border-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
					: "border-zinc-300 text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-900"
			}`}
		>
			{cta.label}
			<Icon
				name={external ? "arrow-up-right" : "arrow-right"}
				aria-hidden="true"
				className="text-xs"
			/>
		</a>
	);
}

function SlideView({ slide }: { slide: Slide }) {
	return (
		<div className="grid gap-px lg:h-[28rem] lg:grid-cols-2">
			<div className={`flex flex-col justify-center p-8 md:p-12 ${LEAD_BG}`}>
				<span className="flex items-center gap-3">
					<span className={`px-1.5 py-0.5 ${MICRO} ${slide.badgeStyle}`}>
						{slide.badge}
					</span>
					{slide.aside && (
						<span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
							{slide.aside}
						</span>
					)}
				</span>
				<h3 className="mt-5 text-2xl leading-tight font-semibold text-zinc-900 md:text-3xl dark:text-white">
					{slide.title}
				</h3>
				<p className="mt-3 max-w-xl text-base leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
					{slide.body}
				</p>
				{slide.meta && (
					<p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
						{slide.meta}
					</p>
				)}
				<div className="mt-8 flex flex-wrap gap-2">
					{slide.ctas.map((c, i) => (
						<CtaLink key={c.href} cta={c} primary={i === 0} />
					))}
				</div>
			</div>
			<div className={`min-h-64 ${PANEL_BG}`}>{slide.visual}</div>
		</div>
	);
}

function ArrowButton({
	dir,
	onClick,
}: {
	dir: "prev" | "next";
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-label={dir === "prev" ? "Previous story" : "Next story"}
			className={`flex w-12 items-center justify-center border-l text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white ${LINE} ${FOCUS}`}
		>
			<Icon
				name={dir === "prev" ? "arrow-left" : "arrow-right"}
				aria-hidden="true"
				className="text-sm"
			/>
		</button>
	);
}

export function CarouselLayout({ now }: { now: number }) {
	const slides = buildSlides(now);
	const [index, setIndex] = useState(0);
	const [dir, setDir] = useState(1);
	const go = (next: number) => {
		setDir(
			next > index || (index === slides.length - 1 && next === 0) ? 1 : -1,
		);
		setIndex((next + slides.length) % slides.length);
	};
	const slide = slides[index];
	const picks = communityPicks(now).slice(0, 3);
	const issue = BLOG_POSTS.filter(
		(p) => p.tags.includes("This Week In Effect") && Date.parse(p.date) <= now,
	).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0];

	if (!slide) return null;

	return (
		<div
			className={`border border-zinc-300 dark:border-[#303034] ${LINE_FILL}`}
		>
			{/* Tabs name every story, so the carousel never hides what's in it */}
			<div
				className={`flex items-stretch justify-between gap-3 border-b ${LINE} ${PANEL_BG}`}
				onKeyDown={(e) => {
					if (e.key === "ArrowRight") go(index + 1);
					if (e.key === "ArrowLeft") go(index - 1);
				}}
			>
				<div role="tablist" className="flex min-w-0 overflow-x-auto">
					{slides.map((s, i) => (
						<button
							key={s.key}
							type="button"
							role="tab"
							aria-selected={i === index}
							onClick={() => go(i)}
							className={`shrink-0 border-r px-5 py-3 whitespace-nowrap transition-colors ${LINE} ${MICRO} ${FOCUS} ${
								i === index
									? "bg-white text-zinc-900 shadow-[inset_0_-2px_0_currentColor] dark:bg-[#18181b] dark:text-white"
									: "hover:text-zinc-900 dark:hover:text-white"
							}`}
						>
							{s.tab}
						</button>
					))}
				</div>
				<div className="flex shrink-0 items-stretch">
					<ArrowButton dir="prev" onClick={() => go(index - 1)} />
					<ArrowButton dir="next" onClick={() => go(index + 1)} />
				</div>
			</div>

			<div className="relative overflow-hidden" role="tabpanel">
				<AnimatePresence mode="wait" initial={false} custom={dir}>
					<motion.div
						key={slide.key}
						custom={dir}
						initial={{ opacity: 0, x: dir * 24 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: dir * -24 }}
						transition={{ duration: 0.2, ease: "easeOut" }}
					>
						<SlideView slide={slide} />
					</motion.div>
				</AnimatePresence>
			</div>

			{/* Community: each pick says what it is, so the name isn't a riddle */}
			{picks.length > 0 && (
				<div className={`border-t ${LINE} ${PANEL_BG}`}>
					<div
						className={`flex items-center justify-between gap-3 border-b px-6 py-3 ${LINE} ${MICRO}`}
					>
						<span>From the community</span>
						{issue && (
							<a
								href={getPostUrl(issue)}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1 transition-colors hover:text-zinc-900 dark:hover:text-white"
							>
								<span className="max-sm:hidden">This Week in Effect</span>
								<span className="sm:hidden">TWiE</span>
								<span className="tabular-nums">
									#{issue.title.match(/#(\d+)/)?.[1]}
								</span>
								<Icon
									name="arrow-up-right"
									aria-hidden="true"
									className="text-xs"
								/>
							</a>
						)}
					</div>
					<ul className={`grid gap-px sm:grid-cols-3 ${LINE_FILL}`}>
						{picks.map(({ pick }) => (
							<li key={pick.url} className={`flex ${PANEL_BG}`}>
								<a
									href={pick.url}
									target="_blank"
									rel="noopener noreferrer"
									className={`group flex min-w-0 flex-1 flex-col p-6 ${HOVER} ${FOCUS}`}
								>
									<span className="flex items-start justify-between gap-3">
										<span className={SMALL_HEADING}>{pick.title}</span>
										<Icon
											name="arrow-up-right"
											aria-hidden="true"
											className="mt-1 shrink-0 text-xs text-zinc-400 transition-colors group-hover:text-zinc-900 dark:text-zinc-600 dark:group-hover:text-white"
										/>
									</span>
									<span className={CARD_BODY}>{pick.note}</span>
									<span className={`mt-3 ${MICRO}`}>
										{pick.kind} · {pick.by}
									</span>
								</a>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	);
}
