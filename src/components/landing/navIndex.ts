import { BLOG_POSTS, getPostUrl } from "@/data/blog";
import { API_PACKAGES } from "./apiReferenceData";

// Loaded only when a visitor searches. These are the same URLs as the blog
// and reference pages, so new modules and posts are picked up automatically.
export const navIndex = [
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
