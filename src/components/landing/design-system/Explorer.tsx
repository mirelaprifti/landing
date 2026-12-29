import {
	ArrowRight,
	ChevronDown,
	CircleCheck,
	LoaderCircle,
} from "lucide-react";
import {
	type ComponentProps,
	lazy,
	type ReactNode,
	Suspense,
	useEffect,
	useState,
} from "react";
import { Button } from "@/components/ui/Button";
import { DancingStack } from "@/components/ui/DancingStack";
import { Icon, type IconName, iconNames } from "@/components/ui/Icon";
import { Link } from "@/components/ui/Link";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SoldOutButton } from "@/components/ui/SoldOutButton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TweetEmbed } from "@/components/ui/TweetEmbed";
import {
	type EffectVersion,
	VersionSwitch,
} from "@/components/ui/VersionSwitch";
import { YouTubeEmbed } from "@/components/ui/YouTubeEmbed";
import type { BlogPost } from "@/data/blog";
import { getAssetPath } from "@/utils/assetPath";
import { Byline, StoryIntro } from "../BlogStory";
import { Carousel } from "../Carousel";
import { CodeBlock } from "../DocsCode";
import { FAQList } from "../FAQList";
import { HeroCommandPanel } from "../HeroCommandPanel";
import { ResourceCard } from "../ResourceCard";
import { VideoButton } from "../VideoButton";
import {
	type ComponentName,
	catalog,
	example,
	groups,
	names,
	sourcePath,
} from "./catalog";

const VolumeToggle = lazy(async () => ({
	default: (await import("@/components/ui/VolumeToggle")).VolumeToggle,
}));

export function Snippet({
	children,
	language = "TSX",
}: {
	children: string;
	language?: string;
}) {
	return (
		<details className="ds-snippet">
			<summary>View code</summary>
			<div className="ep-body">
				<CodeBlock filename={language}>{children}</CodeBlock>
			</div>
		</details>
	);
}
function Select(props: ComponentProps<"select">) {
	return (
		<span className="ds-select">
			<select {...props} />
			<ChevronDown size={16} aria-hidden="true" />
		</span>
	);
}

const sizes = ["sm", "md", "lg", "xl"] as const;
const sizeLabels = {
	sm: "Small",
	md: "Medium",
	lg: "Large",
	xl: "Extra large",
} as const;
const variants = ["primary", "secondary", "ghost"] as const;
const steps = ["Local", "Relay", "Synced"] as const;

function Buttons({ soldOut }: { soldOut: boolean }) {
	const [size, setSize] = useState<(typeof sizes)[number]>("md");
	const [variant, setVariant] = useState<(typeof variants)[number]>("primary");
	const [state, setState] = useState("Ready");
	const [saved, setSaved] = useState(false);
	const busy = state === "Loading";
	return (
		<>
			<div className="ds-row ds-settings">
				{!soldOut && (
					<div>
						<label htmlFor="ds-variant">Variant</label>
						<Select
							id="ds-variant"
							value={variant}
							onChange={(e) => {
								setVariant(e.target.value as typeof variant);
								setSaved(false);
							}}
						>
							{variants.map((v) => (
								<option key={v} value={v}>
									{v[0].toUpperCase() + v.slice(1)}
								</option>
							))}
						</Select>
					</div>
				)}
				<div>
					<label htmlFor="ds-size">Size</label>
					<Select
						id="ds-size"
						value={size}
						onChange={(e) => {
							setSize(e.target.value as typeof size);
							setSaved(false);
						}}
					>
						{sizes.map((s) => (
							<option key={s} value={s}>
								{sizeLabels[s]}
							</option>
						))}
					</Select>
				</div>
				{!soldOut && (
					<div>
						<label htmlFor="ds-state">State</label>
						<Select
							id="ds-state"
							value={state}
							onChange={(e) => {
								setState(e.target.value);
								setSaved(false);
							}}
						>
							{["Ready", "Loading", "Disabled"].map((s) => (
								<option key={s}>{s}</option>
							))}
						</Select>
					</div>
				)}
			</div>
			<div className="ds-stage">
				{soldOut ? (
					<SoldOutButton size={size} />
				) : (
					<Button
						type="button"
						variant={variant}
						size={size}
						disabled={state !== "Ready"}
						aria-busy={busy}
						onClick={() => setSaved(!saved)}
					>
						{busy ? (
							<>
								<LoaderCircle
									aria-hidden="true"
									size={16}
									className="motion-safe:animate-spin"
								/>
								Saving…
							</>
						) : saved ? (
							<>
								<CircleCheck size={16} aria-hidden="true" />
								Saved
							</>
						) : (
							"Save example"
						)}
					</Button>
				)}
			</div>
			<Snippet>
				{example(soldOut ? "SoldOutButton" : "Button").split("\n")[0] +
					"\n\n" +
					(soldOut
						? `<SoldOutButton size="${size}" />`
						: `<Button type="button" variant="${variant}" size="${size}"${busy ? ' disabled aria-busy="true"' : state === "Disabled" ? " disabled" : " onClick={save}"}>${busy ? "Saving…" : "Save example"}</Button>`)}
			</Snippet>
		</>
	);
}

