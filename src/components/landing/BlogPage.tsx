import {
	ArrowDownUp,
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	Check,
	ChevronDown,
	CirclePlay,
	Rss,
	Search,
	X,
} from "lucide-react";
import {
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	BLOG_POSTS,
	type BlogPost,
	type BlogTag,
	getPostUrl,
} from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { BlogArtwork } from "./BlogArtwork";
import {
	type BlogIndex,
	cardLabel,
	createBlogIndex,
	defaults,
	type Filters,
	MODULE,
	primaryTopics,
	readFilters,
	storyTitle,
	topicName,
	updateUrl,
	WEEKLY,
} from "./blogIndex";
import { MarketingPage } from "./MarketingPage";
import { MOTW_URL } from "./moduleOfTheWeek";
import { VideoButton } from "./VideoButton";
import "./blog.css";

function href(post: BlogPost) {
	const url = getPostUrl(post);
	return url.startsWith("/") ? getAssetPath(url) : url;
}

function EditorPicks({ picks }: { picks: BlogPost[] }) {
	return (
		<section className="eb-cards" aria-labelledby="picks-title">
			<h2 id="picks-title" className="sr-only">
				Editor’s picks
			</h2>
			{picks.map((post) => {
				const title = post.card?.title ?? storyTitle(post);
				const description = post.card?.description ?? post.excerpt;
				const label = cardLabel(post);
				return (
					<article key={post.slug} className="eb-card">
						<div className="eb-art">
							<BlogArtwork post={post} />
						</div>
						<div className="eb-card-copy">
							<div className="eb-byline">
								{label === MODULE ? (
									<a href={getAssetPath(MOTW_URL)}>{label}</a>
								) : (
									<span>{label}</span>
								)}
								<span>{post.date}</span>
							</div>
							<h3>
								<a className="eb-card-link" href={href(post)}>
									{title}
									<ArrowUpRight size={18} aria-hidden="true" />
								</a>
							</h3>
							<p>{description}</p>
							{post.video && (
								<VideoButton
									className="eb-watch"
									title={title}
									videoId={post.video.youtubeId}
									label={`Watch ${title}, ${post.video.duration}`}
								>
									<CirclePlay size={16} aria-hidden="true" /> Watch{" "}
									{post.video.duration}
								</VideoButton>
							)}
						</div>
					</article>
				);
			})}
		</section>
	);
}

type TopicProps = {
	index: BlogIndex;
	tag: BlogTag;
	query: string;
	choose: (tag: BlogTag) => void;
};

function focusOption(panel: HTMLDivElement | null, index: number) {
	if (!panel) return;
	const length = panel.children.length;
	if (!length) return;
	const item = panel.children[(index + length) % length] as HTMLButtonElement;
	item.focus({ preventScroll: true });
	// Scroll only the popup, even when the filter strip is near a viewport edge.
	if (item.offsetTop < panel.scrollTop) panel.scrollTop = item.offsetTop;
	else if (
		item.offsetTop + item.offsetHeight >
		panel.scrollTop + panel.clientHeight
	)
		panel.scrollTop = item.offsetTop + item.offsetHeight - panel.clientHeight;
}

