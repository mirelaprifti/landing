import {
	ArrowDownUp,
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	ChevronDown,
	CirclePlay,
	Rss,
	Search,
	X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
	BLOG_POSTS,
	BLOG_TAGS,
	type BlogPost,
	type BlogTag,
	getPostUrl,
} from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { MarketingPage } from "./MarketingPage";
import { MOTW_URL, moduleTitle } from "./moduleOfTheWeek";
import { VideoButton } from "./VideoButton";
import "./blog.css";

const WEEKLY = "This Week In Effect";
const MODULE = "Module of the Week";
const PAGE_SIZE = 10;
const byDate = [...BLOG_POSTS].sort(
	(a, b) => Date.parse(b.date) - Date.parse(a.date),
);
const featured = byDate.find((post) => post.featured);
const currentModule = byDate.find((post) =>
	post.slug.startsWith("module-of-the-week/"),
);
const articles = byDate.filter(
	(post) =>
		post !== featured &&
		!post.tags.includes(WEEKLY) &&
		!post.tags.includes(MODULE),
);
const recent = articles.slice(0, 3);
const archive = articles.slice(3);
const categories = BLOG_TAGS.filter(
	(tag) => tag === "All" || byDate.some((post) => post.tags.includes(tag)),
);

function href(post: BlogPost) {
	const url = getPostUrl(post);
	return url.startsWith("/") ? getAssetPath(url) : url;
}

function categoryName(tag: BlogTag) {
	if (tag === "All") return "All categories";
	if (tag === WEEKLY) return "This Week in Effect";
	if (tag === "Release") return "Releases";
	return tag;
}

function categorySlug(tag: string) {
	return tag.toLowerCase().replace(/ & /g, "-and-").replaceAll(" ", "-");
}

function readCategory() {
	const raw = new URLSearchParams(location.search).get("category") ?? "";
	return (
		categories.find(
			(tag) =>
				categorySlug(raw) === categorySlug(tag) ||
				categorySlug(raw) === categorySlug(categoryName(tag)),
		) ?? "All"
	);
}

// The release number is printed on the same dot grid as the homepage mark.
function ReleasePrint() {
	return (
		<svg viewBox="0 0 480 236" aria-hidden="true" className="eb-print">
			<defs>
				<pattern
					id="eb-fine"
					patternUnits="userSpaceOnUse"
					width="4"
					height="4"
				>
					<circle cx="2" cy="2" r=".7" fill="currentColor" />
				</pattern>
				<pattern id="eb-ink" patternUnits="userSpaceOnUse" width="4" height="4">
					<circle cx="2" cy="2" r="1.74" fill="currentColor" />
				</pattern>
				<g id="eb-40" fillRule="evenodd">
					<path d="M151 44 97 136H149V96H180V136H200V162H180V192H149V162H64V135L118 44Z" />
					<circle cx="234" cy="176" r="17" />
					<path d="M336 40C377 40 400 70 400 118S377 196 336 196 272 166 272 118 295 40 336 40ZM336 66C315 66 304 85 304 118S315 170 336 170 368 151 368 118 357 66 336 66Z" />
					<circle cx="336" cy="118" r="10" />
				</g>
			</defs>
			<rect width="480" height="236" fill="url(#eb-fine)" opacity=".22" />
			<g fill="url(#eb-ink)">
				<use href="#eb-40" x="16" y="12" opacity=".14" />
				<use href="#eb-40" x="8" y="4" opacity=".22" />
				<use href="#eb-40" />
			</g>
		</svg>
	);
}

function Lead({ post }: { post: BlogPost }) {
	return (
		<article>
			<a className="eb-lead ef-panel" href={href(post)}>
				<div className="eb-intro">
					<div className="ef-label">
						Featured {post.tags.includes("Release") ? "release" : "article"}{" "}
						<span>·</span> {post.date}
					</div>
					<h2>{post.title}</h2>
					<p>{post.excerpt}</p>
					<span className="eb-read">
						Read article
						<ArrowRight size={17} aria-hidden="true" />
					</span>
				</div>
				<div className="eb-art" aria-hidden="true">
					{post.slug === "releases/effect/40" ? (
						<ReleasePrint />
					) : (
						<StoryArt post={post} />
					)}
				</div>
			</a>
		</article>
	);
}

