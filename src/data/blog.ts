export interface BlogAuthor {
	name: string;
	title: string;
	avatar: string;
	url: string;
}

export interface CommunityPick {
	title: string;
	/** Creator as credited in the issue. */
	by: string;
	kind: "Library" | "Tutorial" | "Article" | "Post" | "Tool" | "Video";
	url: string;
	/** What it is, in a few words. */
	note: string;
	/** Big enough to lead across issues (e.g. a major library adopting Effect). */
	top?: boolean;
	/** Picture: the creator's GitHub avatar (person or org), shown square. */
	image?: string;
}

export interface BlogPost {
	slug: string;
	title: string;
	excerpt: string;
	date: string;
	readingTime: string;
	tags: string[];
	authors: BlogAuthor[];
	/** Pin one non-weekly story in the blog’s first slot. */
	featured?: boolean;
	/** Optional for launches without a logo or a standard Effect x.0 release title. */
	announcement?: "product" | "major-release";
	/** Optional editorial overrides. New posts get copy and artwork automatically. */
	card?: {
		title?: string;
		description?: string;
		label?: string;
		art?: "audit" | "sync";
	};
	coverImage?: string;
	/** If true, this post has local content and should be rendered on this site */
	hasLocalContent?: boolean;
	/** Package the featured module lives in (Module of the Week posts) */
	packageName?: string;
	/** Companion YouTube video (Module of the Week posts) */
	video?: { youtubeId: string; duration: string };
	/** Two to four scannable takeaways, shown as chips on the homepage */
	highlights?: string[];
	/** The news in one line, used as the homepage card title */
	headline?: string;
	/** A few verbatim lines of code from the post, shown cropped on the homepage */
	snippet?: string;
	/**
	 * Community picks from This Week in Effect, most relevant first. Curated
	 * from the issue's "Community Highlights"; the homepage shows the top few.
	 */
	community?: CommunityPick[];
	/** Where the post lives when it isn't an effect.website blog post. */
	url?: string;
	/** A launch's own mark (white SVG), shown beside its homepage title. */
	logo?: string;
	/** Things people already built on it (launches), as proof it matters. */
	builds?: { title: string; by: string; url: string }[];
}

/**
 * Returns the URL for a blog post.
 * - Posts with `hasLocalContent` link to the local route.
 * - "This Week In Effect" posts link to effect.website's numbered paths
 *   (e.g. /blog/this-week-in-effect/128/); the old date-based paths 404
 *   for new issues.
 * - All other posts link to effect.website using the slug directly.
 */
export function getPostUrl(post: BlogPost): string {
	if (post.url) return post.url;
	if (post.hasLocalContent) {
		return `/blog/${post.slug}`;
	}

	const issue = post.slug.match(/^this-week-in-effect-(\d+)$/)?.[1];
	if (issue && post.tags.includes("This Week In Effect")) {
		return `https://effect.website/blog/this-week-in-effect/${issue}/`;
	}

	return `https://effect.website/blog/${post.slug}/`;
}

export const AUTHORS: Record<string, BlogAuthor> = {
	devin: {
		name: "Devin Jameson",
		title: "Core Maintainer",
		avatar: "/authors/devin_jameson.png",
		url: "https://x.com/devinjameson",
	},
	michael: {
		name: "Michael Arnaldi",
		title: "BDFL",
		avatar: "/authors/michael_arnaldi.png",
		url: "https://github.com/mikearnaldi",
	},
	mirela: {
		name: "Mirela Prifti",
		title: "Community Manager",
		avatar: "/authors/mirela_prifti.png",
		url: "https://twitter.com/MirelaPriftix",
	},
	davide: {
		name: "Davide Scognamiglio",
		title: "Project Manager",
		avatar: "/authors/davide_scognamiglio.png",
		url: "https://twitter.com/DadeSkoTV",
	},
	maxwell: {
		name: "Maxwell Brown",
		title: "Effect Core Contributor",
		avatar: "/authors/maxwell_brown.png",
		url: "https://github.com/IMax153",
	},
	tim: {
		name: "Tim Smart",
		title: "Founding Engineer",
		avatar: "/authors/tim_smart.png",
		url: "https://github.com/tim-smart",
	},
	giulio: {
		name: "Giulio Canti",
		title: "Founding Engineer",
		avatar: "/authors/giulio_canti.png",
		url: "https://github.com/gcanti",
	},
};

export const BLOG_TAGS = [
	"All",
	"Cause & Effect",
	"Effect",
	"Effect Playground",
	"Effect Schema",
	"Effect Website",
	"Miscellaneous",
	"Module of the Week",
	"Release",
	"This Week In Effect",
	"TypeScript",
	"V4 Updates",
] as const;

export type BlogTag = (typeof BLOG_TAGS)[number];

// Tag color mapping -- distinct hues per category for visual scanning
export const TAG_COLORS: Record<string, string> = {
	Release: "#22c55e", // green
	Effect: "#e4e4e7", // blue
	"This Week In Effect": "#7dd3fc", // sky-400 (WCAG AA)
	"Module of the Week": "#2dd4bf", // teal-400
	"Cause & Effect": "#f472b6", // pink
	"Effect Schema": "#06b6d4", // cyan
	"Effect Playground": "#67e8f9", // sky-300 (differentiate from TWIE)
	"Effect Website": "#fb923c", // orange
	TypeScript: "#3b82f6", // blue
	Miscellaneous: "#94a3b8", // slate
};

export function getTagColor(tag: string): string {
	return TAG_COLORS[tag] ?? "#a1a1aa"; // zinc-400 fallback (WCAG AA)
}