function IconLibrary() {
	const [query, setQuery] = useState("");
	const [selected, setSelected] = useState<IconName>("arrow-right");
	const filtered = iconNames.filter((n) =>
		n.includes(query.toLowerCase().trim()),
	);
	return (
		<>
			<label className="ds-field">
				Find an icon
				<input
					type="search"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Search by name"
				/>
			</label>
			<div className="ds-icons">
				{filtered.map((name) => (
					<button
						type="button"
						title={name}
						aria-label={name}
						key={name}
						aria-pressed={name === selected}
						onClick={() => setSelected(name)}
					>
						<Icon name={name} aria-hidden="true" />
					</button>
				))}
			</div>
			<output>
				{filtered.length
					? `${filtered.length} icons · selected ${selected}`
					: "No matching icons. Try arrow or book."}
			</output>
			<Snippet>{example("Icon").replace("arrow-right", selected)}</Snippet>
		</>
	);
}

function Demo({
	name,
	story,
}: {
	name: ComponentName;
	story: BlogPost;
}): ReactNode {
	const [on, setOn] = useState(false);
	const [version, setVersion] = useState<EffectVersion>("v4");
	const [step, setStep] = useState<(typeof steps)[number]>("Local");
	if (name === "Button" || name === "SoldOutButton")
		return <Buttons soldOut={name === "SoldOutButton"} />;
	if (name === "Icon") return <IconLibrary />;
	function display() {
		switch (name) {
			case "Link":
				return (
					<div className="ds-row">
						{(["inline", "nav", "footer", "subtle", "icon"] as const).map(
							(v) => (
								<Link
									key={v}
									variant={v}
									href={getAssetPath("/blog")}
									aria-label={v === "icon" ? "Open blog" : undefined}
								>
									{v === "icon" ? (
										<ArrowRight size={18} aria-hidden="true" />
									) : (
										v
									)}
								</Link>
							),
						)}
					</div>
				);
			case "VersionSwitch":
				return (
					<>
						<VersionSwitch value={version} onChange={setVersion} block={on} />
						<label>
							<input type="checkbox" checked={on} onChange={() => setOn(!on)} />{" "}
							Full width
						</label>
					</>
				);
			case "SegmentedControl":
				return (
					<>
						<SegmentedControl
							options={steps}
							value={step}
							onChange={setStep}
							disabled={on}
						/>
						<label>
							<input type="checkbox" checked={on} onChange={() => setOn(!on)} />{" "}
							Disabled
						</label>
					</>
				);
			case "ThemeToggle":
				return (
					<div className="ds-row">
						<ThemeToggle />
						<span>Applies to the whole site</span>
					</div>
				);
			case "FAQList":
				return (
					<FAQList
						items={[
							{
								question: "Can I start small?",
								answer: "Start with one boundary, such as an API request.",
							},
							{
								question: "Where do I find the tokens?",
								answer:
									"Download the kit at the top of this guide. It includes the CSS tokens.",
							},
						]}
					/>
				);
			case "CodeBlock":
				return (
					<>
						<label>
							<input type="checkbox" checked={on} onChange={() => setOn(!on)} />{" "}
							Plain text
						</label>
						<div className="ep-body">
							<CodeBlock filename="greet.ts" plain={on}>
								{
									'import { Effect } from "effect"\n\nconst greet = Effect.log("Hello, World!")\nEffect.runPromise(greet)'
								}
							</CodeBlock>
						</div>
					</>
				);
			case "StoryIntro":
				return (
					<div className="ds-story">
						<StoryIntro
							post={story}
							href={getAssetPath(`/blog/${story.slug}`)}
						/>
					</div>
				);
			case "Byline":
				return (
					<>
						<Byline post={story} compact={on} />
						<label>
							<input type="checkbox" checked={on} onChange={() => setOn(!on)} />{" "}
							Compact
						</label>
					</>
				);
			case "ResourceCard":
				return (
					<ResourceCard
						item={{
							title: "Effect documentation",
							description: "Start writing your first Effect program.",
							author: "Effect",
							category: "Learning",
							tags: ["Guide", "TypeScript"],
							url: "https://effect.website/docs/",
							dateAdded: "2026-01-01",
						}}
					/>
				);
			case "HeroCommandPanel":
				return <HeroCommandPanel />;
			case "Carousel":
				return (
					<Carousel
						id="ds-slides"
						label="Page examples"
						itemName="page"
						className="ds-slides"
					>
						{["Blog", "Play", "Enterprise"].map((page) => (
							<li key={page}>
								<Link href={getAssetPath(`/${page.toLowerCase()}`)}>
									{page}
								</Link>
							</li>
						))}
					</Carousel>
				);
			case "VideoButton":
				return (
					<VideoButton
						videoId="Zk8ceP_1vUY"
						title="Scaling Warp on Effect"
						className="ds-text-link"
					>
						Watch talk
					</VideoButton>
				);
			case "YouTubeEmbed":
			case "TweetEmbed":
				return (
					<>
						<Button type="button" onClick={() => setOn(!on)}>
							{on ? "Remove" : "Load"}{" "}
							{name === "TweetEmbed" ? "X post" : "YouTube player"}
						</Button>
						{on &&
							(name === "TweetEmbed" ? (
								<TweetEmbed
									tweetId="2125993366089273373"
									label="Effect UI announcement"
								/>
							) : (
								<YouTubeEmbed
									videoId="Zk8ceP_1vUY"
									title="Scaling Warp on Effect"
								/>
							))}
					</>
				);
			case "DancingStack":
				return (
					<div className="ds-row">
						<DancingStack size={84} still={!on} />
						<Button type="button" onClick={() => setOn(!on)}>
							{on ? "Pause" : "Play"} animation
						</Button>
						<span>Respects reduced motion</span>
					</div>
				);
			case "VolumeToggle":
				return (
					<div className="ds-sound">
						<Suspense fallback="Loading control…">
							<VolumeToggle
								previewOnly
								isMuted={!on}
								onToggle={() => setOn(!on)}
							/>
						</Suspense>
					</div>
				);
		}
	}
	return (
		<>
			<div className="ds-demo">{display()}</div>
			<Snippet>{example(name)}</Snippet>
		</>
	);
}