// Two device journals merge into a single ordered history.
function EventLogMark() {
	const reduced = useReducedMotion();
	return (
		<svg
			className="eb-journals"
			viewBox="0 0 116 52"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
		>
			<g strokeWidth="1.25" opacity=".52">
				<path d="M4 12H36C50 12 48 26 63 26H112" />
				<path d="M4 40H36C50 40 48 26 63 26" />
			</g>
			{[12, 40, 12].map((y, i) => {
				const x = [30, 20, 10][i];
				const end = 100 - i * 14;
				return (
					<g key={x}>
						<circle
							cx={x}
							cy={y}
							r="3.6"
							fill="var(--ef-panel)"
							strokeWidth="1.5"
						/>
						<circle
							cx={end}
							cy="26"
							r="3.6"
							fill="currentColor"
							stroke="none"
						/>
						{!reduced && (
							<motion.circle
								r="3.4"
								fill="currentColor"
								stroke="none"
								initial={{ cx: x, cy: y, opacity: 0 }}
								variants={{
									rest: { opacity: 0, transition: { duration: 0.15 } },
									merge: {
										cx: [x, 36, 49, 63, end],
										cy: [y, y, (y + 26) / 2, 26, 26],
										opacity: [0, 1, 1, 1, 0],
										transition: {
											duration: 1.35,
											delay: i * 0.26,
											ease: "linear",
											times: [0, 0.24, 0.44, 0.64, 1],
										},
									},
								}}
							/>
						)}
					</g>
				);
			})}
		</svg>
	);
}

function ModuleSpotlight({ post }: { post: BlogPost }) {
	const title = moduleTitle(post);
	const isEventLog = post.slug === "module-of-the-week/event-log";
	return (
		<motion.section
			initial="rest"
			whileHover="merge"
			className="eb-module ef-panel eb-intro"
			aria-labelledby="eb-module-title"
		>
			<a className="ef-label" href={getAssetPath(MOTW_URL)}>
				Module of the Week <ArrowUpRight size={15} aria-hidden="true" />
			</a>
			<div className="eb-module-title">
				<h2 id="eb-module-title">
					<a href={href(post)}>{title}</a>
				</h2>
				{isEventLog && <EventLogMark />}
			</div>
			<p>
				{isEventLog
					? "Record changes offline and sync devices when they reconnect."
					: post.excerpt}
			</p>
			<div className="eb-module-actions">
				<a className="eb-read" href={href(post)}>
					Read guide <ArrowRight size={16} aria-hidden="true" />
				</a>
				{post.video && (
					<VideoButton
						className="eb-watch"
						title={title}
						videoId={post.video.youtubeId}
						label={`Watch ${title}, ${post.video.duration}`}
					>
						<CirclePlay size={17} aria-hidden="true" /> Watch{" "}
						{post.video.duration}
					</VideoButton>
				)}
			</div>
		</motion.section>
	);
}

