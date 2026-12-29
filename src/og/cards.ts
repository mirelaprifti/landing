import { createHash } from "node:crypto";
import { API_PACKAGES } from "../components/landing/apiReferenceData";
import { cardLabel, MODULE, WEEKLY } from "../components/landing/blogIndex";
import { moduleTitle } from "../components/landing/moduleOfTheWeek";
import { BLOG_POSTS, type BlogPost, getPostUrl } from "../data/blog";
import { EPISODES } from "../data/episodes";
import {
	CATEGORIES,
	CATEGORY_DISPLAY_NAMES,
	CATEGORY_SLUGS,
} from "../data/resources";

export type Artwork =
	| "mark"
	| "wave"
	| "layers"
	| "signal"
	| "weave"
	| "orbit"
	| "pages"
	| "number"
	| "module";

export type Card = {
	title: string;
	section?: string;
	detail?: string;
} & (
	| { art: "number"; number: string }
	| { art: Exclude<Artwork, "number">; number?: never }
);

// Short display copy for the standalone pages. Article, episode, package and
// category names below come from the same data that creates their pages.
const pages: Record<string, Card> = {
	index: { title: "Reliable TypeScript\nfor the AI era", art: "mark" },
	blog: { title: "Effect Blog", art: "pages" },
	enterprise: {
		title: "Build on Effect with the team behind it.",
		section: "Enterprise",
		art: "weave",
	},
	"adoption-partners/ziverge": {
		title: "Ziverge",
		section: "Adoption partner",
		art: "weave",
	},
	"effect-jobs": { title: "Effect Jobs", art: "layers" },
	"module-of-the-week": { title: "Module of\nthe Week", art: "module" },
	"brand-assets": { title: "Brand assets", art: "layers" },
	"community-resources": { title: "Community\nresources", art: "pages" },
	myths: { title: "Myths about Effect", art: "orbit" },
	merch: { title: "Effect Swag", art: "orbit" },
	events: { title: "Events", art: "weave" },
	"effect-days": { title: "Effect Days", art: "orbit" },
	"effect-days/about-livorno": {
		title: "About Livorno",
		section: "Effect Days",
		art: "wave",
	},
	"effect-days/code-of-conduct": {
		title: "Code of conduct",
		section: "Effect Days",
		art: "pages",
	},
	"effect-days/schedule": {
		title: "Conference schedule",
		section: "Effect Days 2026",
		art: "pages",
	},
	"effect-days/refund-policy": {
		title: "Ticket refund policy",
		section: "Effect Days",
		art: "pages",
	},
	launch: { title: "Effect 4.0", section: "Release", art: "layers" },
	v4: { title: "Bundle size", section: "Effect v4 Beta", art: "layers" },
	llms: { title: "Effect for LLMs", art: "layers" },
	podcast: { title: "Cause & Effect", section: "Podcast", art: "signal" },
	privacy: { title: "Privacy policy", art: "pages" },
	play: { title: "Playground", art: "module" },
	"docs/introduction": { title: "Introduction", section: "Docs", art: "pages" },
	"docs/v4/onboarding": {
		title: "Welcome to Effect",
		section: "Docs",
		art: "pages",
	},
	"docs/why-effect": { title: "Why Effect?", section: "Docs", art: "pages" },
	"docs/api/v3": {
		title: "API reference",
		section: "Docs · v3",
		art: "module",
	},
	"docs/api/v4": {
		title: "API reference",
		section: "Docs · v4",
		art: "module",
	},
};

export function blogCard(post: BlogPost): Card {
	const issue = post.tags.includes(WEEKLY) && post.title.match(/#(\d+)\b/)?.[1];
	if (issue)
		return {
			title: "This Week\nin Effect",
			number: issue,
			detail: post.date,
			art: "number",
		};
	const author = post.authors.length === 1 ? post.authors[0].name : undefined;
	const detail = [author, post.date].filter(Boolean).join("   /   ");
	const title = post.card?.title || post.title.replace(/ \(Release\)$/, "");
	if (post.tags.includes(MODULE)) {
		return {
			title: post.card?.title || moduleTitle(post),
			section: MODULE,
			detail,
			art: "module",
		};
	}
	const label = cardLabel(post);
	const section = ["Miscellaneous", "Effect"].includes(label) ? "Blog" : label;
	return {
		title,
		section,
		detail,
		art: post.tags.includes("Release") ? "layers" : "orbit",
	};
}

// Follow the local and published paths used by the blog index.
export function blogSlug(post: BlogPost) {
	if (post.hasLocalContent) return `blog/${post.slug}`;
	return new URL(getPostUrl(post), "https://effect.website").pathname.replace(
		/^\/|\/$/g,
		"",
	);
}

export const cards = new Map<string, Card>(Object.entries(pages));
for (const post of BLOG_POSTS) {
	if (!post.url || post.hasLocalContent)
		cards.set(blogSlug(post), blogCard(post));
}
for (const ep of EPISODES) {
	cards.set(`podcast/episodes/${ep.slug}`, {
		title: ep.title,
		section: `Cause & Effect  /  ${ep.number}`,
		detail: [ep.guest, ep.company].filter(Boolean).join("   /   "),
		art: "signal",
	});
}
for (const cat of CATEGORIES) {
	cards.set(`community-resources/${CATEGORY_SLUGS[cat]}`, {
		title: CATEGORY_DISPLAY_NAMES[cat],
		section: "Community resources",
		art: "pages",
	});
}
for (const pkg of API_PACKAGES) {
	// Share a package card across its API reference entries.
	cards.set(`docs/api/v3/${pkg.slug}`, {
		title: pkg.name,
		section: "API reference · v3",
		art: "module",
	});
}

export function previewFor(pathname: string) {
	let slug = pathname.replace(/^\/landing(?=\/|$)/, "").replace(/^\/|\/$/g, "");
	// Unlisted pages use the closest section's card, never a broken image.
	while (slug && !cards.has(slug))
		slug = slug.split("/").slice(0, -1).join("/");
	if (!slug) slug = "index";
	const card = cards.get(slug)!;
	const version = createHash("sha256")
		.update("print-v1")
		.update(JSON.stringify(card))
		.digest("hex")
		.slice(0, 10);
	const alt = [
		"Effect",
		card.section,
		card.title.replace(/\n/g, " "),
		card.number && `#${card.number}`,
		card.detail,
	]
		.filter(Boolean)
		.join(" · ");
	return { path: `/og/${slug}.png?v=${version}`, alt };
}