export function Explorer({ story }: { story: BlogPost }) {
	const [name, setName] = useState<ComponentName>("Button");
	useEffect(() => {
		function sync() {
			const selected = new URLSearchParams(location.search).get("component");
			setName(names.find((n) => n === selected) ?? "Button");
		}
		sync();
		window.addEventListener("popstate", sync);
		return () => window.removeEventListener("popstate", sync);
	}, []);
	const [, description, states] = catalog[name];
	return (
		<>
			<div className="ds-picker">
				<label htmlFor="ds-component">Choose a component</label>
				<Select
					id="ds-component"
					value={name}
					onChange={(e) => {
						const next = e.target.value as ComponentName;
						setName(next);
						const url = new URL(location.href);
						url.searchParams.set("component", next);
						url.hash = "components";
						history.replaceState(history.state, "", url);
					}}
				>
					{groups.map((group) => (
						<optgroup label={group} key={group}>
							{names
								.filter((key) => catalog[key][0] === group)
								.map((n) => (
									<option key={n} value={n}>
										{n}
									</option>
								))}
						</optgroup>
					))}
				</Select>
			</div>
			<div className="ds-box">
				<div className="ds-info" aria-live="polite">
					<h3>{name}</h3>
					<p>{description}</p>
					{name !== "Button" && name !== "SoldOutButton" && (
						<small>{states}</small>
					)}
				</div>
				<Demo key={name} name={name} story={story} />
			</div>
			<p className="ds-file">
				Source <code>{sourcePath(name)}</code>
			</p>
		</>
	);
}
