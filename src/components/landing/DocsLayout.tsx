import type { ReactNode } from "react";
import type { EffectVersion } from "@/components/ui/VersionSwitch";
import { DocsFrame, DocsGroup } from "./DocsFrame";
import type { DocsSectionKey } from "./DocsSectionSwitch";
import { coreConcepts, docsHref, learningPath } from "./docsLinks";
export type { DocsSectionKey } from "./DocsSectionSwitch";

/**
 * Legacy article styles retained for /styleguide.
 * Extracted verbatim from the live v4 API reference on effect.website:
 * prose-sm on mobile, prose-base from md up, 15px paragraphs on a 24px
 * line, tight heading rhythm, neutral code chips, and dark bordered code
 * blocks (Shiki github-light/github-dark supplies token colors on the
 * live site). Links keep the site's fade-out underline.
 */
export const DOCS_ARTICLE_CLASS =
	"prose prose-zinc dark:prose-invert prose-sm md:prose-base max-w-4xl prose-headings:font-semibold prose-headings:tracking-tight prose-headings:mt-6 prose-headings:mb-3 prose-p:my-3 prose-p:text-[0.9375rem] prose-p:leading-6 prose-a:transition-colors prose-a:duration-200 prose-a:hover:decoration-transparent prose-ul:my-3 prose-ol:my-3 prose-li:my-1 prose-code:rounded prose-code:bg-zinc-200 prose-code:px-1 prose-code:py-0.5 prose-code:text-sm prose-code:text-zinc-700 prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-zinc-700 prose-pre:bg-zinc-900 dark:prose-code:bg-zinc-800 dark:prose-code:text-zinc-200";

type NavItem = { slug: string; label: string };
type NavSection = { title: string; items: NavItem[] };

const SIDEBARS: Record<DocsSectionKey, NavSection[]> = {
	docs: [
		{
			title: "Start here",
			items: [
				{ slug: "onboarding", label: "Welcome" },
				{ slug: "why-effect", label: "Why Effect?" },
			],
		},
		{ title: "Learning path", items: learningPath },
		{ title: "Core concepts", items: coreConcepts },
	],
	// Guides: the in-depth documentation; getting-started material lives
	// under Onboarding.
	guides: [
		{
			title: "Overview",
			items: [{ slug: "introduction", label: "Introduction" }],
		},
		{
			title: "Error management",
			items: [
				{ slug: "two-types-of-errors", label: "Two Types of Errors" },
				{ slug: "expected-errors", label: "Expected Errors" },
				{ slug: "unexpected-errors", label: "Unexpected Errors" },
				{ slug: "fallback", label: "Fallback" },
				{ slug: "matching", label: "Matching" },
				{ slug: "retrying", label: "Retrying" },
				{ slug: "timing-out", label: "Timing Out" },
				{ slug: "sandboxing", label: "Sandboxing" },
				{ slug: "error-accumulation", label: "Error Accumulation" },
			],
		},
		{
			title: "Concurrency",
			items: [
				{ slug: "basic-concurrency", label: "Basic Concurrency" },
				{ slug: "fibers", label: "Fibers" },
				{ slug: "deferred", label: "Deferred" },
				{ slug: "queue", label: "Queue" },
				{ slug: "pubsub", label: "PubSub" },
			],
		},
	],
	api: [
		{
			title: "API reference",
			items: [{ slug: "api/v4", label: "API Reference" }],
		},
	],
};

export function DocsLayout({
	activeSlug,
	section = "docs",
	version = "v4",
	versionHrefs,
	tocItems,
	children,
}: {
	activeSlug: string;
	section?: DocsSectionKey;
	/** Active docs version; v4 is the docs, v3 the archive. */
	version?: EffectVersion;
	/**
	 * This page's equivalent in each version. Omitted versions fall back to
	 * that version's API index (the guides have no v3 twin on this site).
	 */
	versionHrefs?: Partial<Record<EffectVersion, string>>;
	tocItems: { id: string; label: string }[];
	children: ReactNode;
}) {
	const hrefFor = (v: EffectVersion) =>
		docsHref(
			versionHrefs?.[v] ??
				(v === version ? `/docs/${activeSlug}` : `/docs/api/${v}`),
		);

	return (
		<DocsFrame
			section={section}
			version={version}
			versionHrefs={{ v4: hrefFor("v4"), v3: hrefFor("v3") }}
			tocItems={tocItems}
			sidebar={SIDEBARS[section].map((group) => (
				<DocsGroup key={group.title} title={group.title}>
					{group.items.map((item) => (
						<li key={item.slug}>
							<a
								href={docsHref(`/docs/${item.slug}`)}
								aria-current={item.slug === activeSlug ? "page" : undefined}
							>
								{item.label}
							</a>
						</li>
					))}
				</DocsGroup>
			))}
		>
			{children}
		</DocsFrame>
	);
}