export const BLOG_POSTS: BlogPost[] = [
	{
		slug: "effect-v4-beta",
		title: "Effect v4 Beta",
		excerpt:
			"After years of experimentation, community feedback, and iteration, Effect v4 is officially in beta. This is, by far, the most ambitious set of changes we have ever made to Effect and its ecosystem, and we're excited to get it into your hands.",
		date: "Feb 18, 2026",
		readingTime: "8 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.maxwell],
		coverImage: "/assets/images/featured-post.png",
		hasLocalContent: true,
	},
	{
		slug: "effect-ui",
		featured: true,
		hasLocalContent: true,
		title: "Introducing Effect UI",
		excerpt:
			"Build web, terminal, and native interfaces with one component model.",
		date: "Nov 27, 2026",
		readingTime: "5 min read",
		tags: ["Effect"],
		authors: [AUTHORS.devin],
		logo: "/assets/effect-ui/effect-ui-symbol-white.svg",
		// From This Week in Effect #146, Community Highlights
		builds: [
			{
				title: "Native mobile views",
				by: "Nathan Walker",
				url: "https://twitter.com/wwwalkerrun/status/2126392481482956972",
			},
			{
				title: "SwiftUI controls",
				by: "Tanvesh Sarve",
				url: "https://twitter.com/Sarve___tanvesh/status/2126704115439055308",
			},
			{
				title: "A video engine",
				by: "Federico Minaya",
				url: "https://twitter.com/fedeminaya/status/2127242291026780437",
			},
			{
				title: "An OBS stream switcher",
				by: "Devin Jameson",
				url: "https://github.com/devinjameson/stream-switcher",
			},
		],
	},
	{
		slug: "releases/effect/42",
		title: "Effect 4.2 (Release)",
		excerpt:
			"Batch SQL queries, reuse path filters, and let MCP tools ask for missing input.",
		date: "Nov 26, 2026",
		readingTime: "",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "devin-jameson-joins-effect",
		title: "Devin Jameson Joins Effect",
		excerpt:
			"The creator of Foldkit joins the core team and brings the project to Effect.",
		date: "Nov 19, 2026",
		readingTime: "",
		tags: ["Effect"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "releases/effect/41",
		title: "Effect 4.1",
		excerpt:
			"Effect 4.1 has been released! It adds the effect/crypto modules, a Glob module, streaming CSV, and Problem Details for HttpApi.",
		date: "Oct 20, 2026",
		readingTime: "",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
		highlights: [
			"effect/crypto",
			"Glob",
			"Streaming CSV",
			"HttpApi Problem Details",
		],
		headline: "Effect 4.1: crypto, Glob, and streaming CSV",
		snippet: `import { Effect, FileSystem, Glob } from "effect"

const sources = Glob.make("src/**/*.{ts,tsx}")

Glob.match(sources, "src/ui/Button.tsx") // => true
Glob.match(sources, "src/.cache/index.ts") // => false`,
	},
	{
		slug: "effect-4-first-week",
		title: "Effect 4.0: The First Week",
		excerpt:
			"The team looks back at two patch releases and a mistake in the first week of v4.",
		date: "Oct 8, 2026",
		readingTime: "",
		tags: ["Release", "Effect"],
		authors: [],
	},
	{
		slug: "effect-v4-rc-september-recap",
		title: "Effect v4 RC: September 2026 Updates",
		excerpt:
			"Runtime performance and correctness work in the final weeks before the stable release.",
		date: "Oct 1, 2026",
		readingTime: "",
		tags: ["V4 Updates"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "releases/effect/40",
		title: "Effect 4.0",
		excerpt:
			"Smaller bundles, zero dependencies in the core package, and long‑term support.",
		date: "Sep 30, 2026",
		readingTime: "",
		tags: ["Release", "Effect"],
		authors: [],
		highlights: ["Dependency-free core", "Long-term support"],
	},
	{
		slug: "astra-vs-the-boys",
		card: {
			title: "One bug, 207 pull requests",
			description:
				"Michael Arnaldi on how a Queue bug turned into a three-day, AI-assisted audit of Effect.",
			label: "Engineering",
			art: "audit",
		},
		title: "Astra vs. The Boys: A Tale of 200 PRs",
		excerpt:
			"One Queue bug led to an AI-assisted audit and 207 pull requests in three days.",
		date: "Sep 7, 2026",
		readingTime: "",
		tags: ["Effect"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "effect-v4-rc-august-recap",
		title: "Effect v4 RC: August 2026 Updates",
		excerpt:
			"The release candidate adds a PostgreSQL client and removes external dependencies from the core.",
		date: "Aug 31, 2026",
		readingTime: "",
		tags: ["V4 Updates"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "releases/effect/40-rc",
		title: "We think this is it ...",
		excerpt:
			"The first release candidate is ready for testing in real projects.",
		date: "Aug 12, 2026",
		readingTime: "",
		tags: ["Release", "Effect"],
		authors: [],
	},
	{
		slug: "effect-v4beta-july-recap",
		title: "Effect v4 Beta: July 2026 Updates",
		excerpt:
			"A new Graph module, support for Deno, and changes to Schedule in the July beta.",
		date: "Jul 31, 2026",
		readingTime: "",
		tags: ["V4 Updates"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "effect-v4beta-june-recap",
		title: "Effect v4 Beta: June Updates",
		excerpt:
			"The June beta adds adaptive rate limiting and improves Schema and OpenTelemetry.",
		date: "Jun 30, 2026",
		readingTime: "",
		tags: ["V4 Updates"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "effect-v4beta-launch-to-may-recap",
		title: "Effect v4 Beta: February–May Recap",
		excerpt:
			"A tour of the new runtime, smaller bundles, IndexedDB support, and durable workflows.",
		date: "May 28, 2026",
		readingTime: "",
		tags: ["V4 Updates"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "the-one-weird-git-trick-that-makes-coding-agents-more-effect-ive",
		title: "The One Weird Git Trick That Makes Coding Agents More Effect-ive",
		excerpt:
			"Use git subtree to give coding agents local access to your dependencies’ source code.",
		date: "May 11, 2026",
		readingTime: "",
		tags: ["Effect"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "effect-3-20-security-update",
		title: "Effect 3.20 Security Update",
		excerpt:
			"What the 3.20 update means for projects using Clerk and libraries built on AsyncLocalStorage.",
		date: "Mar 20, 2026",
		readingTime: "",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "module-of-the-week/event-log",
		card: {
			description:
				"What happens when two devices edit the same record offline?",
			art: "sync",
		},
		title: "Module of the Week - EventLog",
		excerpt:
			"Record typed events on each device, sync them through an end-to-end encrypted server, and settle conflicting edits per event or per field.",
		date: "Nov 23, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [AUTHORS.maxwell],
		packageName: "effect/eventlog",
		video: { youtubeId: "mZENB_CjK5M", duration: "20:54" },
		headline: "Offline-first sync with EventLog",
		snippet: `import { Schema } from "effect"
import { EventGroup } from "effect/eventlog"

export const VaultEvents = EventGroup.empty
  .add({
    tag: "IdeaLogged",
    // Events with the same primaryKey belong to the same vault entry
    primaryKey: (payload) => payload.slug,
    // Validates the payload and encodes it to bytes for storage and sync
    payload: Schema.Struct({
      slug: Schema.String,
      pitch: Schema.String,
    }),
  })
  .add({
    tag: "NerdSniped",
    primaryKey: (payload) => payload.slug,`,
	},
	{
		slug: "module-of-the-week/http-api",
		title: "Module of the Week - HttpApi",
		excerpt:
			"Define an HTTP API once and use the same schemas to build a typed client, a server, and API documentation.",
		date: "Nov 16, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [AUTHORS.maxwell],
		packageName: "effect/http-api",
		video: { youtubeId: "xB3YKYwoqxM", duration: "57:37" },
	},
	{
		slug: "module-of-the-week/cluster-workflow",
		title: "Module of the Week - Cluster workflows, Part 5",
		excerpt:
			"The last part of the Cluster series: durable workflows that save results with activities, replay without redoing work, and wait without tying up a runner.",
		date: "Nov 9, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [AUTHORS.maxwell],
		packageName: "effect/workflow",
		video: { youtubeId: "fM5FDXIjlaY", duration: "28:58" },
		headline: "Durable workflows on Effect Cluster",
		snippet: `import { Activity } from "effect/workflow"

const joke = yield* Activity.make({
  name: "WriteJoke",
  success: Schema.String,
  error: JokeError,
  execute: Effect.gen(function* () {`,
	},
	{
		slug: "module-of-the-week/cluster-idempotency",
		title: "Module of the Week - Cluster idempotency, Part 4",
		excerpt:
			"Idempotency keys and the dual-write problem: making sure a message that gets retried only takes effect once.",
		date: "Oct 19, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [AUTHORS.maxwell],
		packageName: "effect/cluster",
		video: { youtubeId: "fNpJ63QjK-k", duration: "22:46" },
	},
	{
		slug: "module-of-the-week/cluster-delivery",
		title: "Module of the Week - Cluster delivery, Part 3",
		excerpt:
			"We cover at-most-once and at-least-once delivery, then use persisted messages so an entity keeps its messages when a runner crashes.",
		date: "Oct 12, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [],
		packageName: "effect/cluster",
		video: { youtubeId: "MQnQ87Nv0gU", duration: "28:36" },
	},
	{
		slug: "module-of-the-week/cluster-messaging",
		title: "Module of the Week - Cluster messaging, Part 2",
		excerpt:
			"We write our first entity, then follow one of its messages across a cluster to see how runners agree on who owns what.",
		date: "Oct 5, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [],
		packageName: "effect/cluster",
		video: { youtubeId: "9QDcO50YriA", duration: "1:09:59" },
	},
	{
		slug: "module-of-the-week/cluster-actors",
		title: "Module of the Week - Cluster actors, Part 1",
		excerpt:
			"The first in a series on Effect Cluster. We look at the actor model and how a cluster is laid out.",
		date: "Sep 28, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [],
		packageName: "effect/cluster",
		video: { youtubeId: "TB145FAQnDM", duration: "1:16:04" },
	},
	{
		slug: "module-of-the-week/rcmap",
		title: "Module of the Week - RcMap",
		excerpt:
			"Learn how RcMap uses reference counting to share scoped resources by key across consumers, with automatic cleanup, idle time to live, and capacity limits.",
		date: "Sep 21, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [],
		packageName: "effect",
		video: { youtubeId: "Ia0wCjZ4gXQ", duration: "1:16:07" },
	},
	{
		slug: "module-of-the-week/persisted-queue",
		title: "Module of the Week - PersistedQueue",
		excerpt:
			"Learn how Effect's PersistedQueue handles background jobs, multiple workers, locking, and retries.",
		date: "Sep 16, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [],
		packageName: "effect/unstable/persistence",
		video: { youtubeId: "Fzmdn4wWGpU", duration: "38:54" },
	},
	{
		slug: "module-of-the-week",
		title: "Introducing Module of the Week",
		excerpt:
			"Maxwell Brown introduces a series on the lesser-known modules in Effect.",
		date: "Sep 15, 2026",
		readingTime: "",
		tags: ["Module of the Week"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "this-week-in-effect-150",
		headline: "Spy and MCP Apps in Effect 4.2.2",
		title: "This Week in Effect #150",
		excerpt:
			"Effect 4.2.2 adds Spy and MCP Apps. Plus, how to test AI-generated code.",
		date: "Dec 28, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-149",
		headline: "How Warp scales with Effect",
		title: "This Week in Effect #149",
		excerpt:
			"How Warp scales with Effect, faster Schema construction, and a Linux system that boots in the browser.",
		date: "Dec 21, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-148",
		headline: "Effect Days in Livorno and Corte",
		title: "This Week in Effect #148",
		excerpt:
			"Highlights from Effect Days in Livorno, a look at Corte’s film studio, and new RPC and MCP options.",
		date: "Dec 14, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-147",
		headline: "Effect 4.2 and a look at Effect UI",
		title: "This Week in Effect #147",
		excerpt:
			"Effect 4.2 ships with Effect UI. Explore the new frontend library and see what’s coming for OAuth.",
		date: "Dec 7, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-146",
		title: "This Week in Effect #146",
		excerpt:
			"Effect UI launches, carrying on from Foldkit. Plus Effect 4.1.6 and 4.1.7, Module of the Week on EventLog, and three new Effect Days speakers.",
		date: "Nov 30, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
		highlights: [
			"Effect UI launches",
			"Effect 4.1.6 and 4.1.7 ship",
			"Module of the Week: EventLog",
			"Kyle Mistele, Joel Hooks and Julia Ortiz join Effect Days",
			"Warp sponsors Effect Days",
		],
		headline: "Effect UI launches",
		// Chad (Tim Smart) is left out: it's from the Effect team, not the community
		community: [
			{
				title: "nativescript-effect-ui",
				image: "https://github.com/NathanWalker.png?size=96",
				by: "Nathan Walker",
				kind: "Library",
				url: "https://twitter.com/wwwalkerrun/status/2126392481482956972",
				note: "Effect UI views on native mobile and desktop",
				top: true,
			},
			{
				title: "State machines that run anywhere",
				image: "https://github.com/SandroMaglione.png?size=96",
				by: "Sandro Maglione",
				kind: "Post",
				url: "https://twitter.com/SandroMaglione/status/2124978765289955342",
				note: "A first look at one Effect model for state machines, on any runtime",
			},
			{
				title: "An MCP server for Zurich's charts",
				image: "https://github.com/StatistikStadtZuerich.png?size=96",
				by: "Statistik Stadt Zürich",
				kind: "Tool",
				url: "https://github.com/StatistikStadtZuerich/sszvis/tree/master/apps/mcp-server",
				note: "The City of Zurich's statistics office prototypes one on Effect's McpServer",
			},
			{
				title: "stream-switcher",
				image: "https://github.com/devinjameson.png?size=96",
				by: "Devin Jameson",
				kind: "Tool",
				url: "https://github.com/devinjameson/stream-switcher",
				note: "An OBS stream switcher built in Effect UI",
			},
			{
				title: "EffectViz 4.0",
				image: "https://github.com/topheman.png?size=96",
				by: "topheman",
				kind: "Tool",
				url: "https://github.com/topheman/effect-viz/releases/tag/v4.0.0",
				note: "The Effect runtime visualizer, now on Effect 4",
			},
			{
				title: "Qadi",
				image: "https://github.com/leaderiop.png?size=96",
				by: "leaderiop",
				kind: "Library",
				url: "https://github.com/leaderiop/qadi",
				note: "Effect-native authorization for TypeScript",
			},
		],
	},
	{
		slug: "this-week-in-effect-145",
		title: "This Week in Effect #145",
		excerpt:
			"Devin Jameson brings Foldkit to Effect, HttpApi gets a closer look, and Effect 4.1.5 ships.",
		date: "Nov 23, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-144",
		title: "This Week in Effect #144",
		excerpt:
			"The 4.1.3 and 4.1.4 patches, the final Cluster post on Workflows, and two new Effect Days speakers.",
		date: "Nov 16, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
		highlights: [
			"Effect 4.1.3 and 4.1.4 ship",
			"Cluster, Part 5: durable workflows",
			"Julius Marminge joins Effect Days",
			"Devin Jameson to talk Foldkit",
			"Ziverge sponsors Effect Days",
		],
		headline: "4.1.4 ships, and two new Effect Days speakers",
		community: [
			{
				title: "Effect by Example",
				image: "https://github.com/bearing-ward.png?size=96",
				by: "bearing-ward",
				kind: "Tutorial",
				url: "https://bearing-ward.github.io/effectbyexample/",
				note: "Learn Effect one runnable example at a time",
			},
			{
				title: "ai-effect",
				image: "https://github.com/fdarian.png?size=96",
				by: "fdarian",
				kind: "Library",
				url: "https://ai-effect.fdarian.com/",
				note: "The Vercel AI SDK, returning Effect values with typed errors",
			},
			{
				title: "effect-cqrs",
				image: "https://github.com/davidnussio.png?size=96",
				by: "davidnussio",
				kind: "Library",
				url: "https://github.com/davidnussio/effect-cqrs",
				note: "CQRS and event sourcing for Effect 4",
			},
			{
				title: "better-auth-effect-adapter",
				image: "https://github.com/alex-golubev.png?size=96",
				by: "alex-golubev",
				kind: "Library",
				url: "https://github.com/alex-golubev/better-auth-effect-adapter",
				note: "Run Better Auth on your app's own SqlClient pool",
			},
		],
	},
	{
		slug: "this-week-in-effect-143",
		title: "This Week in Effect #143",
		excerpt:
			"Effect LSP gains 16 rules, and v4 adds an exact Rational type plus OpenRPC doc generation.",
		date: "Nov 9, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
		highlights: ["16 new LSP rules", "Rational type", "OpenRPC docs"],
		community: [
			{
				title: "TanStack AI ships a first-party Effect adapter",
				image: "https://github.com/TanStack.png?size=96",
				by: "TanStack",
				kind: "Post",
				url: "https://twitter.com/tan_stack/status/2118772095140368631",
				note: "TanStack AI and Effect 4, officially",
				top: true,
			},
			{
				title: "Poor Man's Effect-like DI",
				by: "Max Khramtsov",
				kind: "Article",
				url: "https://dev.to/khraks_mamtsov/poor-mans-effect-like-di-l80",
				note: "Effect-style dependency injection, explained from scratch",
			},
		],
	},
	{
		slug: "this-week-in-effect-142",
		title: "This Week in Effect #142",
		excerpt:
			"Effect 4.1 is out, the LSP gets faster, and Effect Days 2026 is sold out.",
		date: "Nov 2, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
		highlights: ["Effect 4.1", "Faster LSP", "Effect Days sold out"],
		community: [
			{
				title: "Effect Kit",
				by: "Effect Kit",
				kind: "Library",
				url: "https://effectkit.dev/",
				note: "Infrastructure as Effect services, with swappable Layers",
				top: true,
				image: "https://github.com/effect-kit.png?size=96",
			},
			{
				title: "Domain-driven design for Effect",
				by: "sam",
				kind: "Tool",
				url: "https://alchemy.run/domain",
				note: "Commands, aggregates and events, from tests to Cloudflare",
				top: true,
				image: "https://github.com/alchemy-run.png?size=96",
			},
		],
	},
	{
		slug: "this-week-in-effect-141",
		title: "This Week in Effect #141",
		excerpt:
			"The Cluster idempotency lesson, EventLog work, a native McpClient in v4, and Effect Miami speakers.",
		date: "Oct 23, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
		highlights: [
			"Cluster idempotency",
			"Native McpClient",
			"Effect Miami speakers",
		],
		community: [
			{
				title: "effect-api-query",
				by: "ueberBrot",
				kind: "Library",
				url: "https://github.com/ueberBrot/effect-api-query",
				note: "Typed TanStack Query options from Effect RPC and HTTP API contracts",
				image: "https://github.com/ueberBrot.png?size=96",
			},
			{
				title: "effect-mongodb",
				by: "doubleloop-io",
				kind: "Library",
				url: "https://github.com/doubleloop-io/effect-mongodb",
				note: "MongoDB on Effect, now with Effect v4 support",
				image: "https://github.com/doubleloop-io.png?size=96",
			},
		],
	},
	{
		slug: "this-week-in-effect-140",
		title: "This Week in Effect #140",
		excerpt:
			"Delivery guarantees in Cluster, a milestone for weekly downloads, and the next Miami meetup.",
		date: "Oct 16, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-139",
		title: "This Week in Effect #139",
		excerpt:
			"How Cluster routes messages, plus the first two patches for Effect 4.0.",
		date: "Oct 9, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-138",
		title: "This Week in Effect #138",
		excerpt:
			"The team ships Effect 4.0 live in San Francisco and explores the actor model in Cluster.",
		date: "Oct 2, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-137",
		title: "This Week in Effect #137",
		excerpt:
			"Sharing resources with RcMap and improving runtime performance ahead of the v4 release.",
		date: "Sep 25, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-136",
		title: "This Week in Effect #136",
		excerpt:
			"Maxwell Brown introduces PersistedQueue and the community shares how it builds agents with Effect and Alchemy.",
		date: "Sep 18, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-135",
		title: "This Week in Effect #135",
		excerpt:
			"An AI-assisted audit produces 207 pull requests in three days. Ziverge hosts its first Effect workshop.",
		date: "Sep 11, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-134",
		title: "This Week in Effect #134",
		excerpt:
			"Kit Langton tries Astra on the Effect codebase, plus news from the New York and San Francisco meetups.",
		date: "Sep 4, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-133",
		title: "This Week in Effect #133",
		excerpt:
			"The v4 core drops its last external dependencies and gains a native PostgreSQL client.",
		date: "Aug 28, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-132",
		title: "This Week in Effect #132",
		excerpt:
			"New selectors for Match, backpressure in RPC streams, and a look at server rendering in Foldkit.",
		date: "Aug 21, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-131",
		title: "This Week in Effect #131",
		excerpt:
			"The first v4 release candidate, a migration guide for agents, and the return of Effect Days.",
		date: "Aug 14, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-130",
		title: "This Week in Effect #130",
		excerpt:
			"John De Goes on AI and programming primitives, plus new lint rules for Effect projects.",
		date: "Aug 7, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-129",
		title: "This Week in Effect #129",
		excerpt:
			"Ziverge joins as an adoption partner. Talks from Miami cover state machines, NestJS, and agent runtimes.",
		date: "Jul 31, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-128",
		title: "This Week in Effect #128",
		excerpt:
			"Effect v4 Beta progress: Cron hardening, fiber runtime fixes, and new core APIs. A brand-new website rebuild, and Devin Jameson on Foldkit on the Cause & Effect podcast.",
		date: "Jul 24, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
		hasLocalContent: true,
	},
	{
		slug: "this-week-in-effect-127",
		title: "This Week in Effect #127",
		excerpt:
			"The v4 codebase moves into the main repository and Kit Langton shares his tools for coding agents.",
		date: "Jul 17, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-126",
		title: "This Week in Effect #126",
		excerpt:
			"A beginner’s introduction from Code and Stuff and a mention on the Next Token Show.",
		date: "Jul 10, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-125",
		title: "This Week in Effect #125",
		excerpt:
			"A look at two projects built with Effect, X Live Studio and Peter Steinberger’s Birdclaw.",
		date: "Jul 3, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-124",
		title: "This Week in Effect #124",
		excerpt:
			"Two Miami meetups and Mattia Manzati’s approach to improving agent-generated code.",
		date: "Jun 26, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-123",
		title: "This Week in Effect #123",
		excerpt:
			"Kit Langton on adopting Effect at OpenCode and a production guide to services and layers.",
		date: "Jun 19, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-122",
		title: "This Week in Effect #122",
		excerpt:
			"Highlights from Miami and Milan, plus work on tree shaking, Schema, and Entity reliability.",
		date: "Jun 12, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-121",
		title: "This Week in Effect #121",
		excerpt:
			"Dax discusses OpenCode in Miami. The v4 beta gains observability and SQL improvements.",
		date: "Jun 5, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-120",
		title: "This Week in Effect #120",
		excerpt:
			"News from the Vienna and Miami meetups and a new weekly download milestone.",
		date: "May 29, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-119",
		title: "This Week in Effect #119",
		excerpt:
			"Foldkit on Office Hours, a new crypto service, and updates to Stream.",
		date: "May 22, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-118",
		title: "This Week in Effect #118",
		excerpt:
			"OpenCode adopts Effect HttpApi and the Milan community announces its next meetup.",
		date: "May 15, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-117",
		title: "This Week in Effect #117",
		excerpt:
			"Highlights from AI Engineer Europe and plans for the next Miami meetup.",
		date: "May 8, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-116",
		title: "This Week in Effect #116",
		excerpt:
			"Drizzle adds support for Effect v4 and the Alchemy team demos v2 on Office Hours.",
		date: "May 1, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-115",
		title: "This Week in Effect #115",
		excerpt:
			"Building Clanka with Effect and an invitation to the Vienna meetup.",
		date: "Apr 24, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-114",
		title: "This Week in Effect #114",
		excerpt:
			"Tim Smart introduces effect-genserver as Effect passes ten million downloads a week.",
		date: "Apr 17, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-113",
		title: "This Week in Effect #113",
		excerpt:
			"ServiceMap becomes Context, plus a look at agent workflows at AI Engineer Europe.",
		date: "Apr 10, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-112",
		title: "This Week in Effect #112",
		excerpt: "IndexedDB and a redesigned Schema API arrive in the v4 beta.",
		date: "Apr 3, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-111",
		title: "This Week in Effect #111",
		excerpt:
			"How Fiberplane and Supermemory use Effect, plus a code review on Office Hours.",
		date: "Mar 27, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-110",
		title: "This Week in Effect #110",
		excerpt:
			"The Effect 3.20 security release, version 3.21, and news from Berlin.",
		date: "Mar 20, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-109",
		title: "This Week in Effect #109",
		excerpt:
			"T3 Code adopts Effect and the community explores software transactional memory.",
		date: "Mar 13, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-108",
		title: "This Week in Effect #108",
		excerpt:
			"OpenCode adopts Effect. Ben Davis shares new material and the team reports on v4 beta progress.",
		date: "Mar 6, 2026",
		readingTime: "",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela],
	},
	{
		slug: "this-week-in-effect-107",
		title: "This Week in Effect #107",
		excerpt:
			"Effect v4 Beta updates and a dedicated Office Hours Q&A covering the latest changes, improvements, and community feedback.",
		date: "Feb 27, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-106",
		title: "This Week in Effect #106",
		excerpt:
			"Effect v4 Beta release! Rewritten runtime. Smaller bundles. Unified package system.",
		date: "Feb 20, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-105",
		title: "This Week in Effect #105",
		excerpt:
			"Effect-viz, an Effect runtime visualizer. Lalph AI Agent Orchestrator 3 and Office Hours 15 coding sessions.",
		date: "Feb 13, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-104",
		title: "This Week in Effect #104",
		excerpt:
			"Claude Code recommending Effect, again! Effect and the Near Inexpressible Majesty of Layers by Kit Langton. Lalph & Effect Office Hours coding sessions.",
		date: "Feb 6, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-103",
		title: "This Week in Effect #103",
		excerpt:
			"Actor Model | Effect Cluster. Refactoring Twitch-Spotify Integration with Effect Cluster & Effect Office Hours coding sessions.",
		date: "Jan 30, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-102",
		title: "This Week in Effect #102",
		excerpt:
			"13k stars! I wish I learned Effect sooner, the secret to production-grade Typescript. RcMap | Effect in 5(ish). Hacking on Lalph & Effect Office Hours coding sessions.",
		date: "Jan 23, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-101",
		title: "This Week in Effect #101",
		excerpt:
			"6k Discord members. distilled-cloudflare by Alchemy. Cache Effect in 5(ish) by Lucas Barake. Effect Office Hours and ChEffect coding sessions.",
		date: "Jan 16, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-100",
		title: "This Week in Effect #100",
		excerpt:
			"Effect Institute Official Launch. effect-sql-pg support by Drizzle. Effect Berlin Meetup 2. Effect Office Hours 11 and ChEffect 12.",
		date: "Jan 9, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-99",
		title: "This Week in Effect #99",
		excerpt: "Happy New Year!",
		date: "Jan 2, 2026",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-98",
		title: "This Week in Effect #98",
		excerpt:
			"Xmas gift from the terminal.shop for the Effect community! effect-distributed-lock by Ethan Niser.",
		date: "Dec 27, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-97",
		title: "This Week in Effect #97",
		excerpt:
			"Cause & Effect 7 with Adam Rankin, CTO at Warp. Effect Office Hours 10. justfuckinguseeffect.dev.",
		date: "Dec 19, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-96",
		title: "This Week in Effect #96",
		excerpt:
			"Effect Institute by Kit Langton. The Case for Effect by Ryan Hunter. More Effect videos by Lucas Barake.",
		date: "Dec 12, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-95",
		title: "This Week in Effect #95",
		excerpt:
			"Advent of Effect. SvelteKit and Effect with Dillon Mulroy. New ChEffect episodes.",
		date: "Dec 5, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-94",
		title: "This Week in Effect #94",
		excerpt:
			"Effect Solutions and doctor-effect by Kit Langton. Office Hours and ChEffect 8 coding sessions.",
		date: "Nov 28, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-93",
		title: "This Week in Effect #93",
		excerpt:
			"12k stars on GitHub! Maybe I Was Wrong About Effect by Ben Davis. Effect NYC Meetup hosted by Warp. Effect Office Hours 9.",
		date: "Nov 21, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-92",
		title: "This Week in Effect #92",
		excerpt:
			"OpenRouter's co-founder, Louis Vichy, on the Cause & Effect podcast. Building AI applications with Effect & Netlify. Effect Office Hours 8.",
		date: "Nov 14, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-91",
		title: "This Week in Effect #91",
		excerpt:
			"5 million npm downloads per week milestone! Effect 3.19 release. Vienna Meetup Dec 18. Effect Office Hours 7 & ChEffect coding session.",
		date: "Nov 7, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-90",
		title: "This Week in Effect #90",
		excerpt:
			"Livestream with Teej DV & Kit Langton. Effect, the Good Parts, by Dillon Mulroy & Swyx. Effect + Next.js & Panel Discussion from Effect Milan Meetup. Effect Office Hours 6.",
		date: "Oct 31, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-89",
		title: "This Week in Effect #89",
		excerpt:
			"Learning Effect with teej dv & Kit Langton. Error Handling & Effectful Programming in TypeScript w/ Effect by Mattia Manzati. Effect Office Hours 5 & Rebuilding Contentlayer with Effect coding sessions.",
		date: "Oct 24, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-88",
		title: "This Week in Effect #88",
		excerpt:
			"Visual Effect is now open-source! Effect Milan Meetup. Effect Office Hours 4. Twitch-Spotify Integration and Effect AI SDK Refactor coding sessions.",
		date: "Oct 17, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-87",
		title: "This Week in Effect #87",
		excerpt:
			"effect-atom visualizer. AI SDK supporting Effect Schema. New Effect course by Lucas Barake. Effect Office Hours 3. ChEffect coding session.",
		date: "Oct 10, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-86",
		title: "This Week in Effect #86",
		excerpt:
			"Effect 3.18 release. Effect Docs search powered by Mixedbread. Effect Office Hours 2. ChEffect & Twitch - Spotify Integration coding sessions.",
		date: "Oct 3, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-85",
		title: "This Week in Effect #85",
		excerpt:
			"Chat persistence added to Effect AI SDK. Effect Office Hours Episode 1. Effect Milan Meetup on Oct 16th. ChEffect and Twitch - Spotify Integration development coding sessions.",
		date: "Sep 26, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-84",
		title: "This Week in Effect #84",
		excerpt:
			"Cause & Effect episode with the CTO of Spiko! Effect AI SDK Release. Building a CLI Application coding session.",
		date: "Sep 19, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-83",
		title: "This Week in Effect #83",
		excerpt:
			"Effect showcased at the official AWS Developers channel! Complex dependencies now more manageable with Effect Layers. Rewriting Effect's CLI code session.",
		date: "Sep 12, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-82",
		title: "This Week in Effect #82",
		excerpt:
			"The difficulty of complexity by Ethan Niser. Demystifying Effect Scopes by Harry Solovay. Coding sessions, Rebuilding ContentLayer, Effect API provider integration for Google & ChEffect development.",
		date: "Sep 5, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-81",
		title: "This Week in Effect #81",
		excerpt:
			"Effect Hamburg Meetup on Sept 5th. Dedicated support channels for companies using Effect. Twitch-Spotify Integration, Rebuilding ContentLayer & Building a GitHub Action coding sessions.",
		date: "Aug 29, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-80",
		title: "This Week in Effect #80",
		excerpt:
			"11k stars on GitHub! Building ChEffect (Part 2) & API Provider Integration for Google (PART 3). Leap now supports Effect.",
		date: "Aug 22, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-79",
		title: "This Week in Effect #79",
		excerpt:
			"Claude Code from scratch with Effect, by Kit Langton. Amazon Bedrock AI provider integration. Implementing a feature or Effect Workflows.",
		date: "Aug 15, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-78",
		title: "This Week in Effect #78",
		excerpt:
			"New Cause & Effect episode with Dillon Mulroy. effect-rx renamed to effect-atom. ChEffect - a local-first app with Effect & LiveStore, Effect on the front-end, and more content and technical updates.",
		date: "Aug 8, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-77",
		title: "This Week in Effect #77",
		excerpt:
			"Effect featured on the devtools-fm podcast, more debugging improvements including Span Stack & Current Fibers, plus content updates on the Effect API Provider Integration for Google, the Effect Warehouse App, and more.",
		date: "Aug 1, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-76",
		title: "This Week in Effect #76",
		excerpt:
			"Effect 3.17 is here! Key highlights - Effect RPC + TanStack Query setup by Michael Fester, Effect HTTP API with Next.js by Ethan Niser, live sessions on building a GitHub Action, local-first apps, Effect CLI, and more!",
		date: "Jul 25, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-75",
		title: "This Week in Effect #75",
		excerpt:
			"New Visual Effect demos, more livestreams and app-building tutorials from the Effect team and community, library improvements, and a podcast with Michael Arnaldi on building reliable systems with Effect.",
		date: "Jul 18, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-74",
		title: "This Week in Effect #74",
		excerpt:
			"Visual Effect by Kit Langton. Effect Workflows & Effect-native MCP Server live coding. Technical updates in Effect.",
		date: "Jul 11, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-73",
		title: "This Week in Effect #73",
		excerpt:
			"Effect hit 10K stars on GitHub. Matt Pocock's video on why Effect captured his heart. Technical updates in Effect.",
		date: "Jul 4, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-72",
		title: "This Week in Effect #72",
		excerpt:
			"Voice AI Orchestration Layer with Effect & TypeScript. Effect trending on GitHub. Schema v4 sneak peeks. Technical updates in Effect.",
		date: "Jun 27, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-71",
		title: "This Week in Effect #71",
		excerpt:
			"How DXOS uses Effect to transform AI and How Expand.ai turns the Internet into a Database with Effect from Effect Days 2025. Technical updates in Effect.",
		date: "Jun 20, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-70",
		title: "This Week in Effect #70",
		excerpt:
			"LSP 0.20.1 and Effect-mcp releases. Effective Pragmatism and Next-gen DevTools for Effect from Effect Days 2025. Technical updates in Effect.",
		date: "Jun 13, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-69",
		title: "This Week in Effect #69",
		excerpt:
			"Check out durable workflows in TypeScript with Effect and the latest Effect's LSP 0.18 release. Simplifying Forms with Effect & Incremental Adoption of Effect Workshop from Effect Days 2025.",
		date: "Jun 6, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-68",
		title: "This Week in Effect #68",
		excerpt:
			"MasterClass' AI Voice Chat built with Effect. Effect for AWS Lambda. Effect 3.16 release.",
		date: "May 30, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-67",
		title: "This Week in Effect #67",
		excerpt:
			"Effect Days 2025 talks, Structured Concurrency & Effect on the Frontend. Effect Paris Meetup 5 recap. Technical updates in Effect.",
		date: "May 23, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-66",
		title: "This Week in Effect #66",
		excerpt: "Effect Cluster by Tim Smart. Effect 3.15 release.",
		date: "May 16, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-65",
		title: "This Week in Effect #65",
		excerpt:
			"Building LLM Systems with Effect at Markprompt by Elliot Dauber. Testing with Effect by Edouard Penin. Technical Updates in Effect.",
		date: "May 9, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-64",
		title: "This Week in Effect #64",
		excerpt:
			"Production-grade app architecture (Effect Days 2025 Workshop Part 1). Building an Effect tracer using performance track by Mattia Manzati.",
		date: "May 2, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-63",
		title: "This Week in Effect #63",
		excerpt:
			"Rebuilding Redis for great Effect (Effect Days 2025). Mattia Manzati joins the Effectful Team. Technical updates in Effect.",
		date: "Apr 25, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-62",
		title: "This Week in Effect #62",
		excerpt:
			"Effect for Domains at Vercel (Effect Days 2025). The Death of tRPC? Effect's HttpApi Library - by Lucas Barake.",
		date: "Apr 18, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-61",
		title: "This Week in Effect #61",
		excerpt:
			"Building Effect 4.0 - Effect Days talk. Effect added to the X codebase. Technical updates.",
		date: "Apr 11, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-60",
		title: "This Week in Effect #60",
		excerpt:
			"Building Effect-ive Agents & Opening Remarks from Effect Days 2025. Developing AI Applications with Effect by Maxwell Brown. Technical updates.",
		date: "Apr 4, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-59",
		title: "This Week in Effect #59",
		excerpt: "Effect Days 2025 recap. Effect 3.14 Release.",
		date: "Mar 28, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-58",
		title: "This Week in Effect #58",
		excerpt:
			"Johannes Schickling MC at Effect Days. Technical updates in Effect.",
		date: "Mar 14, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-57",
		title: "This Week in Effect #57",
		excerpt:
			"Michael Arnaldi speaking at Effect Days. Cause & Effect Episode 2 Release. Technical updates in Effect.",
		date: "Mar 7, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-56",
		title: "This Week in Effect #56",
		excerpt:
			"Dmytro Maretskyi speaking at Effect Days. Technical updates in Effect.",
		date: "Feb 28, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-55",
		title: "This Week in Effect #55",
		excerpt:
			"Mattia Manzati & Elliot Dauber speaking at Effect Days. Reimagining Contentlayer with Effect Part 14. Technical updates in Effect.",
		date: "Feb 21, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-54",
		title: "This Week in Effect #54",
		excerpt:
			"Tim Suchanek & David Golightly speaking at Effect Days. Effect 3.13 has been released!",
		date: "Feb 14, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-53",
		title: "This Week in Effect #53",
		excerpt:
			"Edouard Penin speaking at the Effect Days. Evryg Effect Days sponsor announcement. Technical updates in Effect.",
		date: "Feb 7, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-52",
		title: "This Week in Effect #52",
		excerpt:
			"Antoine Coulon and Victor Korzunin speaking at the Effect Days. Re-building Contentlayer with Effect (Part 12) by Maxwell Brown and Tim Smart. Technical updates in Effect.",
		date: "Jan 31, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-51",
		title: "This Week in Effect #51",
		excerpt:
			"Attila Vecserek and Tim Smart speaking at the Effect Days. Effect Paris Meetup 4. Re-building Contentlayer with Effect (Part 11) by Maxwell Brown and Tim Smart. Technical updates in Effect.",
		date: "Jan 24, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-50",
		title: "This Week in Effect #50",
		excerpt:
			"Sandro Maglione speaking at the Effect Days. Re-building Contentlayer with Effect (Part 10) by Maxwell Brown and Tim Smart. Technical updates in Effect.",
		date: "Jan 17, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-49",
		title: "This Week in Effect #49",
		excerpt:
			"Inato sponsoring Effect Days 2025. Technical updates in Effect. Re-building Contentlayer with Effect (Part 8) by Maxwell Brown and Tim Smart.",
		date: "Jan 10, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-48",
		title: "This Week in Effect #48",
		excerpt:
			"Technical updates in Effect. Autonomous Software - Building Agentic Workflows with Effect talk by Maxwell Brown.",
		date: "Jan 3, 2025",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-47",
		title: "This Week in Effect #47",
		excerpt: "Effect 3.12 Release. Happy Holidays from the Effect Team.",
		date: "Dec 27, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-46",
		title: "This Week in Effect #46",
		excerpt:
			"Maxwell Brown speaking at Effect Days 2025. Building an Effect Warehouse App (Part 5) by Mattia Manzati. Technical updates in Effect.",
		date: "Dec 20, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-45",
		title: "This Week in Effect #45",
		excerpt:
			"Jeremie Dayan speaking at Effect Days 2025. My journey as a developer. Exploring TypeScript & Effect - talk by Dillon Mulroy. Reimagining ContentLayer with Effect (Part 8) by Maxwell Brown & Tim Smart. Technical updates in Effect.",
		date: "Dec 13, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-44",
		title: "This Week in Effect #44",
		excerpt:
			"Effect 3.11 Release. Sebastian Lorenz speaking at Effect Days 2025. Learning Effect talk by Elliot Dauber, Effect Meetup SF.",
		date: "Dec 6, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-43",
		title: "This Week in Effect #43",
		excerpt:
			"Cause & Effect Podcast Launch. New Effect Job Opportunities. Technical updates in Effect.",
		date: "Nov 29, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-42",
		title: "This Week in Effect #42",
		excerpt:
			"Ethan Niser joins Effect Days 2025 as a speaker. Technical updates, and more from the Effect ecosystem.",
		date: "Nov 22, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-41",
		title: "This Week in Effect #41",
		excerpt:
			"New Effect Playground feature launch. Technical updates in Effect. Second revision of HTTP API by Tim Smart.",
		date: "Nov 15, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-40",
		title: "This Week in Effect #40",
		excerpt:
			"New Effect Playground feature launch. Technical updates in Effect. Second revision of HTTP API by Tim Smart.",
		date: "Nov 8, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-39",
		title: "This Week in Effect #39",
		excerpt: "Effect Website 2.0. Technical updates in Effect.",
		date: "Nov 1, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-38",
		title: "This Week in Effect #38",
		excerpt: "Effect 3.10 release. Effect Meetup San Francisco recap.",
		date: "Oct 25, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-37",
		title: "This Week in Effect #37",
		excerpt:
			"Effect Paris Meetup on Nov 5th. Dillon Mulroy speaking at the San Francisco Effect Meetup on Oct 21st. Technical updates in Effect.",
		date: "Oct 18, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-36",
		title: "This Week in Effect #36",
		excerpt:
			"Effect Days 2025 announcement. Effect Paris Meetup #3. Effect Cluster - Design Sync Session part 7. Reimagining ContentLayer with Effect part 7.",
		date: "Oct 11, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-35",
		title: "This Week in Effect #35",
		excerpt:
			"Effect Days 2025 announcement. Effect Paris Meetup #3. Effect Cluster - Design Sync Session part 7. Reimagining ContentLayer with Effect part 7.",
		date: "Oct 4, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-34",
		title: "This Week in Effect #34",
		excerpt:
			"Effect technical updates. Effect Meetup San Francisco speakers announcement. Reimagining ContentLayer with Effect - Part 6 by Tim Smart.",
		date: "Sep 27, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-33",
		title: "This Week in Effect #33",
		excerpt:
			"Effect 3.8 release. VSCode extension update. Effect Cluster Development - Re-Thinking the Entity Manager by Maxwell Brown.",
		date: "Sep 20, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-32",
		title: "This Week in Effect #32",
		excerpt:
			"Effect technical updates. Create Effect App Release. Effect Meetup San Francisco on Oct 21. Effect Cluster - Design Sync Session ep. 6.",
		date: "Sep 13, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-31",
		title: "This Week in Effect #31",
		excerpt:
			"Effect technical updates. Effect Cluster - Design Sync Session ep. 5 by Michael Arnaldi and Maxwell Brown.",
		date: "Sep 6, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-30",
		title: "This Week in Effect #30",
		excerpt:
			"Effect 3.7 release. Reimagining ContentLayer With Effect by Maxwell Brown and Tim Smart ep.4.",
		date: "Aug 30, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-29",
		title: "This Week in Effect #29",
		excerpt:
			"Effect technical updates. From React to Effect by Michael Arnaldi. Effect Cluster - Design Sync Session (Part 2). Articles from community members about Effect RPC and Effect Schema.",
		date: "Aug 23, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-28",
		title: "This Week in Effect #28",
		excerpt:
			"Effect technical updates. The Problem With Error Handling in Typescript, video by Ethan Niser. Effect beginners course launch by Sandro Maglione.",
		date: "Aug 16, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-27",
		title: "This Week in Effect #27",
		excerpt:
			"Technical Updates in Effect. Effect Best Practises by Ethan Niser. Reimagining Contentlayer ep.3 & Effect Cluster ep.1 video releases.",
		date: "Aug 9, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-26",
		title: "This Week in Effect #26",
		excerpt:
			"Effect 3.6 and Effect Playground releases. Reimagining Contentlayer ep. 3 by Maxwell Brown and Tim Smart. Effect Cluster ep.1 by Michael Arnaldi, Maxwell Brown and Mattia Manzati.",
		date: "Aug 2, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-25",
		title: "This Week in Effect #25",
		excerpt:
			"Effect Schema 0.69 release. What is Concurrency? by Ethan Niser. Reimagining Contentlayer ep. 2 by Michael Arnaldi and Maxwell Brown.",
		date: "Jul 26, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-24",
		title: "This Week in Effect #24",
		excerpt:
			"Technical Updates in Effect. Reimagining Contentlayer by Michael Arnaldi and Maxwell Brown.",
		date: "Jul 19, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-23",
		title: "This Week in Effect #23",
		excerpt:
			"Straight from our Event in Vienna! A summary of what happened in the Effect Community and Ecosystem.",
		date: "Jul 12, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-22",
		title: "This Week in Effect #22",
		excerpt:
			"Technical updates in Effect. Effect, The Missing TypeScript Standard Library by Tomas Horacek.",
		date: "Jul 5, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-21",
		title: "This Week in Effect #21",
		excerpt:
			"Technical updates in Effect. Effect, The Origin Story by Michael Arnaldi. Community events updates.",
		date: "Jun 28, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-20",
		title: "This Week in Effect #20",
		excerpt:
			"Effect 3.4 & Schema 0.68.0 release. Discriminated Unions in TypeScript, Effect, and ArkType by David Blass. Michael Arnaldi joining the London Node.js group.",
		date: "Jun 21, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-19",
		title: "This Week in Effect #19",
		excerpt:
			"Technical updates in Effect. The Most Exciting Use of Technology award. Effect CLI - A love letter to developers tired of settling for less by Maxwell Brown.",
		date: "Jun 14, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-18",
		title: "This Week in Effect #18",
		excerpt:
			"Effect 3.3 release. Building type-safe REST APIs powered by @effect/schema by Anna DevMiner.",
		date: "Jun 7, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-17",
		title: "This Week in Effect #17",
		excerpt:
			"Technical updates in Effect. Next level type safety with Effect by Aleksandra Sikora. Effect Cluster Integration with Effect RPC Ep.2 by Mattia Manzati.",
		date: "May 31, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-16",
		title: "This Week in Effect #16",
		excerpt:
			"Effect 3.2 release. Durable Workflows with Effect Cluster by Mattia Manzati. New Effect Paris Meetup date announcement. Effect nomination for Javascript Open Source Award.",
		date: "May 24, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-15",
		title: "This Week in Effect #15",
		excerpt:
			"Technical updates in Effect. Effective State Machines for Complex Logic by David Khourshid. Integrating Effect with Remix Ep.1 by Michael Arnaldi.",
		date: "May 17, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-14",
		title: "This Week in Effect #14",
		excerpt:
			"Technical updates in Effect. Building AI Agents by Tim Suchanek. Building Skott, A Journey of Effect-Driven Development by Antoine Coulon.",
		date: "May 10, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-13",
		title: "This Week in Effect #13",
		excerpt:
			"Technical updates in Effect. Effect 3.1 release. AI-Native User Experiences. The Effect Opportunity talk by Guillermo Rauch. Effect Advanced workshop by Maxwell Brown.",
		date: "May 3, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-12",
		title: "This Week in Effect #12",
		excerpt:
			"Technical updates in Effect. Why Effect is more important than ZIO talk by John De Goes. Effect workshop by Ethan Niser.",
		date: "Apr 26, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-11",
		title: "This Week in Effect #11",
		excerpt:
			"Effect 3.0 announcement and community reactions. Technical updates in Effect.",
		date: "Apr 19, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-10",
		title: "This Week in Effect #10",
		excerpt:
			"Technical updates in Effect, effect/schema talk by Jess Martin, a new video about Effect by Lucas Barake, and Effect Paris Meetup update.",
		date: "Apr 12, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-9",
		title: "This Week in Effect #9",
		excerpt:
			"Technical updates in Effect, Effect's Latest and Greatest talk by Tim Smart & Upcoming Event.",
		date: "Apr 5, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-8",
		title: "This Week in Effect #8",
		excerpt:
			"Technical updates in Effect, first conference talk release, how to sign for Effect in sign language, and an upcoming event.",
		date: "Mar 29, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-7",
		title: "This Week in Effect #7",
		excerpt:
			"Key technology releases like Schema 0.64, more insights from the recent Effect Days conference in Vienna, and new exciting content from our community.",
		date: "Mar 22, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-6",
		title: "This Week in Effect #6",
		excerpt:
			"Technical updates and the exciting announcement of the first-ever Effect Paris meetup in April!",
		date: "Mar 15, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-5",
		title: "This Week in Effect #5",
		excerpt:
			"A summary of what happened in the Effect Community and Ecosystem to help you keep track of all the news, features and changes!",
		date: "Mar 8, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-4",
		title: "This Week in Effect #4",
		excerpt:
			"Straight from our Event in Vienna! A summary of what happened in the Effect Community and Ecosystem.",
		date: "Mar 1, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-3",
		title: "This Week in Effect #3",
		excerpt:
			"A weekly summary of what happened in the Effect Community and Ecosystem to help you keep track of all the news, features and changes!",
		date: "Feb 16, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-2",
		title: "This Week in Effect #2",
		excerpt:
			"A weekly summary of what happened in the Effect Community and Ecosystem to help you keep track of all the news, features and changes!",
		date: "Feb 9, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "this-week-in-effect-1",
		title: "This Week in Effect #1",
		excerpt:
			"A weekly summary of what happened in the Effect Community and Ecosystem to help you keep track of all the news, features and changes!",
		date: "Feb 2, 2024",
		readingTime: "5 min read",
		tags: ["This Week In Effect"],
		authors: [AUTHORS.davide, AUTHORS.mirela, AUTHORS.michael],
	},
	{
		slug: "releases/effect/319",
		title: "Effect 3.19 (Release)",
		excerpt:
			"New Effect release featuring @effect/cluster improvements, HashRing module, Effect.fn improvements, and more!",
		date: "Nov 4, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/318",
		title: "Effect 3.18 (Release)",
		excerpt:
			"New Effect release featuring the Graph module, Context.ReadonlyTag, and more!",
		date: "Sep 30, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/317",
		title: "Effect 3.17 (Release)",
		excerpt:
			"New Effect release featuring Layer.mock, Effect.ensureErrorType, and more!",
		date: "Jul 22, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/316",
		title: "Effect 3.16 (Release)",
		excerpt:
			"New Effect release featuring the new ExecutionPlan module, Effect.Service & LayerMap improvements, and more!",
		date: "May 28, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/315",
		title: "Effect 3.15 (Release)",
		excerpt:
			"New Effect release featuring Stream.toAsyncIterable, Effect.catchTag & Effect.filterOr* improvements and more!",
		date: "May 12, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/314",
		title: "Effect 3.14 (Release)",
		excerpt:
			"New Effect release featuring LayerMap module, @effect/rpc refactor, and more.",
		date: "Mar 20, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/313",
		title: "Effect 3.13 (Release)",
		excerpt:
			"New Effect release featuring Standard Schema support, Effect.fn improvements & more!",
		date: "Feb 14, 2025",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/312",
		title: "Effect 3.12 (Release)",
		excerpt:
			"New Effect release featuring Effect.fn & Cron improvements, Schema additions, and more!",
		date: "Dec 23, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/311",
		title: "Effect 3.11 (Release)",
		excerpt:
			"New Effect release featuring Effect.fn, Micro improvements, and more!",
		date: "Dec 2, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim, AUTHORS.giulio],
	},
	{
		slug: "releases/website-20",
		title: "Effect Website 2.0 (Release)",
		excerpt:
			"Release post highlighting features and functionality of the newly rebuilt Effect Website.",
		date: "Oct 29, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect Website"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "releases/effect/310",
		title: "Effect 3.10 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Oct 22, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/39",
		title: "Effect 3.9 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Oct 7, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/38",
		title: "Effect 3.8 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Sep 16, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/37",
		title: "Effect 3.7 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Aug 30, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/36",
		title: "Effect 3.6 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Jul 30, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/playground",
		title: "Effect Playground (Release)",
		excerpt:
			"Release post highlighting features and functionality of the Effect Website Playground.",
		date: "Jul 29, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect Playground"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "releases/schema/069",
		title: "Schema 0.69 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "Jul 23, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect Schema"],
		authors: [AUTHORS.giulio],
	},
	{
		slug: "releases/effect/35",
		title: "Effect 3.5 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Jul 10, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/34",
		title: "Effect 3.4 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Jun 20, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/schema/068",
		title: "Schema 0.68 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "Jun 17, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect Schema"],
		authors: [AUTHORS.giulio],
	},
	{
		slug: "releases/effect/33",
		title: "Effect 3.3 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Jun 6, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/32",
		title: "Effect 3.2 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "May 20, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/schema/067",
		title: "Schema 0.67 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "May 10, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect Schema"],
		authors: [AUTHORS.giulio],
	},
	{
		slug: "releases/effect/31",
		title: "Effect 3.1 (Release)",
		excerpt: "Release post highlighting new additions and changes.",
		date: "Apr 30, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim],
	},
	{
		slug: "releases/effect/30",
		title: "Effect 3.0 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "Apr 16, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "releases/schema/064",
		title: "Schema 0.64 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "Mar 16, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect Schema"],
		authors: [AUTHORS.giulio, AUTHORS.michael],
	},
	{
		slug: "releases/effect/24",
		title: "Effect 2.4 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "Feb 21, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "releases/effect/23",
		title: "Effect 2.3 (Release)",
		excerpt: "Release post highlighting new additions and breaking changes.",
		date: "Feb 10, 2024",
		readingTime: "5 min read",
		tags: ["Release", "Effect"],
		authors: [AUTHORS.tim, AUTHORS.michael],
	},
	{
		slug: "effect-2025-year-in-review",
		title: "Effect 2025 - Year in Review",
		excerpt:
			"Global community events, major tooling like the Effect AI SDK, and rapidly growing adoption.",
		date: "Jan 1, 2026",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.mirela],
	},
	{
		slug: "how-mixedbread-transformed-our-search",
		title: "How Mixedbread Transformed Our Search",
		excerpt:
			"A post highlighting how Mixedbread transformed the search experience on the Effect documentation website.",
		date: "Oct 1, 2025",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "ts-plus-postmortem",
		title: "TS+ Post-Mortem",
		excerpt:
			"A retrospective look at our attempt to create a TypeScript fork optimized for Effect developer experience, examining what we learned and why we ultimately moved in a different direction.",
		date: "Jul 3, 2025",
		readingTime: "5 min read",
		tags: ["Miscellaneous", "TypeScript"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "reflections-on-effect-days-2025",
		title: "Reflections on Effect Days 2025",
		excerpt:
			"The evolution of the Effect ecosystem and its real-world adoption by companies.",
		date: "Apr 12, 2025",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.mirela],
	},
	{
		slug: "effect-ai",
		title: "Developing AI Applications with Effect",
		excerpt: "A post highlighting the new Effect AI integration packages.",
		date: "Apr 1, 2025",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.maxwell],
	},
	{
		slug: "wrapping-up-2024",
		title: "Wrapping up 2024",
		excerpt:
			"Launching Effect 3.0, winning JSNation's Most Exciting Technology open-source award, hosting our first Effect Days conference, and more community growth!",
		date: "Jan 2, 2025",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.mirela],
	},
	{
		slug: "from-react-to-effect",
		title: "From React to Effect",
		excerpt:
			"If you know React you already know Effect to a great extent. Let's explore how the mental model of Effect maps to the concept you already know from React.",
		date: "Aug 17, 2024",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "effect-community-update-march-2024",
		title: "Effect Community Update - March 2024",
		excerpt:
			"Key moments from the recent Effect Days conference, community spotlight, and upcoming event.",
		date: "Mar 31, 2024",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.mirela],
	},
	{
		slug: "trip-to-the-us-2023",
		title: "Summary of the trip to the US",
		excerpt:
			"Between October and November 2023 Mike, Johannes and Mirela went to the US to held an Effect Meetup and meet with interesting folks. This is the summary of their journey.",
		date: "Feb 15, 2024",
		readingTime: "5 min read",
		tags: ["Miscellaneous"],
		authors: [AUTHORS.michael],
	},
	{
		slug: "cause-and-effect/announcement",
		title: "Cause & Effect Podcast",
		excerpt:
			"Exploring how engineers use Effect to build production-ready software in TypeScript.",
		date: "Nov 26, 2024",
		readingTime: "5 min read",
		tags: ["Cause & Effect"],
		authors: [AUTHORS.mirela],
	},
];
