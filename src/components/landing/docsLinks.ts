import { getAssetPath } from "@/utils/assetPath";

// The preview includes three local articles. Other chapters live on the
// published site, whose v4 paths differ from the original flat slugs.
const groups = {
	"getting-started": [
		"installation",
		"devtools",
		"importing-effect",
		"the-effect-type",
		"creating-effects",
		"running-effects",
		"using-generators",
		"building-pipelines",
	],
	"error-management": [
		"two-error-types",
		"expected-errors",
		"unexpected-errors",
		"fallback",
		"matching",
		"retrying",
		"timing-out",
		"sandboxing",
		"error-accumulation",
	],
	concurrency: ["basic-concurrency", "fibers", "deferred", "queue", "pubsub"],
};

export function docsHref(path: string) {
	if (path.startsWith("https://")) return path;
	if (path === "/docs/onboarding") return getAssetPath("/docs/v4/onboarding");
	const slug = path
		.replace(/^\/docs\//, "")
		.replace(/^two-types-of-errors$/, "two-error-types");
	const group = Object.entries(groups).find(([, slugs]) =>
		slugs.includes(slug),
	);
	return group
		? `https://effect.website/docs/v4/${group[0]}/${slug}`
		: getAssetPath(path);
}

export const referencePackages = [
	["effect", "Core"],
	["platform-node", "Node.js"],
	["atom-react", "React"],
	["ai-openai", "OpenAI"],
	["sql-pg", "PostgreSQL"],
	["opentelemetry", "OpenTelemetry"],
	["vitest", "Testing"],
].map(([slug, label]) => ({
	name: slug === "effect" ? slug : `@effect/${slug}`,
	label,
	href: `https://effect.website/docs/v4/api/${slug}`,
}));

export const learningPath = [
	{
		slug: "the-effect-type",
		label: "The Effect Type",
		description: "Read a program’s result, errors and dependencies.",
	},
	{
		slug: "installation",
		label: "Installation",
		description: "Add Effect to a TypeScript project.",
	},
	{
		slug: "creating-effects",
		label: "Creating Effects",
		description: "Combine small operations into a program.",
	},
	{
		slug: "two-types-of-errors",
		label: "Two Types of Errors",
		description: "Separate expected failures from defects.",
	},
	{
		slug: "basic-concurrency",
		label: "Basic Concurrency",
		description: "Run work in parallel and limit how much runs at once.",
	},
];

export const coreConcepts = [
	{ slug: "importing-effect", label: "Importing Effect" },
	{ slug: "running-effects", label: "Running Effects" },
	{ slug: "using-generators", label: "Using Generators" },
	{ slug: "building-pipelines", label: "Building Pipelines" },
	{ slug: "devtools", label: "Devtools" },
];
