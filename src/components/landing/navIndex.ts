import { BLOG_POSTS, getPostUrl } from "../../data/blog";
import { API_PACKAGES } from "./apiReferenceData";
import {
	coreConcepts,
	docsHref,
	guideSections,
	learningPath,
	referencePackages,
} from "./docsLinks";

// A guide can live in both the learning path and the topic sidebar.
const guides = new Map(
	[
		...learningPath,
		...coreConcepts,
		...guideSections.flatMap((group) => group.items),
	].map(({ slug, label }) => [slug, label]),
);

const guideKeywords: Record<string, string> = {
	services:
		"dependency injection dependencies Context.Service Effect.provideService",
	layers: "dependency injection dependencies Layer Effect.provide",
	retrying:
		"retry retries Effect.retry schedule scheduling policy exponential backoff",
	"timing-out": "timeout Effect.timeout",
	"basic-concurrency": "structured concurrency parallel Effect.all",
};

// Loaded only when a visitor searches. These are the same URLs as the blog
// and reference pages, so new modules and posts are picked up automatically.
export const navIndex = [
	...[...guides].map(([slug, label]) => ({
		label,
		href: docsHref(`/docs/${slug}`),
		section: "Docs · v4",
		keywords: guideKeywords[slug],
	})),
	...referencePackages.map((pkg) => ({
		label: pkg.name,
		href: pkg.href,
		section: "API · v4",
		keywords: pkg.label,
	})),
	...API_PACKAGES.flatMap((pkg) => [
		{ label: pkg.name, href: `/docs/api/v3/${pkg.slug}`, section: "API · v3" },
		...pkg.modules
			.filter((mod) => mod.name !== "index")
			.map(({ name, href }) => ({
				label: name,
				href,
				section: `${pkg.name} · v3`,
			})),
	]),
	...BLOG_POSTS.map((post) => ({
		label: post.title,
		href: getPostUrl(post),
		section: "Blog",
	})),
];
