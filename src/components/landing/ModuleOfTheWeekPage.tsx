import { MarketingPage, Action, PageIntro } from "./MarketingPage";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { AUTHORS, getPostUrl } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import {
	entryOf,
	MODULES,
	ModuleThumbnail,
	moduleTitle,
} from "./moduleOfTheWeek";
import { ModuleRequestsSection } from "./ModuleRequestsSection";
import type { ModuleRef } from "./moduleRequests";

const PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLCGIHlTAijhY";
const CHANNEL_SUBSCRIBE_URL =
	"https://www.youtube.com/channel/UC8wNHsXmEuoikbwRdLeoJQg?sub_confirmation=1";
const DISCORD_URL = "https://discord.gg/effect-ts";
// Whole-blog feed: effect.website has no feed for this series alone yet
const BLOG_RSS_URL = "https://effect.website/rss.xml";
const BLOG_CATEGORY_URL =
	"https://effect.website/blog?category=module-of-the-week#blog-grid";

/** Modules the series has already covered (package/module, as in the API
 *  reference), so they can't be suggested again. Add one per new module. */
const COVERED_MODULE_IDS = ["effect/RcMap", "experimental/PersistedQueue"];

const DISCORD_HANDLE = "maxwellbrown";

/** Maxwell's name, then "Founding Engineer at Effectful Technologies". */
function RoleLine() {
	return (
		<div>
			<h3 className="text-lg leading-tight font-bold tracking-tight text-zinc-900 lg:text-2xl dark:text-white">
				{AUTHORS.maxwell.name}
			</h3>
			<p className="mt-1 text-sm font-semibold text-zinc-900 lg:mt-2 lg:text-base dark:text-white">
				Founding Engineer
				<span className="font-normal text-zinc-500 dark:text-zinc-400">
					{" "}
					at Effectful Technologies
				</span>
			</p>
		</div>
	);
}

/** Maxwell's profiles, one hairline cell each in the author card's fourth
 *  column. Discord has no public profile URL, so its cell copies the handle
 *  and confirms in place. */
function SocialCells() {
	const [copied, setCopied] = useState(false);
	const copyHandle = async () => {
		try {
			await navigator.clipboard.writeText(DISCORD_HANDLE);
			setCopied(true);
			setTimeout(() => setCopied(false), 1600);
		} catch {
			// Clipboard blocked: the handle stays visible in the cell
		}
	};
	const cell =
		"group col-span-6 flex flex-col justify-between gap-4 bg-white px-4 py-5 text-left sm:col-span-2 transition-colors hover:bg-zinc-100/60 lg:col-span-1 lg:col-start-4 lg:px-6 dark:bg-zinc-950 dark:hover:bg-zinc-900/60";
	const value =
		"flex items-center justify-between gap-2 font-mono text-sm text-zinc-900 dark:text-white";
	// Sentence case, sans: a way to get somewhere, not a mark
	const labelRow =
		"flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400";
	const trail =
		"text-zinc-500 transition-colors group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white";
	return (
		<>
			{[
				{
					label: "GitHub",
					icon: "ri-github-fill",
					handle: "IMax153",
					place: "lg:row-start-1",
					href: AUTHORS.maxwell.url,
				},
				{
					label: "X.com",
					icon: "ri-twitter-x-fill",
					handle: "@maxwellbrown",
					place: "lg:row-start-2",
					href: "https://x.com/maxwellbrown",
				},
			].map((profile) => (
				<a
					key={profile.label}
					href={profile.href}
					target="_blank"
					rel="noopener noreferrer"
					className={`${cell} ${profile.place}`}
				>
					<span className={labelRow}>
						<i
							className={`${profile.icon} text-base leading-none`}
							aria-hidden="true"
						/>
						{profile.label}
					</span>
					<span className={value}>
						<span className="truncate">{profile.handle}</span>
						{/* Footer-sized arrow, in the label's grey; darkens on hover */}
						<Icon
							name="arrow-up-right"
							className="shrink-0 text-sm text-zinc-500 transition-colors group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
						/>
					</span>
				</a>
			))}
			<button
				type="button"
				onClick={copyHandle}
				aria-label={`Copy ${AUTHORS.maxwell.name}'s Discord handle, ${DISCORD_HANDLE}`}
				className={`${cell} cursor-pointer lg:row-start-3`}
			>
				<span className={labelRow}>
					<i
						className="ri-discord-fill text-base leading-none"
						aria-hidden="true"
					/>
					Discord
				</span>
				<span className={value}>
					<span className="truncate">@{DISCORD_HANDLE}</span>
					<span
						aria-live="polite"
						className={`${trail} font-mono text-xs uppercase`}
					>
						{copied ? "Copied" : "Copy"}
					</span>
				</span>
			</button>
		</>
	);
}

const micro =
	"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400";

/** Group header bar — sits on top of the grid it labels (as on /enterprise). */
const groupBar =
	"flex items-center justify-between gap-4 border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-950";

