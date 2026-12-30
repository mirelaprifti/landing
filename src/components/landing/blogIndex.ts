import { BLOG_TAGS, type BlogPost, type BlogTag } from "../../data/blog";
import { moduleTitle } from "./moduleOfTheWeek";

export const WEEKLY = "This Week In Effect";
export const MODULE = "Module of the Week";
export const pageSize = 10;
const primaryTopics: BlogTag[] = ["All", WEEKLY, MODULE, "Release"];
export function topicName(tag: string) {
	if (tag === "All") return "Articles";
	if (tag === WEEKLY) return "This Week in Effect";
	if (tag === "Release") return "Releases";
	return tag;
}

export function storyTitle(post: BlogPost) {
	// A homepage headline can highlight a single item from a multi-story issue.
	if (post.tags.includes(WEEKLY)) return post.title;
	if (post.headline) return post.headline;
	if (post.tags.includes(MODULE)) return moduleTitle(post);
	return post.title.replace(/ \(Release\)$/, "");
}

function slug(value: string) {
	return value.toLowerCase().replace(/ & /g, "-and-").replaceAll(" ", "-");
}

export type Filters = {
	tag: BlogTag;
	query: string;
	oldest: boolean;
	page: number;
};

export const defaults: Filters = {
	tag: "All",
	query: "",
	oldest: false,
	page: 1,
};

export function readFilters(url: URL): Filters {
	const params = url.searchParams;
	const category = slug(params.get("category") ?? "");
	const page = Number(params.get("page"));
	return {
		tag:
			BLOG_TAGS.find(
				(tag) => category === slug(tag) || category === slug(topicName(tag)),
			) ?? "All",
		query: params.get("q") ?? "",
		oldest: params.get("sort") === "oldest",
		page: Number.isSafeInteger(page) && page > 0 ? page : 1,
	};
}

export function updateUrl(url: URL, { tag, query, oldest, page }: Filters) {
	const params = url.searchParams;
	if (tag !== "All") params.set("category", slug(tag));
	else params.delete("category");
	if (query.trim()) params.set("q", query.trim());
	else params.delete("q");
	if (oldest) params.set("sort", "oldest");
	else params.delete("sort");
	if (page > 1) params.set("page", String(page));
	else params.delete("page");
	url.hash = "";
	return url;
}

function normalize(text: string) {
	return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// A recap or a beta can mention a major version without announcing it.
export function majorVersion(post: BlogPost) {
	if (post.announcement === "major-release")
		return /\b(?:v)?(\d+\.0)\b/i.exec(post.title)?.[1];
	if (!post.tags.includes("Release")) return undefined;
	return /^Effect v?(\d+\.0)(?:\.0)?(?: \(Release\))?$/i.exec(post.title)?.[1];
}

export function announcement(post: BlogPost) {
	if (post.announcement) return post.announcement;
	if (majorVersion(post)) return "major-release";
	if (post.logo || post.tags.includes("Product")) return "product";
}

export function cardLabel(post: BlogPost) {
	if (post.card?.label) return post.card.label;
	if (post.tags.includes(MODULE)) return MODULE;
	const kind = announcement(post);
	if (kind === "product") return "Product";
	if (kind === "major-release") return "Release";
	return post.tags[0] ?? "Editorial";
}

function selectPicks(byDate: BlogPost[]) {
	const stories = byDate.filter((post) => !post.tags.includes(WEEKLY));
	const isModule = (post: BlogPost) =>
		post.tags.includes(MODULE) && post.slug !== "module-of-the-week";
	const editorial =
		stories.find((post) => post.featured) ??
		stories.find(
			(post) =>
				!isModule(post) &&
				!post.tags.includes("Release") &&
				!announcement(post),
		);
	const launch = stories.find(
		(post) => post !== editorial && !isModule(post) && announcement(post),
	);
	const guide = stories.find((post) => post !== editorial && isModule(post));
	// Fill an empty slot from the remaining stories without duplicating a post.
	return [...new Set([editorial, launch, guide, ...stories])]
		.filter((post): post is BlogPost => post !== undefined)
		.slice(0, 3);
}

export function publishedPosts(posts: readonly BlogPost[], asOf: number) {
	const publishedAt = (post: BlogPost) => Date.parse(`${post.date} UTC`);
	return posts
		.filter((post) => publishedAt(post) <= asOf)
		.sort((a, b) => publishedAt(b) - publishedAt(a));
}

// Astro passes the same publication cutoff to the static page and hydration.
export function createBlogIndex(posts: readonly BlogPost[], asOf: number) {
	const byDate = publishedPosts(posts, asOf);
	const picks = selectPicks(byDate);
	const index = byDate.map((post) => ({
		post,
		text: normalize(
			[
				post.title,
				post.excerpt,
				post.headline,
				post.card?.title,
				post.card?.description,
				post.packageName,
				post.date,
				...post.tags.map(topicName),
				...post.authors.map((author) => author.name),
				...(post.highlights ?? []),
			].join(" "),
		),
	}));

	const weekly = byDate.filter((post) => post.tags.includes(WEEKLY));
	const modules = byDate.filter((post) => post.tags.includes(MODULE));
	// Both series remain searchable and available through their topic filters.
	const articles = index.filter(
		({ post }) => !post.tags.includes(WEEKLY) && !post.tags.includes(MODULE),
	);
	const mainList = articles.filter(({ post }) => post !== picks[0]);
	function countsFor(entries: typeof index) {
		const totals = new Map<string, number>();
		for (const { post } of entries) {
			for (const topic of post.tags)
				totals.set(topic, (totals.get(topic) ?? 0) + 1);
		}
		return (topic: string) => totals.get(topic) ?? 0;
	}
	const totalFor = countsFor(index);
	const topics = [
		...primaryTopics,
		...BLOG_TAGS.filter(
			(tag) => !primaryTopics.includes(tag) && totalFor(tag) > 0,
		).sort((a, b) => totalFor(b) - totalFor(a)),
	];

	function results({ tag, query, oldest, page }: Filters) {
		const search = normalize(query.trim());
		const terms = search.split(/\s+/);
		const matches = search
			? index.filter(({ text }) => terms.every((term) => text.includes(term)))
			: index;
		const countFor = search ? countsFor(matches) : totalFor;
		const options = topics.map((topic) => ({
			topic,
			label: topicName(topic),
			total:
				topic === "All"
					? search
						? matches.length
						: mainList.length
					: countFor(topic),
		}));
		const hits =
			tag === "All"
				? search
					? matches
					: mainList
				: matches.filter(({ post }) => post.tags.includes(tag));
		const ordered = oldest ? [...hits].reverse() : hits;
		const pages = Math.max(1, Math.ceil(hits.length / pageSize));
		const current = Math.min(page, pages);

		return {
			options,
			posts: ordered.slice(0, current * pageSize).map(({ post }) => post),
			count: hits.length,
			page: current,
			pages,
		};
	}

	return { picks, results, weekly, modules };
}
