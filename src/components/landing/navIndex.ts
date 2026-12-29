import { BLOG_POSTS, getPostUrl } from "@/data/blog";
import {
	coreConcepts,
	docsHref,
	learningPath,
	referencePackages,
} from "./docsLinks";
import { API_PACKAGES } from "./apiReferenceData";

// Loaded only when a visitor searches. These are the same URLs as the blog
// and reference pages, so new modules and posts are picked up automatically.
export const navIndex = [
	...[...learningPath, ...coreConcepts].map(({ slug, label }) => ({
		label,
		href: docsHref(`/docs/${slug}`),
		section: "Docs · v4",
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