function StoryArt({ post }: { post: BlogPost }) {
	if (post.logo)
		return <img className="ef-ui-mark" src={getAssetPath(post.logo)} alt="" />;
	if (post.slug === "devin-jameson-joins-effect")
		return (
			<img
				className="eb-portrait"
				src={getAssetPath("/assets/effect-days/devin-jameson.jpg")}
				alt=""
			/>
		);
	if (post.coverImage)
		return (
			<img className="eb-cover" src={getAssetPath(post.coverImage)} alt="" />
		);
	return (
		<svg
			viewBox="0 0 320 140"
			fill="none"
			stroke="currentColor"
			aria-hidden="true"
		>
			{[22, 11, 0].map((offset, i) => (
				<g key={offset} transform={`translate(${offset} ${-offset * 0.65})`}>
					<rect
						x="92"
						y="34"
						width="114"
						height="86"
						rx="6"
						fill="var(--ef-panel)"
						strokeOpacity={0.3 + 0.28 * i}
					/>
					<path d="M92 54H206" strokeOpacity=".35" />
				</g>
			))}
			<g fill="currentColor" stroke="none" opacity=".55">
				{[103, 111, 119].map((x) => (
					<circle key={x} cx={x} cy="44" r="1.8" />
				))}
			</g>
			<path
				d="M108 72H145M108 83H185M108 94H172M108 105H153"
				strokeOpacity=".55"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="m166 73 4 4 8-9"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

function Latest() {
	return (
		<section className="eb-block" aria-labelledby="latest-posts">
			<h2 id="latest-posts">Latest articles</h2>
			<div className="eb-cards">
				{recent.map((post) => (
					<a key={post.slug} className="ef-story" href={href(post)}>
						<div className="ef-story-top">
							<span className="ef-label">{post.date}</span>
							<ArrowUpRight size={18} aria-hidden="true" />
						</div>
						<div className="ef-story-art" aria-hidden="true">
							<StoryArt post={post} />
						</div>
						<div className="ef-story-copy">
							<h3>{post.title.replace(" (Release)", "")}</h3>
							<p>{post.excerpt}</p>
						</div>
					</a>
				))}
			</div>
		</section>
	);
}

function Series({
	tag,
	viewAll,
}: {
	tag: typeof WEEKLY | typeof MODULE;
	viewAll: () => void;
}) {
	const title = categoryName(tag);
	const posts = byDate
		.filter((post) => post !== currentModule && post.tags.includes(tag))
		.slice(0, 3);
	return (
		<section aria-label={title}>
			<div className="eb-heading">
				<h2>{tag === MODULE ? "Previous modules" : title}</h2>
				<button
					onClick={viewAll}
					type="button"
					aria-label={`View all ${title} posts`}
				>
					View all <ArrowRight size={15} aria-hidden="true" />
				</button>
			</div>
			{posts.map((post) => (
				<a key={post.slug} className="eb-issue" href={href(post)}>
					<span>
						{tag === WEEKLY && post.headline ? (
							<>
								<small>{post.title.match(/#\d+/)?.[0]}</small>
								{post.headline}
							</>
						) : (
							moduleTitle(post)
						)}
					</span>
					<span className="eb-date">{post.date}</span>
				</a>
			))}
		</section>
	);
}

export function BlogPage() {
	const [tag, setTag] = useState<BlogTag>("All");
	const [query, setQuery] = useState("");
	const [page, setPage] = useState(1);
	const [oldest, setOldest] = useState(false);
	const search = useRef<HTMLInputElement>(null);
	const listing = useRef<HTMLElement>(null);
	const header = useRef<HTMLDivElement>(null);
	const term = query.trim().toLowerCase();
	const browsing = !term && tag === "All";

	useEffect(() => {
		const restore = () => {
			setTag(readCategory());
			setQuery("");
			setPage(1);
			setOldest(false);
		};
		restore();
		window.addEventListener("popstate", restore);
		return () => window.removeEventListener("popstate", restore);
	}, []);

	function chooseCategory(next: BlogTag) {
		setTag(next);
		setPage(1);
		setOldest(false);
		const url = new URL(location.href);
		if (next === "All") url.searchParams.delete("category");
		else url.searchParams.set("category", categorySlug(next));
		url.hash = "";
		if (url.href !== location.href) history.pushState(null, "", url);
	}

	const matches = browsing
		? archive
		: byDate.filter(
				(post) =>
					(tag === "All" || post.tags.includes(tag)) &&
					(!term ||
						[
							post.title,
							post.excerpt,
							post.headline,
							post.packageName,
							post.date,
							...post.authors.map((author) => author.name),
							...post.tags,
						]
							.join(" ")
							.toLowerCase()
							.includes(term)),
			);
	const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
	const shown = (oldest ? [...matches].reverse() : matches).slice(
		(page - 1) * PAGE_SIZE,
		page * PAGE_SIZE,
	);

	function changePage(next: number) {
		setPage(next);
		listing.current?.focus({ preventScroll: true });
		listing.current?.scrollIntoView({ block: "start" });
	}

	return (
		<MarketingPage path="/blog">
			<div className="ef-width eb-index">
				<div className="eb-toolbar" ref={header}>
					<h1>Blog</h1>
					<div className="eb-tools">
						<div className="eb-search">
							<Search size={16} aria-hidden="true" />
							<input
								ref={search}
								type="search"
								value={query}
								aria-label="Search articles"
								placeholder="Search articles"
								onChange={(event) => {
									setQuery(event.target.value);
									setPage(1);
								}}
							/>
							{query && (
								<button
									type="button"
									aria-label="Clear search"
									onClick={() => {
										setQuery("");
										setPage(1);
										search.current?.focus();
									}}
								>
									<X size={15} />
								</button>
							)}
						</div>
						<label className="eb-filter">
							<span aria-hidden="true">{categoryName(tag)}</span>
							<ChevronDown size={15} aria-hidden="true" />
							<select
								aria-label="Category"
								value={tag}
								onChange={(event) =>
									chooseCategory(event.target.value as BlogTag)
								}
							>
								{categories.map((category) => (
									<option key={category} value={category}>
										{categoryName(category)}
									</option>
								))}
							</select>
						</label>
						<a
							className="eb-rss"
							href="https://effect.website/rss.xml"
							aria-label="RSS feed"
						>
							<Rss size={15} aria-hidden="true" />
							<span>RSS</span>
						</a>
					</div>
				</div>

				{browsing && (
					<>
						<div className="eb-features">
							{featured && <Lead post={featured} />}
							{currentModule && <ModuleSpotlight post={currentModule} />}
						</div>
						<Latest />
						<div className="eb-series eb-block">
							{([WEEKLY, MODULE] as const).map((series) => (
								<Series
									key={series}
									tag={series}
									viewAll={() => {
										chooseCategory(series);
										listing.current?.focus({ preventScroll: true });
										header.current?.scrollIntoView({ block: "start" });
									}}
								/>
							))}
						</div>
					</>
				)}

				<section
					className={`eb-archive${browsing ? " eb-block" : ""}`}
					ref={listing}
					id="blog-grid"
					aria-labelledby="blog-list-title"
					tabIndex={-1}
				>
					<div className="eb-heading">
						<h2 id="blog-list-title" aria-live="polite">
							{browsing
								? "Archive"
								: term
									? matches.length +
										(matches.length === 1 ? " result" : " results")
									: categoryName(tag)}
						</h2>
						{matches.length > 1 && (
							<button
								type="button"
								onClick={() => {
									setOldest(!oldest);
									setPage(1);
								}}
								aria-label={
									oldest ? "Sort by newest first" : "Sort by oldest first"
								}
							>
								{oldest ? "Oldest first" : "Newest first"}{" "}
								<ArrowDownUp size={15} aria-hidden="true" />
							</button>
						)}
					</div>
					{shown.map((post) => (
						<a className="eb-row" href={href(post)} key={post.slug}>
							<span className="eb-date">{post.date}</span>
							<div>
								<h3>{post.title}</h3>
								{(term || tag === WEEKLY || tag === MODULE) && (
									<p>{post.excerpt}</p>
								)}
							</div>
							<ArrowUpRight size={17} aria-hidden="true" />
						</a>
					))}
					{!matches.length && (
						<div className="eb-empty">
							<p>No articles match your search.</p>
							<button
								type="button"
								onClick={() => {
									chooseCategory("All");
									setQuery("");
									search.current?.focus();
								}}
							>
								Clear filters <X size={15} aria-hidden="true" />
							</button>
						</div>
					)}
					{totalPages > 1 && (
						<nav className="ef-carousel-controls" aria-label="Archive pages">
							<button
								type="button"
								disabled={page === 1}
								onClick={() => changePage(page - 1)}
								aria-label="Previous page"
							>
								<ArrowLeft size={17} />
							</button>
							<span aria-live="polite">
								{page} of {totalPages}
							</span>
							<button
								type="button"
								disabled={page === totalPages}
								onClick={() => changePage(page + 1)}
								aria-label="Next page"
							>
								<ArrowRight size={17} />
							</button>
						</nav>
					)}
				</section>
			</div>
		</MarketingPage>
	);
}