/** Maxwell's talks and interviews elsewhere, newest first. */
const APPEARANCES = [
	{
		venue: "AWS Developers",
		title: "Production-ready AI agents with Effect & Amazon Bedrock",
		youtubeId: "iLa0d8WF-ng",
		duration: "56:33",
	},
	{
		venue: "devtools.fm",
		title: "Effect.ts and Effectful Technologies",
		youtubeId: "qYohvLtApmM",
		duration: "55:50",
	},
	{
		venue: "Effect Days 2025",
		title: "Building Effect-ive Agents",
		youtubeId: "pQA0fakReas",
		duration: "32:41",
	},
	{
		venue: "Effect Days 2024",
		title: "Advanced Effect workshop",
		youtubeId: "7jOD5okJC00",
		duration: "2:55:35",
	},
];

function ModulesList() {
	return (
		<>
			<div className="mb-6 flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-3xl">All modules</h2>
				<a
					className="inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4"
					href="#vote"
				>
					Suggest or vote on a module{" "}
					<Icon name="arrow-down" aria-hidden="true" />
				</a>
			</div>
			<ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
				{MODULES.map((post) => {
					const url = getPostUrl(post);
					return (
						<li
							key={post.slug}
							className="ef-panel flex min-w-0 flex-col overflow-hidden"
						>
							{post.video && (
								<div className="aspect-video">
									<ModuleThumbnail post={post} flush />
								</div>
							)}
							<a
								className="flex grow flex-col p-5 hover:bg-[var(--ef-highlight)] transition-colors"
								href={url.startsWith("/") ? getAssetPath(url) : url}
								target="_blank"
								rel="noopener noreferrer"
							>
								<div className="mb-3 flex justify-between gap-2 font-mono text-xs text-[var(--secondary)]">
									<span className="truncate">
										{post.packageName ?? "Module " + entryOf(post)}
									</span>
									<time className="shrink-0">{post.date}</time>
								</div>
								<h3 className="text-xl font-semibold">{moduleTitle(post)}</h3>
								<p className="mt-2 text-sm leading-relaxed text-[var(--secondary)]">
									{post.excerpt}
								</p>
								<span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium">
									Read the post{" "}
									<Icon name="arrow-up-right" aria-hidden="true" />
								</span>
							</a>
						</li>
					);
				})}
			</ul>
		</>
	);
}

