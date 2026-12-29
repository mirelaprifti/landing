// The explorer and downloadable component reference use the same examples.
export const catalog = {
	Button: [
		"Actions",
		"Use one primary action per task.",
		"primary / secondary / ghost · sm / md / lg / xl · idle, hover, focus, pressed, busy, disabled",
		'<Button variant="primary" size="md" href={getAssetPath("/play")}>Open playground</Button>',
	],
	Link: [
		"Actions",
		"Underline inline links. Label icon links.",
		"inline / nav / footer / subtle / icon · resting, hover, focus, current",
		'<Link variant="inline" href={getAssetPath("/blog")}>Read the blog</Link>',
	],
	SoldOutButton: [
		"Actions",
		"Preserve the ticket button’s size.",
		"sm / md / lg / xl · disabled with a visible reason",
		'<SoldOutButton size="md" />',
	],
	Icon: [
		"Actions",
		"Hide decorative icons. Label icon buttons.",
		"Lucide · 14px metadata / 16px controls / 20px navigation · stroke 2",
		'<Icon name="arrow-right" className="text-base" aria-hidden="true" />',
	],
	VersionSwitch: [
		"Selection",
		"Confirm before replacing edited code.",
		"v4 (rc) / v3 · inline or block · pressed, focus",
		"<VersionSwitch value={version} onChange={setVersion} />",
	],
	SegmentedControl: [
		"Selection",
		"Use for mutually exclusive choices.",
		"Controlled string or number · selected, unselected, disabled",
		'<SegmentedControl options={["Local", "Relay", "Synced"]} value={step} onChange={setStep} />',
	],
	ThemeToggle: [
		"Selection",
		"System follows the device theme.",
		"ThemeToggleButton / ThemeToggle · light, system, dark",
		"<ThemeToggle />",
	],
	FAQList: [
		"Content",
		"Let each answer expand independently.",
		"Collapsed / expanded · multiple open answers",
		'<FAQList items={[{ question: "Can I start small?", answer: "Start with one boundary." }]} />',
	],
	CodeBlock: [
		"Content",
		"Keep long lines keyboard-scrollable.",
		"Highlighted / plain · copied, copy failed, overflow",
		'<CodeBlock filename="greet.ts">{\'const greeting = "Hello"\'}</CodeBlock>',
	],
	StoryIntro: [
		"Content",
		"Pass href for a linked title. Omit it for an article heading.",
		"Featured / article · title, summary, full byline",
		'<StoryIntro post={post} href={getAssetPath("/blog/" + post.slug)} />',
	],
	Byline: [
		"Content",
		"Keep authors, date and duration together.",
		"Full / compact · one or more authors, optional duration",
		"<Byline post={post} compact />",
	],
	ResourceCard: [
		"Content",
		"Show the publisher and up to three tags.",
		"With or without tags · hover, focus",
		"<ResourceCard item={resource} />",
	],
	HeroCommandPanel: [
		"Content",
		"Copy the full command, even when truncated.",
		"bun / deno / npm / pnpm / yarn · closed, open, copied, failed",
		"<HeroCommandPanel />",
	],
	Carousel: [
		"Media",
		"Give each track a unique ID.",
		"Manual / page by view / autoPlay · start, intermediate, end, paused",
		'<Carousel id="examples" label="Examples" itemName="example" className="examples">{items.map(item => <li key={item.id}>{item.title}</li>)}</Carousel>',
	],
	VideoButton: [
		"Media",
		"Use the video title as the dialog name.",
		"Closed / open / closed with focus returned",
		'<VideoButton className="watch" videoId="Zk8ceP_1vUY" title="Scaling Warp on Effect">Watch talk</VideoButton>',
	],
	YouTubeEmbed: [
		"Media",
		"Provide a title and transcript link.",
		"Lazy iframe · optional caption and title",
		'<YouTubeEmbed videoId="Zk8ceP_1vUY" title="Scaling Warp on Effect" />',
	],
	TweetEmbed: [
		"Media",
		"Include a fallback label.",
		"Deferred / loaded / fallback link",
		'<TweetEmbed tweetId="2125993366089273373" label="Effect UI announcement" />',
	],
	DancingStack: [
		"Media",
		"Use still for a static mark.",
		"Custom size and color · still, running, reduced motion",
		"<DancingStack size={84} still />",
	],
	VolumeToggle: [
		"Media",
		"Start muted.",
		"Muted / enabled · controlled isMuted",
		"<VolumeToggle isMuted={muted} onToggle={() => setMuted(value => !value)} />",
	],
} as const;
export type ComponentName = keyof typeof catalog;
export const names = Object.keys(catalog) as ComponentName[];
export const groups = [...new Set(names.map((key) => catalog[key][0]))];
export function sourcePath(name: ComponentName) {
	const file =
		(
			{
				CodeBlock: "DocsCode",
				Byline: "BlogStory",
				StoryIntro: "BlogStory",
			} as Partial<Record<ComponentName, string>>
		)[name] ?? name;
	const area = [
		"FAQList",
		"CodeBlock",
		"StoryIntro",
		"Byline",
		"ResourceCard",
		"HeroCommandPanel",
		"Carousel",
		"VideoButton",
	].includes(name)
		? "landing"
		: "ui";
	return `src/components/${area}/${file}.tsx`;
}
export function example(name: ComponentName) {
	const componentImport = `import { ${name} } from "@/${sourcePath(name).slice(4, -4)}"`;
	const snippet = catalog[name][3];
	return [
		componentImport,
		...(snippet.includes("getAssetPath")
			? ['import { getAssetPath } from "@/utils/assetPath"']
			: []),
		"",
		snippet,
	].join("\n");
}
