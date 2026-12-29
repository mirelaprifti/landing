// The explorer and downloadable component reference use the same examples.
export const catalog = {
	Button: [
		"Actions",
		"Choose one primary action per task. Secondary is the default. Use ghost for a lower priority action. Pass href for navigation and type for form buttons.",
		"primary / secondary / ghost · sm / md / lg / xl · idle, hover, focus, pressed, busy, disabled",
		'<Button variant="primary" size="md" href={getAssetPath("/play")}>Open playground</Button>',
	],
	Link: [
		"Actions",
		"Keep inline links underlined. Use nav and footer for repeated destinations, subtle for metadata, and icon only with an accessible name.",
		"inline / nav / footer / subtle / icon · resting, hover, focus, current",
		'<Link variant="inline" href={getAssetPath("/blog")}>Read the blog</Link>',
	],
	SoldOutButton: [
		"Actions",
		"Replace the ticket action in place when registration closes. Keep the same size and offer a separate waitlist link only when one exists.",
		"sm / md / lg / xl · disabled with a visible reason",
		'<SoldOutButton size="md" />',
	],
	Icon: [
		"Actions",
		"A 1em Lucide glyph inherits the text color. Hide decorative icons. Give icon-only buttons a text alternative on the button itself.",
		"14px metadata / 16px controls / 20px navigation · currentColor",
		'<Icon name="arrow-right" className="text-base" aria-hidden="true" />',
	],
	VersionSwitch: [
		"Selection",
		"Switch the local example version. Confirm before replacing edited code. For a change of URL use the docs version menu.",
		"v4 (rc) / v3 · inline or block · pressed, focus",
		"<VersionSwitch value={version} onChange={setVersion} />",
	],
	SegmentedControl: [
		"Selection",
		"Use a small set of mutually exclusive choices on a dark tool surface. Keep their order stable and expose the selected value.",
		"Controlled string or number · selected, unselected, disabled",
		'<SegmentedControl options={["Local", "Relay", "Synced"]} value={step} onChange={setStep} />',
	],
	ThemeToggle: [
		"Selection",
		"Use the compact menu in navigation. The inline variant belongs in settings. System follows the device. Both change the current website preference.",
		"ThemeToggleButton / ThemeToggle · light, system, dark",
		"<ThemeToggle />",
	],
	FAQList: [
		"Content",
		"Give each question an independent disclosure. Keep essential terms visible in the surrounding page. Tab to a question and press Enter or Space.",
		"Collapsed / expanded · multiple open answers",
		'<FAQList items={[{ question: "Can I start small?", answer: "Start with one boundary." }]} />',
	],
	CodeBlock: [
		"Content",
		"Set a useful filename. The copy action preserves the source and announces the result. Long code can scroll with the keyboard.",
		"Highlighted / plain · copied, copy failed, overflow",
		'<CodeBlock filename="greet.ts">{\'const greeting = "Hello"\'}</CodeBlock>',
	],
	StoryIntro: [
		"Content",
		"Both the featured story and article use this component. Supplying href creates a linked heading. Omitting it produces the article h1.",
		"Featured / article · title, summary, full byline",
		'<StoryIntro post={post} href={getAssetPath("/blog/" + post.slug)} />',
	],
	Byline: [
		"Content",
		"Keep authors, date, and duration together. Compact mode is for archive rows and series. Make the author link independent of the story link.",
		"Full / compact · one or more authors, optional duration",
		"<Byline post={post} compact />",
	],
	ResourceCard: [
		"Content",
		"Link one resource and show the publisher. Use a short description and up to three tags. The external destination opens in a new tab.",
		"With or without tags · hover, focus",
		"<ResourceCard item={resource} />",
	],
	HeroCommandPanel: [
		"Content",
		"Pair a package manager disclosure with a copy action. Escape returns to the trigger. Keep the full command available even if it truncates.",
		"bun / deno / npm / pnpm / yarn · closed, open, copied, failed",
		"<HeroCommandPanel />",
	],
	Carousel: [
		"Media",
		"Use only for a set of peers that benefits from horizontal browsing. Supply a unique track ID. Keep controls and a readable position. Arrow keys move within the track.",
		"Manual / page by view / autoPlay · start, intermediate, end, paused",
		'<Carousel id="examples" label="Examples" itemName="example" className="examples">{items.map(item => <li key={item.id}>{item.title}</li>)}</Carousel>',
	],
	VideoButton: [
		"Media",
		"Start playback on request. The title names the dialog. Provide visible text or a label for a cover. Check captions and Escape on real media.",
		"Closed / open / closed with focus returned",
		'<VideoButton className="watch" videoId="Zk8ceP_1vUY" title="Scaling Warp on Effect">Watch talk</VideoButton>',
	],
	YouTubeEmbed: [
		"Media",
		"Use inline when the video is the content. Supply a specific title and link to a transcript. Reserve a 16∶9 frame.",
		"Lazy iframe · optional caption and title",
		'<YouTubeEmbed videoId="Zk8ceP_1vUY" title="Scaling Warp on Effect" />',
	],
	TweetEmbed: [
		"Media",
		"The first-party article should still make sense if the external widget fails. Supply a meaningful fallback label and the post ID.",
		"Deferred / loaded / fallback link",
		'<TweetEmbed tweetId="2125993366089273373" label="Effect UI announcement" />',
	],
	DancingStack: [
		"Media",
		"Reserve playful movement for a deliberate demonstration. Use still for a static mark. Honor the device motion preference.",
		"Custom size and color · still, running, reduced motion",
		"<DancingStack size={84} still />",
	],
	VolumeToggle: [
		"Media",
		"Use inside sound-enabled demos only. Start muted. The example is silent and uses your local demo state without changing device volume.",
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
