import {
	ArrowDownUp,
	ArrowRight,
	ChevronDown,
	CirclePlay,
	Rss,
	Search,
	X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
	BLOG_POSTS,
	type BlogPost,
	type BlogTag,
	getPostUrl,
} from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { BlogArtwork } from "./BlogArtwork";
import { Byline, StoryIntro } from "./BlogStory";
import {
	createBlogIndex,
	defaults,
	type Filters,
	MODULE,
	pageSize,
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

function Watch({ post }: { post: BlogPost }) {
	if (!post.video) return null;
	const title = storyTitle(post);
	return (
		<VideoButton
			className="eb-watch"
			title={title}
			videoId={post.video.youtubeId}
			label={`Watch ${post.video.duration} — ${title}`}
		>
			<CirclePlay size={16} aria-hidden="true" /> Watch {post.video.duration}
		</VideoButton>
	);
}

function FeaturedStory({ post }: { post: BlogPost }) {
	return (
		<article className="eb-card">
			<StoryIntro post={post} href={href(post)}>
				<Watch post={post} />
			</StoryIntro>
			<div className="eb-art">
				<BlogArtwork post={post} />
			</div>
		</article>
	);
}

function Series({
	name,
	post,
	children,
}: {
	name: string;
	post: BlogPost;
	children: React.ReactNode;
}) {
	return (
		<section className="eb-series" aria-label={name}>
			<div className="eb-series-heading">
				<h2>
					{name}
					{post.tags.includes(WEEKLY) &&
						post.headline &&
						post.title.match(/ #\d+/)?.[0]}
				</h2>
				{children}
			</div>
			<h3>
				<a href={href(post)}>{post.headline ?? storyTitle(post)}</a>
			</h3>
			<Byline post={post} compact>
				<Watch post={post} />
			</Byline>
		</section>
	);
}

function ArticleRow({ post }: { post: BlogPost }) {
	return (
		<article className="eb-row">
			<h3>
				<a href={href(post)}>{post.card?.title ?? storyTitle(post)}</a>
			</h3>
			<p>{post.card?.description ?? post.excerpt}</p>
			<Byline post={post} compact>
				<Watch post={post} />
			</Byline>
		</article>
	);
}

export function BlogPage({ asOf }: { asOf: number }) {
	const index = useMemo(() => createBlogIndex(BLOG_POSTS, asOf), [asOf]);
	const { picks, results, weekly, modules } = index;
	const latestModule = modules.find(
		(post) => post.slug !== "module-of-the-week" && post !== picks[0],
	);
	const [filters, setFilters] = useState(defaults);
	const { tag, query, oldest } = filters;
	const search = useRef<HTMLInputElement>(null);
	const archive = useRef<HTMLElement>(null);
	const { posts, page, pages, count, options } = results(filters);
	const highlights = tag === "All" && !query.trim();
	const years = new Map<string, BlogPost[]>();
	for (const post of posts) {
		const year = post.date.slice(-4);
		const group = years.get(year);
		if (group) group.push(post);
		else years.set(year, [post]);
	}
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
		const switchingTopics = patch.tag !== undefined;
		const next = { ...filters, page: 1, ...patch };
		setFilters(next);
		const url = updateUrl(new URL(location.href), next);
		if (url.href !== location.href) {
			if (patch.query !== undefined && query)
				history.replaceState(null, "", url);
			else history.pushState(null, "", url);
		}
		if (patch.page && patch.page > page) {
			requestAnimationFrame(() => {
				const links =
					archive.current?.querySelectorAll<HTMLAnchorElement>(".eb-row h3 a");
				links?.[posts.length]?.focus({ preventScroll: true });
			});
		} else if (patch.query !== undefined) {
			if (search.current && search.current.getBoundingClientRect().top < 80) {
				window.scrollTo({ top: 0 });
			}
		} else if (switchingTopics || patch.oldest !== undefined) {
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
							placeholder="Search posts"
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

				{highlights && picks.length > 0 && <FeaturedStory post={picks[0]} />}
				{highlights && (weekly.length > 0 || latestModule) && (
					<div className="eb-series-pair">
						{latestModule && (
							<Series name={MODULE} post={latestModule}>
								<a href={getAssetPath(MOTW_URL)}>
									All modules <ArrowRight size={14} aria-hidden="true" />
								</a>
							</Series>
						)}
						{weekly.length > 0 && (
							<Series name={topicName(WEEKLY)} post={weekly[0]}>
								<button type="button" onClick={() => change({ tag: WEEKLY })}>
									All {weekly.length} issues{" "}
									<ArrowRight size={14} aria-hidden="true" />
								</button>
							</Series>
						)}
					</div>
				)}
				<section
					className="eb-archive"
					ref={archive}
					id="blog-grid"
					aria-labelledby="blog-list-title"
					tabIndex={-1}
				>
					<fieldset className="eb-topics" aria-label="Filter by topic">
						{options.map(({ topic, label, total }) => (
							<button
								key={topic}
								type="button"
								aria-pressed={tag === topic}
								onClick={() => change({ tag: topic })}
							>
								{label}
								<span>{total}</span>
							</button>
						))}
					</fieldset>
					<select
						aria-label="Filter by topic"
						className="eb-select"
						value={tag}
						onChange={(event) => change({ tag: event.target.value as BlogTag })}
					>
						{options.map(({ topic, label, total }) => (
							<option key={topic} value={topic}>
								{label} ({total})
							</option>
						))}
					</select>
					<div className="eb-list">
						<div className="eb-heading">
							<h2 id="blog-list-title" aria-live="polite" aria-atomic="true">
								{query.trim()
									? `${count} ${count === 1 ? "result" : "results"}`
									: tag === "All"
										? "All articles"
										: topicName(tag)}
							</h2>
							<button
								type="button"
								disabled={count < 2}
								onClick={() => change({ oldest: !oldest })}
								aria-label={
									oldest
										? "Oldest first, switch to newest first"
										: "Newest first, switch to oldest first"
								}
							>
								{oldest ? "Oldest first" : "Newest first"}{" "}
								<ArrowDownUp size={15} aria-hidden="true" />
							</button>
						</div>
						{[...years].map(([year, group], index) => (
							<div key={year} className="eb-year">
								{index > 0 && <h3>{year}</h3>}
								{group.map((post) => (
									<ArticleRow key={post.slug} post={post} />
								))}
							</div>
						))}
						{!count && (
							<div className="eb-empty">
								<p>
									No posts match your search
									{tag !== "All" ? ` in ${topicName(tag)}` : ""}.
								</p>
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
							<div className="eb-load">
								{page < pages && (
									<button
										type="button"
										onClick={() => change({ page: page + 1 })}
									>
										Show {Math.min(pageSize, count - posts.length)} more{" "}
										<ChevronDown size={15} aria-hidden="true" />
									</button>
								)}
								<span aria-live="polite">
									{posts.length} of {count}
								</span>
							</div>
						)}
					</div>
				</section>
			</div>
		</MarketingPage>
	);
}