export function ModuleOfTheWeekPage({
	moduleIndex = [],
}: {
	/** Every module people can suggest (built from the API reference data). */
	moduleIndex?: ModuleRef[];
}) {
	return (
		<MarketingPage path="/module-of-the-week">
			<PageIntro
				label="Module of the Week"
				title="The lesser-known parts of Effect"
				description="Maxwell Brown explores one module at a time in a blog post, a live walkthrough at Effect Office Hours, and a video."
				art="layers"
			>
				<Action href={BLOG_CATEGORY_URL}>All posts</Action>
				<Action secondary href={PLAYLIST_URL}>
					Watch the playlist
				</Action>{" "}
				<a
					href={BLOG_RSS_URL}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Effect blog RSS feed"
					className="group inline-flex items-center gap-1.5 px-2 font-mono text-sm text-zinc-800 transition-colors hover:text-zinc-900 sm:ml-1 dark:text-zinc-200 dark:hover:text-white"
				>
					RSS
					<Icon
						name="rss"
						aria-hidden="true"
						className="text-sm text-zinc-500 transition-colors group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
					/>
				</a>
			</PageIntro>
			{/* Modules */}
			<section aria-label="Modules" className="py-12">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<ModulesList />
				</div>
			</section>

			<div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

			{/* Suggest and vote for the next module */}
			<ModuleRequestsSection
				moduleIndex={moduleIndex}
				covered={COVERED_MODULE_IDS}
			/>

			<div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

			{/* Author — a four-column hairline grid: the portrait, the bio
				    across the middle two columns, and the profiles stacked in the
				    fourth. On phones the profiles sit in a row under the bio. The
				    talks hang off the bottom as a labelled row. */}
			<section aria-labelledby="author-title" className="py-14">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<h2
						id="author-title"
						className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400"
					>
						Behind the series
					</h2>

					<div className="mt-6 grid grid-cols-6 gap-px border border-zinc-200 bg-zinc-200 lg:grid-cols-4 lg:grid-rows-3 dark:border-zinc-800 dark:bg-zinc-800">
						{/* Portrait: a fixed 4:5 at every size, cropped from the square
							    source. From lg it sets the card's height; on phones it
							    sits beside the role, the bio running full width below. */}
						<div className="col-span-2 self-start bg-white lg:col-span-1 lg:row-span-3 dark:bg-zinc-950">
							<img
								src={getAssetPath(AUTHORS.maxwell.avatar)}
								alt={AUTHORS.maxwell.name}
								className="block aspect-4/5 w-full object-cover opacity-80"
							/>
						</div>

						{/* Name and role. On phones beside the portrait, settled at its
							    foot; from lg the first row of the middle columns, level
							    with GitHub, so the grid's own hairline divides it from
							    the bio. */}
						<div className="col-span-4 flex items-end bg-white p-4 lg:col-span-2 lg:items-start lg:px-6 lg:py-5 dark:bg-zinc-950">
							<RoleLine />
						</div>

						{/* Bio, settled at the foot of the remaining two rows, level
							    with the photo's bottom edge. Two short paragraphs: who
							    Maxwell is, then how a module is made. */}
						<div className="col-span-6 flex flex-col justify-end bg-white p-4 lg:col-span-2 lg:row-span-2 lg:p-6 lg:pr-10 dark:bg-zinc-950">
							<div className="max-w-xl space-y-3 text-sm leading-relaxed text-zinc-600 md:text-base dark:text-zinc-400">
								<p>
									Maxwell is a core contributor to Effect, with work across
									Effect Cluster, the Effect CLI, and Effect AI, and runs Effect
									Office Hours.
								</p>
							</div>
						</div>

						{/* Profiles, stacked in the fourth column */}
						<SocialCells />
					</div>

					{/* Talks & appearances — a labelled grid, one video per cell */}
					<div className={`${groupBar} border-t-0`}>
						<h3 className={micro}>Talks & appearances</h3>
					</div>
					{/* 2 × 2, each talk a compact horizontal row: a small muted
						    thumbnail, then the venue and title. Kept quiet so it
						    reads as supporting detail under Maxwell's card. */}
					<ul className="grid grid-cols-1 gap-px border border-t-0 border-zinc-200 bg-zinc-200 md:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-800">
						{APPEARANCES.map((item) => (
							<li key={item.youtubeId} className="bg-white dark:bg-zinc-950">
								<a
									href={`https://www.youtube.com/watch?v=${item.youtubeId}`}
									target="_blank"
									rel="noopener noreferrer"
									className="group flex h-full items-center gap-4 p-4 transition-colors hover:bg-zinc-100/60 dark:hover:bg-zinc-900/60"
								>
									<div className="relative aspect-video w-28 shrink-0 overflow-hidden border border-zinc-200 sm:w-36 dark:border-zinc-800">
										<img
											src={`https://i.ytimg.com/vi/${item.youtubeId}/maxresdefault.jpg`}
											alt=""
											loading="lazy"
											className="h-full w-full object-cover opacity-50 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
										/>
									</div>
									<div className="flex min-w-0 flex-col gap-1">
										<span className={micro}>{item.venue}</span>
										<span className="text-sm leading-snug font-medium text-zinc-700 transition-colors group-hover:text-zinc-900 dark:text-zinc-300 dark:group-hover:text-white">
											{item.title}
										</span>
									</div>
								</a>
							</li>
						))}
					</ul>
				</div>
			</section>
			<div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

			{/* Follow the series: the three places a new module lands, as
				    hairline cells built like Maxwell's profile cells */}
			<section aria-labelledby="follow-title">
				<div className="mx-auto w-full max-w-[73.75rem] px-4 py-14">
					<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
						Follow the series
					</p>
					<h2
						id="follow-title"
						className="leading-tighter text-2xl font-bold text-zinc-900 md:text-3xl dark:text-white"
					>
						Never miss a module
					</h2>
					<ul className="mt-12 grid grid-cols-1 gap-px border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-800">
						{[
							{
								icon: "ri-youtube-fill",
								label: "Office Hours",
								action: "Subscribe on YouTube",
								href: CHANNEL_SUBSCRIBE_URL,
							},
							{
								icon: "ri-discord-fill",
								label: "Discord community",
								action: "Join the conversation",
								href: DISCORD_URL,
							},
							{
								icon: "ri-article-line",
								label: "Blog",
								action: "Read every post",
								href: BLOG_CATEGORY_URL,
							},
							{
								icon: "ri-rss-fill",
								label: "RSS",
								action: "Subscribe to the blog feed",
								href: BLOG_RSS_URL,
							},
						].map((item) => (
							<li key={item.label} className="bg-white dark:bg-zinc-950">
								<a
									href={item.href}
									target="_blank"
									rel="noopener noreferrer"
									className="group flex h-full flex-col justify-between gap-6 px-4 py-5 transition-colors hover:bg-zinc-100/60 lg:px-6 dark:hover:bg-zinc-900/60"
								>
									<span className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
										<i
											className={`${item.icon} text-base leading-none`}
											aria-hidden="true"
										/>
										{item.label}
									</span>
									<span className="flex items-center justify-between gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
										{item.action}
										<Icon
											name="arrow-up-right"
											className="shrink-0 text-sm text-zinc-500 transition-colors group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white"
										/>
									</span>
								</a>
							</li>
						))}
					</ul>
				</div>
			</section>
		</MarketingPage>
	);
}
