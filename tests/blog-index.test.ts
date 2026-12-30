import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { BlogArtwork } from "../src/components/landing/BlogArtwork";
import {
	createBlogIndex,
	defaults,
	MODULE,
	readFilters,
	storyTitle,
	updateUrl,
	WEEKLY,
} from "../src/components/landing/blogIndex";
import {
	BLOG_POSTS,
	BLOG_TAGS,
	type BlogPost,
	getPostUrl,
} from "../src/data/blog";

const asOf = Date.parse("2026-12-27T00:00:00Z");
const { picks, results } = createBlogIndex(BLOG_POSTS, asOf);
const byDate = BLOG_POSTS.filter(
	(post) => Date.parse(`${post.date} UTC`) <= asOf,
).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

function allPages(filters = defaults, list = results) {
	const { pages } = list(filters);
	return list({ ...filters, page: pages }).posts;
}

it("separates both series and the lead story from the article archive", () => {
	const articles = allPages();
	const issues = byDate.filter((post) => post.tags.includes(WEEKLY));
	expect(articles.some((post) => post.tags.includes(WEEKLY))).toBe(false);
	const index = createBlogIndex(BLOG_POSTS, asOf);
	expect(index.weekly).toEqual(issues);
	const modules = byDate.filter((post) => post.tags.includes(MODULE));
	expect(index.modules).toEqual(modules);
	expect(allPages({ ...defaults, tag: MODULE })).toEqual(modules);
	expect(index.results(defaults).options[0].total).toBe(articles.length);
	expect(allPages({ ...defaults, oldest: true })).toEqual(
		[...articles].reverse(),
	);
	expect(picks).toHaveLength(3);
	expect(picks.every((post) => !post.tags.includes(WEEKLY))).toBe(true);
	expect(articles).toContain(picks[1]);
	const combined = [picks[0], ...articles, ...issues, ...modules];
	expect(combined).toHaveLength(byDate.length);
	expect(new Set(combined.map(getPostUrl)).size).toBe(byDate.length);
});

it("accepts existing topic URLs and restores search, sort, and page", () => {
	for (const tag of BLOG_TAGS) {
		const url = new URL("https://example.org/blog#blog-grid");
		url.searchParams.set("category", tag);
		expect(readFilters(url).tag).toBe(tag);
		const selection = { tag, query: "Warp #149", oldest: true, page: 3 };
		expect(readFilters(updateUrl(url, selection))).toEqual(selection);
	}
	expect(
		readFilters(
			new URL("https://example.org/blog?category=module-of-the-week#blog-grid"),
		).tag,
	).toBe(MODULE);
});

it("finds reports by issue, author or topic and handles empty results", () => {
	const issue = results({
		...defaults,
		tag: WEEKLY,
		query: "mirela WARP #149",
	});
	expect(issue.posts.map((post) => post.slug)).toEqual([
		"this-week-in-effect-149",
	]);
	expect(
		results({ ...defaults, tag: MODULE, query: "eventlog" }).count,
	).toBeGreaterThan(0);
	expect(results({ ...defaults, tag: MODULE, query: "#149" }).count).toBe(0);
});

it("keeps stale page numbers in bounds", () => {
	const last = results({ ...defaults, tag: "All", page: 9999 });
	expect(last.page).toBe(last.pages);
	expect(last.posts.length).toBeGreaterThan(0);
});

it("keeps the numbered back issues available through the series and search", () => {
	const issues = byDate.filter((post) => post.tags.includes(WEEKLY));
	expect(allPages({ ...defaults, tag: WEEKLY })).toEqual(issues);
	expect(issues.map(storyTitle)).toEqual(issues.map((post) => post.title));
	expect(allPages({ ...defaults, query: "This Week in Effect" })).toEqual(
		expect.arrayContaining(issues),
	);
});

function artwork(post: BlogPost) {
	return renderToStaticMarkup(createElement(BlogArtwork, { post }));
}

// Fix the pin in historical fixtures so choosing a new story never requires updating tests.
const history = BLOG_POSTS.map((post) => ({
	...post,
	featured: post.slug === "astra-vs-the-boys",
}));
const december = createBlogIndex(history, asOf);