function MoreTopics({
	tag,
	query,
	choose,
	index: { otherTopics, results },
}: TopicProps) {
	const [open, setOpen] = useState(false);
	const trigger = useRef<HTMLButtonElement>(null);
	const menu = useRef<HTMLDivElement>(null);
	const menuId = useId();
	const openAtEnd = useRef(false);
	const selected = otherTopics.includes(tag);

	function dismiss() {
		setOpen(false);
		trigger.current?.focus({ preventScroll: true });
	}

	useLayoutEffect(() => {
		const button = trigger.current;
		const panel = menu.current;
		if (!open || !button || !panel) return;
		const position = () => {
			const rect = button.getBoundingClientRect();
			const below = window.innerHeight - rect.bottom - 16;
			const above = rect.top - 80; // Leave room for the fixed navbar.
			const up = below < panel.scrollHeight + 2 && above > below;
			panel.toggleAttribute("data-above", up);
			panel.style.maxHeight = `${Math.max(0, up ? above : below)}px`;
			const rightEdge = document.documentElement.clientWidth - 12;
			panel.style.left = `${Math.max(12 - rect.left, Math.min(-12, rightEdge - rect.left - panel.offsetWidth))}px`;
		};
		const outside = (event: Event) => {
			const target = event.target as Node;
			if (!button.contains(target) && !panel.contains(target)) setOpen(false);
		};
		position();
		focusOption(
			panel,
			openAtEnd.current ? -1 : Math.max(0, otherTopics.indexOf(tag)),
		);
		window.addEventListener("resize", position);
		document.addEventListener("pointerdown", outside);
		document.addEventListener("focusin", outside);
		return () => {
			window.removeEventListener("resize", position);
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("focusin", outside);
		};
	}, [open, tag, otherTopics]);

	return (
		<div className="eb-picker">
			<button
				ref={trigger}
				className="eb-topic eb-more"
				type="button"
				data-selected={selected || undefined}
				aria-label={selected ? `More topics, ${topicName(tag)}` : "More topics"}
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={open ? menuId : undefined}
				onClick={() => {
					openAtEnd.current = false;
					setOpen(!open);
				}}
				onKeyDown={(event) => {
					if (event.key === "ArrowDown" || event.key === "ArrowUp") {
						event.preventDefault();
						openAtEnd.current = event.key === "ArrowUp";
						setOpen(true);
					}
				}}
			>
				{selected ? topicName(tag) : "More topics"}
				<ChevronDown size={14} aria-hidden="true" />
			</button>
			{open && (
				<div
					ref={menu}
					className="eb-topic-menu"
					id={menuId}
					role="menu"
					aria-label="More topics"
				>
					{otherTopics.map((topic, index) => (
						<button
							type="button"
							key={topic}
							role="menuitemradio"
							aria-checked={tag === topic}
							tabIndex={-1}
							onClick={() => {
								dismiss();
								choose(topic);
							}}
							onKeyDown={(event) => {
								if (event.key === "Tab") {
									setOpen(false);
									return;
								}
								switch (event.key) {
									case "Escape":
										dismiss();
										break;
									case "ArrowDown":
										focusOption(menu.current, index + 1);
										break;
									case "ArrowUp":
										focusOption(menu.current, index - 1);
										break;
									case "Home":
										focusOption(menu.current, 0);
										break;
									case "End":
										focusOption(menu.current, -1);
										break;
									default:
										return;
								}
								event.preventDefault();
							}}
						>
							{topicName(topic)}
							{tag === topic && <Check size={14} aria-hidden="true" />}
							<span aria-hidden="true">
								{results({ ...defaults, query, tag: topic }).count}
							</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
}

function ArticleRow({
	post,
	issueCount,
	showSeries,
}: {
	post: BlogPost;
	issueCount: number;
	showSeries?: () => void;
}) {
	const weekly = post.tags.includes(WEEKLY);
	return (
		<article className="eb-row">
			<span className="eb-date">{post.date}</span>
			<div className="eb-row-copy">
				<h3>
					<a href={href(post)}>{storyTitle(post)}</a>
				</h3>
				<p>{post.excerpt}</p>
			</div>
			<span className="eb-meta">
				{weekly && showSeries ? (
					<button type="button" onClick={showSeries}>
						All {issueCount} issues <ArrowRight size={14} aria-hidden="true" />
					</button>
				) : (
					<span>{weekly ? "Weekly roundup" : post.tags[0]}</span>
				)}
				{post.readingTime && <span>{post.readingTime}</span>}
			</span>
			<ArrowUpRight className="eb-arrow" size={18} aria-hidden="true" />
		</article>
	);
}

export function BlogPage({ asOf }: { asOf: number }) {
	const index = useMemo(() => createBlogIndex(BLOG_POSTS, asOf), [asOf]);
	const { picks, results, issueCount } = index;
	const [filters, setFilters] = useState(defaults);
	const { tag, query, oldest } = filters;
	const search = useRef<HTMLInputElement>(null);
	const archive = useRef<HTMLElement>(null);
	const { posts, page, pages, count, isMainList } = results(filters);
	const highlights = !query.trim() && picks.length > 0;

	useEffect(() => {
		function restore() {
			setFilters(readFilters(new URL(location.href)));
			if (location.hash === "#blog-grid") {
				requestAnimationFrame(() => archive.current?.scrollIntoView());
			}
		}
		restore();
		window.addEventListener("popstate", restore);
		return () => window.removeEventListener("popstate", restore);
	}, []);

	function change(patch: Partial<Filters>) {
		const switchingTopics =
			patch.tag !== undefined && patch.query === undefined;
		const next = { ...filters, page: switchingTopics ? page : 1, ...patch };
		if (switchingTopics && next.page > 1 && next.page > results(next).pages)
			next.page = 1;
		setFilters(next);
		const url = updateUrl(new URL(location.href), next);
		if (url.href !== location.href) {
			if (switchingTopics || (patch.query !== undefined && query))
				history.replaceState(null, "", url);
			else history.pushState(null, "", url);
		}
		if (patch.page && patch.page !== page) {
			requestAnimationFrame(() => {
				archive.current?.focus({ preventScroll: true });
				archive.current?.scrollIntoView();
			});
		}
	}

	function clearSearch() {
		change({ query: "" });
		search.current?.focus();
	}

	return (
		<MarketingPage path="/blog">
			<div className="ef-width eb-index">
				<div className="eb-toolbar">
					<h1>Blog</h1>
					<div className="eb-search">
						<Search size={16} aria-hidden="true" />
						<input
							ref={search}
							type="search"
							value={query}
							aria-label="Search articles"
							placeholder="Search articles"
							onChange={(event) => change({ query: event.target.value })}
						/>
						{query && (
							<button
								type="button"
								aria-label="Clear search"
								onClick={clearSearch}
							>
								<X size={15} aria-hidden="true" />
							</button>
						)}
					</div>
					<a
						className="eb-rss"
						href="https://effect.website/rss.xml"
						aria-label="RSS feed"
					>
						<Rss size={15} aria-hidden="true" />
						<span>RSS</span>
					</a>
				</div>

				{highlights && <EditorPicks picks={picks} />}

				<section
					className={`eb-archive${highlights ? " eb-below" : ""}`}
					ref={archive}
					id="blog-grid"
					aria-labelledby="blog-list-title"
					tabIndex={-1}
				>
					<h2
						id="blog-list-title"
						className={query.trim() ? "eb-result-title" : "sr-only"}
						aria-live="polite"
						aria-atomic="true"
					>
						{query.trim()
							? `${count} ${count === 1 ? "result" : "results"}`
							: `${topicName(tag)} (${count})`}
					</h2>
					<fieldset className="eb-topics" aria-label="Filter by topic">
						{primaryTopics.map((topic) => (
							<button
								className="eb-topic"
								key={topic}
								type="button"
								aria-pressed={tag === topic}
								onClick={() => change({ tag: topic })}
							>
								{topicName(topic)}
							</button>
						))}
						<MoreTopics
							index={index}
							tag={tag}
							query={query}
							choose={(next) => change({ tag: next })}
						/>
						<button
							type="button"
							className="eb-sort"
							disabled={count < 2}
							onClick={() => change({ oldest: !oldest })}
							aria-label={
								oldest ? "Sort by newest first" : "Sort by oldest first"
							}
						>
							{oldest ? "Oldest first" : "Newest first"}
							<ArrowDownUp size={15} aria-hidden="true" />
						</button>
					</fieldset>
					{posts.map((post) => (
						<ArticleRow
							issueCount={issueCount}
							post={post}
							key={post.slug}
							showSeries={
								isMainList ? () => change({ tag: WEEKLY }) : undefined
							}
						/>
					))}
					{!count && (
						<div className="eb-empty">
							<p>No articles match your search.</p>
							<button
								type="button"
								onClick={() => {
									change(defaults);
									search.current?.focus();
								}}
							>
								Clear filters <X size={15} aria-hidden="true" />
							</button>
						</div>
					)}
					{pages > 1 && (
						<nav className="ef-carousel-controls" aria-label="Archive pages">
							<button
								type="button"
								disabled={page === 1}
								onClick={() => change({ page: page - 1 })}
								aria-label="Previous page"
							>
								<ArrowLeft size={17} />
							</button>
							<span aria-live="polite">
								{page} of {pages}
							</span>
							<button
								type="button"
								disabled={page === pages}
								onClick={() => change({ page: page + 1 })}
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