it("swaps the artwork and links with each automatic slot as posts are published", () => {
	const { picks } = december;
	const old = createBlogIndex(
		[...history].reverse(),
		Date.parse("2026-11-16T12:00:00Z"),
	);
	expect(old.picks.map((post) => post.slug)).toEqual([
		"astra-vs-the-boys",
		"releases/effect/40",
		"module-of-the-week/http-api",
	]);
	expect(artwork(old.picks[1])).toContain("v4.0");
	expect(artwork(old.picks[2])).toContain("HttpApi");
	expect(picks.map((post) => post.slug)).toEqual([
		"astra-vs-the-boys",
		"effect-ui",
		"module-of-the-week/event-log",
	]);
	expect(artwork(picks[1])).toContain(picks[1].logo);
	expect(getPostUrl(picks[2])).toContain("/module-of-the-week/event-log/");
	expect(artwork(picks[2])).not.toContain("HttpApi");
	expect(allPages(defaults, december.results)).toContain(old.picks[1]);
	expect(allPages({ ...defaults, tag: MODULE }, december.results)).toContain(
		old.picks[2],
	);
});

it("keeps the pin, skips prereleases, minor updates, future posts and weekly issues", () => {
	const release: BlogPost = {
		slug: "releases/effect/50",
		title: "Effect 5.0 (Release)",
		tags: ["Release"],
		date: "Dec 23, 2026",
		authors: [],
		excerpt: "",
		readingTime: "",
	};
	const module = {
		...release,
		slug: "module-of-the-week/rate-limiter",
		title: "Module of the Week - RateLimiter",
		tags: [MODULE],
	};
	const extras = [
		"Effect 5.1",
		"Effect v6 Beta",
		"Effect 6.0 RC",
		"Effect 6.0: The First Week",
		"Effect 5.0.1",
	].map((title) => ({ ...release, title, slug: title, date: "Dec 24, 2026" }));
	const product: BlogPost = {
		...release,
		title: "Effect Studio",
		slug: "studio",
		tags: ["Effect"],
		announcement: "product",
		date: "Dec 28, 2026",
	};
	const { picks } = december;
	const posts = [...history, ...extras, release, module, product];
	const current = createBlogIndex(posts, asOf);
	expect(current.picks).toEqual([picks[0], release, module]);
	expect(artwork(release)).toContain("v5.0");
	expect(artwork(module)).toContain("RateLimiter");
	expect(allPages(defaults, current.results)).toContain(picks[1]);
	expect(allPages({ ...defaults, tag: MODULE }, current.results)).toContain(
		picks[2],
	);
	const next = createBlogIndex(posts, Date.parse("2026-12-28T15:00:00Z"));
	expect(next.picks).toEqual([picks[0], product, module]);
	expect(artwork(product)).toContain(">ES<");
	expect(artwork(product)).not.toContain("effect-ui-symbol");
});

it("lets an editor change the pin without reusing the old artwork or duplicating a card", () => {
	const posts = BLOG_POSTS.map((post) => ({
		...post,
		featured: post.slug === "effect-ui",
	}));
	const next = createBlogIndex(posts, asOf);
	expect(next.picks.map((post) => post.slug)).toEqual([
		"effect-ui",
		"releases/effect/40",
		"module-of-the-week/event-log",
	]);
	expect(artwork(next.picks[0])).not.toContain("eb-count");
	expect(allPages(defaults, next.results).map((post) => post.slug)).toContain(
		"astra-vs-the-boys",
	);
});

it("appends ten more stories without moving the first ten", () => {
	const first = results(defaults).posts;
	const next = results({ ...defaults, page: 2 }).posts;
	expect(first).toHaveLength(10);
	expect(next).toHaveLength(20);
	expect(next.slice(0, 10)).toEqual(first);
	expect(new Set(next).size).toBe(20);
});

it("opens the Effect UI announcement locally with its original byline", () => {
	const post = BLOG_POSTS.find((item) => item.slug === "effect-ui");
	if (!post) throw new Error("Missing Effect UI post");
	expect(getPostUrl(post)).toBe("/blog/effect-ui");
	expect(post.authors.map((author) => author.name)).toEqual(["Devin Jameson"]);
});

it("features #150 on its publication date and keeps #149 in the archive", () => {
	const { weekly } = createBlogIndex(
		BLOG_POSTS,
		Date.parse("2026-12-28T00:00:00Z"),
	);
	expect(weekly).toHaveLength(150);
	expect(weekly.slice(0, 2).map(getPostUrl)).toEqual([
		"https://effect.website/blog/this-week-in-effect/150/",
		"https://effect.website/blog/this-week-in-effect/149/",
	]);
});
