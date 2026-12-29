import {
	ArrowLeft,
	ArrowRight,
	ArrowUp,
	ArrowUpRight,
	Check,
	ChevronDown,
	Copy,
	List,
	Share2,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { BLOG_POSTS, type BlogPost, getPostUrl } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { BlogArtwork } from "./BlogArtwork";
import { StoryIntro } from "./BlogStory";
import { storyTitle, topicName, WEEKLY } from "./blogIndex";
import { CodeBlock } from "./DocsCode";
import { EffectUiContent } from "./EffectUiContent";
import { MarketingPage } from "./MarketingPage";
import "./blog-post.css";

/** Shared article styles for blog post bodies (also used by /styleguide). */
export const BLOG_ARTICLE_CLASS =
	"prose prose-zinc [&>:first-child]:!mt-0 prose-headings:font-semibold prose-h2:mt-14 prose-h2:mb-3 prose-h2:text-[1.5rem] prose-h2:leading-[1.33] prose-h2:tracking-[-0.012em] prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-[1.25rem] prose-h3:leading-[1.4] prose-h4:mt-7 prose-h4:mb-2.5 prose-h4:text-[1.0625rem] prose-h4:leading-[1.4] prose-p:my-5 prose-p:text-[1.0625rem] prose-p:leading-[1.6] prose-p:text-zinc-700 prose-a:text-zinc-900 prose-a:underline prose-a:decoration-zinc-300 prose-a:underline-offset-4 prose-a:transition-colors prose-a:duration-200 prose-a:hover:decoration-transparent prose-strong:text-zinc-900 prose-code:rounded-md prose-code:bg-zinc-200/60 prose-code:px-2 prose-code:py-1 prose-code:font-mono prose-code:text-sm prose-code:text-zinc-800 prose-code:before:content-none prose-code:after:content-none prose-pre:my-8 prose-pre:rounded-xl prose-pre:border prose-pre:border-zinc-800 prose-pre:bg-zinc-950 prose-pre:text-sm prose-pre:leading-[1.6] prose-pre:text-zinc-200 [&_pre_code]:rounded-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 prose-ul:my-5 prose-ol:my-5 prose-li:my-2 prose-li:text-[1.0625rem] prose-li:leading-[1.6] prose-li:text-zinc-700 prose-li:marker:text-zinc-400 prose-blockquote:my-10 prose-blockquote:border-none prose-blockquote:p-0 prose-blockquote:not-italic prose-blockquote:font-semibold prose-blockquote:text-[1.5rem] prose-blockquote:leading-[1.33] prose-blockquote:tracking-[-0.012em] prose-blockquote:text-zinc-900 [&>img]:my-12 prose-figure:my-12 prose-figcaption:mt-2 prose-figcaption:text-sm prose-figcaption:text-zinc-500 prose-table:my-8 prose-table:text-base prose-th:text-left prose-th:font-semibold prose-th:text-zinc-900 prose-td:text-zinc-700 prose-hr:my-12 prose-hr:border-zinc-200 dark:prose-invert dark:prose-p:text-zinc-400 dark:prose-a:text-zinc-200 dark:prose-a:decoration-zinc-400 dark:prose-strong:text-zinc-200 dark:prose-code:bg-zinc-800 dark:prose-code:text-zinc-200 dark:prose-li:text-zinc-400 dark:prose-li:marker:text-zinc-500 dark:prose-blockquote:text-zinc-200 dark:prose-figcaption:text-zinc-400 dark:prose-th:text-zinc-200 dark:prose-td:text-zinc-400 dark:prose-hr:border-zinc-800";

function PostArtwork({ post }: { post: BlogPost }) {
	const issue = post.tags.includes(WEEKLY) && post.title.match(/#(\d+)/)?.[1];
	const mark = issue || post.title.match(/\bv\d+\b/)?.[0];
	if (!mark) return <BlogArtwork post={post} />;
	return (
		<svg viewBox="0 0 400 240" aria-hidden="true">
			<defs>
				<pattern
					id="ep-halftone"
					width="5"
					height="5"
					patternUnits="userSpaceOnUse"
				>
					<circle cx="2.5" cy="2.5" r="2.12" fill="currentColor" />
				</pattern>
				<text
					id="ep-mark"
					fill="url(#ep-halftone)"
					x="194"
					y="174"
					textAnchor="middle"
					fontSize={issue ? 148 : 174}
					fontWeight="730"
					letterSpacing={issue ? "-0.035em" : "-0.06em"}
				>
					{mark}
				</text>
			</defs>
			<path
				d="M25 25h12m-6-6v12M363 25h12m-6-6v12M25 215h12m-6-6v12M363 215h12m-6-6v12"
				fill="none"
				stroke="currentColor"
				opacity=".35"
			/>
			<use href="#ep-mark" x="15" y="15" opacity=".07" />
			<use href="#ep-mark" x="10" y="10" opacity=".15" />
			<use href="#ep-mark" x="5" y="5" opacity=".28" />
			<use href="#ep-mark" />
		</svg>
	);
}

function ShareButtons({ title }: { title: string }) {
	const id = useId();
	const [url, setUrl] = useState("");
	const [feedback, setFeedback] = useState("");
	useEffect(() => setUrl(location.origin + location.pathname), []);
	useEffect(() => {
		if (!feedback) return;
		const timer = setTimeout(() => setFeedback(""), 2200);
		return () => clearTimeout(timer);
	}, [feedback]);
	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			setFeedback("Copied");
		} catch {
			setFeedback("Copy failed");
		}
	}
	const encoded = encodeURIComponent(url);
	return (
		<div className="ep-share">
			<button className="ep-trigger" type="button" popoverTarget={id}>
				<Share2 size={15} />
				Share
			</button>
			<div id={id} popover="auto" className="ep-popover">
				{" "}
				<button type="button" onClick={copy}>
					{feedback === "Copied" ? <Check size={15} /> : <Copy size={15} />}
					<span aria-live="polite">{feedback || "Copy link"}</span>
				</button>
				<a
					href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encoded}`}
					target="_blank"
					rel="noopener noreferrer"
				>
					<i aria-hidden="true" className="ri-twitter-x-line" />
					<span>Share on X</span>
				</a>
				<a
					href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`}
					target="_blank"
					rel="noopener noreferrer"
				>
					<i aria-hidden="true" className="ri-linkedin-fill" />
					<span>Share on LinkedIn</span>
				</a>
			</div>
		</div>
	);
}

function Contents() {
	const [items, setItems] = useState<HTMLElement[]>([]);
	const [active, setActive] = useState("");
	const disclosure = useRef<HTMLDetailsElement>(null);
	useEffect(() => {
		const headings = Array.from(
			document.querySelectorAll<HTMLElement>(".ep-body :is(h2,h3)[id]"),
		);
		setItems(headings);
		const update = () => {
			let current = headings[0]?.id ?? "";
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top > 120) break;
				current = heading.id;
			}
			setActive(current);
		};
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);
	const links = items.map((item) => (
		<a
			key={item.id}
			href={`#${item.id}`}
			aria-current={active === item.id ? "location" : undefined}
			className={item.tagName === "H3" ? "ep-sub" : undefined}
			onClick={() => {
				if (disclosure.current) disclosure.current.open = false;
			}}
		>
			{item.textContent}
		</a>
	));
	return (
		<nav className="ep-contents" aria-label="On this page">
			<div className="ep-desktop">
				<strong>On this page</strong>
				{links}
				<a className="ep-top" href="#post-top">
					<ArrowUp size={14} /> Back to top
				</a>
			</div>
			<details ref={disclosure}>
				<summary>
					<List size={16} /> On this page <ChevronDown size={16} />
				</summary>
				{links}
			</details>
		</nav>
	);
}

function PostNavigation({ post }: { post: BlogPost }) {
	const series = BLOG_POSTS.filter((item) =>
		item.tags.includes(post.tags[0]),
	).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
	const index = series.indexOf(post);
	if (series.length < 2) return null;
	return (
		<nav className="ep-related" aria-label="More in this series">
			{[series[index - 1], series[index + 1]].map((item, i) => {
				if (!item) return null;
				const url = getPostUrl(item);
				const external = url.startsWith("http");
				return (
					<a
						key={item.slug}
						href={external ? url : getAssetPath(url)}
						target={external ? "_blank" : undefined}
						rel={external ? "noopener noreferrer" : undefined}
					>
						<span>
							{i === 0 ? (
								<>
									<ArrowLeft size={15} />
									Previous
								</>
							) : (
								<>
									Next <ArrowRight size={15} />
								</>
							)}
						</span>
						<h3>{item.card?.title ?? storyTitle(item)}</h3>
						<span>
							{[
								item.authors.map((author) => author.name).join(", "),
								item.date,
								item.readingTime,
							]
								.filter(Boolean)
								.join(" · ")}
						</span>
					</a>
				);
			})}
		</nav>
	);
}

function ReleaseVideo({ name }: { name: "bundle-size-viz" | "core-package" }) {
	const [ready, setReady] = useState(false);
	const size = name === "bundle-size-viz";
	return (
		<div className="ep-media ef-panel overflow-hidden">
			{!ready && (
				<div className="ep-comparison">
					{size ? (
						<>
							<div>
								v3 <span style={{ width: "100%" }} />
								~70 kB
							</div>
							<div>
								v4 <span style={{ width: "28.57%" }} />
								~20 kB
							</div>
						</>
					) : (
						<div className="ep-packages">
							<span>
								@effect/platform
								<br />
								@effect/rpc
								<br />
								@effect/cluster
							</span>
							<ArrowRight aria-hidden="true" size={18} />
							<strong>effect</strong>
						</div>
					)}
				</div>
			)}
			<video
				muted
				controls
				autoPlay
				loop
				playsInline
				width="100%"
				hidden={!ready}
				aria-label={
					size
						? "Bundle size comparison between Effect v3 and v4"
						: "Packages consolidated in Effect v4"
				}
				src={`https://effect.website/video/${name}.mp4`}
				onLoadedData={() => setReady(true)}
				onError={() => setReady(false)}
			/>
		</div>
	);
}

function EffectV4BetaContent() {
	return (
		<>
			<h2 id="faster-runtime">Faster runtime. Leaner bundles.</h2>
			<p>
				The core fiber runtime has been rewritten from scratch to have lower
				memory overhead, faster execution, and simpler internals. Every Effect
				application benefits from these optimizations immediately.
			</p>

			<h3 id="bundle-size">Bundle size</h3>
			<p>
				A minimal program using Effect, Stream, and Schema drops from roughly{" "}
				<strong>70 kB</strong> in v3 to about <strong>20 kB</strong> in v4.
			</p>

			<CodeBlock>{`import { Effect } from "effect"

const program = Effect.gen(function* () {
  const result = yield* Effect.succeed(42)
  yield* Effect.log(\`The answer is \${result}\`)
})

Effect.runPromise(program)`}</CodeBlock>

			<ReleaseVideo name="bundle-size-viz" />

			<h2 id="one-version">One version. One ecosystem.</h2>

			<p>
				All Effect ecosystem packages now share a single version number and are
				released together. No more debugging version mismatches.
			</p>

			<h3 id="consolidated-core">A consolidated core</h3>
			<p>
				Functionality from <code>@effect/platform</code>,{" "}
				<code>@effect/rpc</code>, and <code>@effect/cluster</code> now lives
				directly inside <code>effect</code>.
			</p>

			<ReleaseVideo name="core-package" />

			<h2 id="unstable-modules">Unstable modules</h2>
			<p>
				New capabilities ship via <code>effect/unstable/*</code> import paths
				without committing to semver stability for evolving APIs.
			</p>

			<h2 id="beta-phase">The beta phase</h2>
			<p>
				This is a beta. APIs will evolve as we incorporate real-world feedback.
				If you're running Effect in production, v3 remains recommended for now.
			</p>

			<h2 id="migrating">Migrating from Effect v3</h2>
			<p>
				The core programming model is the same. Changes are in package
				organization, module versioning, and specific API details. See the{" "}
				<a
					href="https://github.com/Effect-TS/effect-smol/blob/main/MIGRATION.md"
					target="_blank"
					rel="noopener noreferrer"
				>
					migration guide
				</a>
				.
			</p>

			<h2 id="try-it-now">Try it now</h2>
			<p>
				Port a project or module and{" "}
				<a
					href="https://github.com/Effect-TS/effect-smol/issues"
					target="_blank"
					rel="noopener noreferrer"
				>
					file an issue
				</a>{" "}
				with what you find. Join the{" "}
				<a
					href="https://discord.gg/effect-ts"
					target="_blank"
					rel="noopener noreferrer"
				>
					Discord
				</a>{" "}
				to share your experience.
			</p>
		</>
	);
}

function Twie128Content() {
	return (
		<>
			<p>Hi Effecters!</p>
			<p>
				Welcome back to This Week In Effect (<strong>TWIE</strong>) - your
				weekly update of the latest developments in the Effect community and
				ecosystem.
			</p>
			<p>
				Effect is a powerful TypeScript library that helps developers build
				complex, synchronous, and asynchronous programs. One key feature that
				sets Effect apart is how it leverages structured concurrency to provide
				features such as async cancellation and safe resource management, making
				it easier to build robust, scalable, and efficient programs.
			</p>
			<p>
				To get started, below you'll find links to our documentation and our
				guide for installing Effect. Enjoy!
			</p>
			<ul>
				<li>
					<a
						href="https://effect.website/docs/getting-started/introduction/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Effect Documentation
					</a>
				</li>
				<li>
					<a
						href="https://effect.website/docs/getting-started/installation/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Installing Effect
					</a>
				</li>
			</ul>
			<p>
				<strong>Recent major updates:</strong>
			</p>
			<ul>
				<li>
					<a
						href="https://effect.website/blog/releases/effect/40-beta/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Effect v4 Beta
					</a>{" "}
					Release! 🚀
				</li>
				<li>
					<a
						href="https://github.com/Effect-TS/effect/releases/tag/%40effect%2Fai%400.27.0"
						target="_blank"
						rel="noopener noreferrer"
					>
						Effect AI SDK
					</a>{" "}
					Release.
				</li>
				<li>
					Durable workflows in TypeScript with{" "}
					<a
						href="https://github.com/Effect-TS/effect/tree/main/packages/effect/src/unstable/workflow"
						target="_blank"
						rel="noopener noreferrer"
					>
						<code>@effect/workflow</code>
					</a>{" "}
					- currently in alpha.
				</li>
				<li>
					6500+ community members on{" "}
					<a
						href="https://discord.gg/effect-ts"
						target="_blank"
						rel="noopener noreferrer"
					>
						Discord
					</a>
					.
				</li>
			</ul>

			<h2 id="technology">Technology</h2>

			<h3 id="effect-v4-beta-updates">Effect v4 Beta updates</h3>
			<p>
				The first full week on the canonical <code>Effect-TS/effect</code>{" "}
				repository was packed, with a thorough <code>Cron</code> hardening pass,
				fiber runtime fixes, new core APIs, and continued AI and HTTP
				improvements — here are the most notable changes that landed this week.
			</p>
			<ul>
				<li>
					<strong>Cron hardening</strong>: Validated <code>Cron.make</code>{" "}
					field restrictions, fixed <code>Cron.prev</code> month day rollover
					and weekday wrapping, fixed alias normalization, added day and weekday
					intersection semantics in the inspection representation, and corrected
					JSDoc examples and documentation accuracy.
				</li>
				<li>
					<strong>Fiber runtime fixes</strong>: Fixed fiber self-interruption
					from inside a running observer, cleaned up more references on fiber
					exit, and fixed <code>Fiber.joinAll</code> observers leaking on
					interruption. Also fixed cache lookup to only interrupt when all
					awaiters are gone.
				</li>
				<li>
					<strong>New core APIs</strong>: Added <code>Effect.reduce</code> for
					folding over a collection of effects, and added discriminants to{" "}
					<code>Schema.toTaggedUnion</code> for more precise tagged union
					encoding.
				</li>
				<li>
					<strong>Schema improvements</strong>: Simplified the displayed{" "}
					<code>Type</code>, <code>Encoded</code>, and <code>Iso</code> types of
					required readonly <code>Schema.Struct</code> fields for cleaner hover
					types in editors, and preserved nested class construction when
					applying constructor defaults.
				</li>
				<li>
					<strong>HTTP fixes</strong>: Fixed <code>HttpRouter</code> middleware
					context inference, routed multipart errors to HTTP responses, fixed
					published pre-response handler types, handled aborted HEAD responses
					during <code>NodeHttpServer</code> disposal, and fixed the OpenAPI
					generator's handling of recursive schema forward references.
				</li>
				<li>
					<strong>AI</strong>: Fixed OpenRouter dynamic tools sending an empty
					parameters schema, preserved OpenAI Responses cache write token usage,
					and restricted nightly AI codegen to Effect-TS repositories.
				</li>
				<li>
					<strong>SQL</strong>: Added <code>disablePreparedStatements</code>{" "}
					option to <code>@effect/sql-mysql2</code>, and avoided creating a
					table when it's not needed.
				</li>
				<li>
					<strong>CLI</strong>: Removed the doubled "Expected" prefix from{" "}
					<code>InvalidValue</code> messages, and preserved chained vitest
					helpers like <code>it.describe.each</code> through the <code>it</code>{" "}
					proxy.
				</li>
				<li>
					<strong>MutableList</strong>: Fixed <code>filter</code> empty-state
					handling to prevent incorrect state after filtering all elements.
				</li>
				<li>
					<strong>Internals</strong>: Ran a dependency audit, moved pnpm config,
					and upgraded TSTyche.
				</li>
			</ul>
			<p>
				You can follow the full changelog in the{" "}
				<a
					href="https://github.com/Effect-TS/effect/commits/main"
					target="_blank"
					rel="noopener noreferrer"
				>
					effect repository
				</a>
				.
			</p>
			<p>
				To catch up on more updates, check out{" "}
				<a
					href="https://effect.website/blog/tags/effect-v4-beta-recaps/"
					target="_blank"
					rel="noopener noreferrer"
				>
					<strong>Effect v4 Beta updates</strong>
				</a>
				.
			</p>
			<p>Other technical changes from the past week.</p>

			<h3 id="effect-core">Effect Core</h3>
			<ul>
				<li>
					<a
						href="https://github.com/Effect-TS/effect/pull/6507"
						target="_blank"
						rel="noopener noreferrer"
					>
						Suppress unhandled logs from timeout fibers
					</a>{" "}
					(Bug Fix)
				</li>
			</ul>

			<h2 id="cause-effect-podcast-episode-9">
				Cause &amp; Effect Podcast | Episode #9
			</h2>
			<p>
				<strong>Foldkit: An Effect-First Frontend Framework</strong>
			</p>
			<p>
				Devin Jameson joined Johannes Schickling on the Cause &amp; Effect
				podcast to talk about{" "}
				<a
					href="https://foldkit.dev/"
					target="_blank"
					rel="noopener noreferrer"
				>
					Foldkit
				</a>
				, an Effect-first frontend framework he's been building, inspired by Elm
				architecture. Devin and Johannes discussed why Foldkit takes a
				schema-first approach to frontend state, how it differs from React, how
				commands model side effects, and why this architecture may be especially
				useful in the age of AI-assisted coding.
			</p>
			<p>
				<a
					href="https://youtube.com/watch?v=MyKLh5CMpeY"
					target="_blank"
					rel="noopener noreferrer"
				>
					Watch the episode on YouTube →
				</a>
			</p>
			<p>
				The Cause &amp; Effect podcast, hosted by Johannes Schickling, features
				stories from software engineers and companies that use Effect in
				production and is available on{" "}
				<a
					href="https://www.youtube.com/@effect-ts"
					target="_blank"
					rel="noopener noreferrer"
				>
					YouTube
				</a>
				,{" "}
				<a
					href="https://x.com/EffectTS_/status/2079159381988626585"
					target="_blank"
					rel="noopener noreferrer"
				>
					X(Twitter)
				</a>
				, and audio platforms like{" "}
				<a
					href="https://open.spotify.com/episode/0xIquYRLjeHIwu1ZhvbmR9"
					target="_blank"
					rel="noopener noreferrer"
				>
					Spotify
				</a>{" "}
				and{" "}
				<a
					href="https://podcasts.apple.com/us/podcast/foldkit-an-effect-first-frontend-framework-9/id1781879869?i=1000777536363"
					target="_blank"
					rel="noopener noreferrer"
				>
					Apple Podcast
				</a>
				.
			</p>

			<h2 id="effect-website">Effect Website</h2>
			<p>
				We redesigned and rebuilt the Effect website!{" "}
				<a
					href="https://github.com/Effect-TS/website"
					target="_blank"
					rel="noopener noreferrer"
				>
					Check out the public repo
				</a>{" "}
				and feel free to post issues / pull requests there.
			</p>
			<p>
				The docs are still for Effect v3 for now. This new website gives us the
				foundation to build a much better documentation experience for Effect
				v4, which we'll continue developing as we move toward the release.
			</p>
			<blockquote>
				<p>
					We shipped a brand-new Effect website. Take it for a spin, click
					everything, and let us know what you think. Bugs, feedback, confusing
					bits, we want all of it.
				</p>
			</blockquote>
			<p>
				—{" "}
				<a
					href="https://twitter.com/EffectTS_/status/2080653731259920445"
					target="_blank"
					rel="noopener noreferrer"
				>
					Effect (@EffectTS_) on X
				</a>
			</p>

			<h2 id="community-highlights">Community Highlights</h2>
			<p>WELL WELL WELL LOOK HOW THE TURN TABLES -cit. Dillon Mulroy</p>
			<blockquote>
				<p>I am enjoying effect more and more these days</p>
			</blockquote>
			<p>
				—{" "}
				<a
					href="https://twitter.com/ThePrimeagen/status/2078203218807640075"
					target="_blank"
					rel="noopener noreferrer"
				>
					ThePrimeagen (@ThePrimeagen) on X
				</a>
			</p>
			<p>Effect 🧡 Cloudflare</p>
			<blockquote>
				<p>and Cloudflare (deployed another service today using Effect)</p>
			</blockquote>
			<p>
				—{" "}
				<a
					href="https://twitter.com/ericclemmons/status/2079736273036607822"
					target="_blank"
					rel="noopener noreferrer"
				>
					Eric Clemmons (@ericclemmons) on X
				</a>
			</p>
			<p>It's funny because it's true.</p>
			<blockquote>
				<p>
					the funny think about effect is that things that the @EffectTS_ team
					considers "unstable" are much more stable than most things that other
					folks consider "stable"
				</p>
			</blockquote>
			<p>
				—{" "}
				<a
					href="https://twitter.com/0xblacklight/status/2080036507558298070"
					target="_blank"
					rel="noopener noreferrer"
				>
					Kyle Mistele (@0xblacklight) on X
				</a>
			</p>
			<ul>
				<li>
					Building Loops for the Real World, by Kyle Mistele (HumanLayer) at AI
					Engineer World's Fair 2026.{" "}
					<a
						href="https://www.youtube.com/live/htM02KMNZnk?t=24389s"
						target="_blank"
						rel="noopener noreferrer"
					>
						Watch the livestream slot →
					</a>
				</li>
				<li>
					<strong>
						Effect.ts + GraphQL | Using Effect RPC to Serve GraphQL
					</strong>{" "}
					by Lucas Barake.{" "}
					<a
						href="https://youtube.com/watch?v=jgfS7s0XN6E"
						target="_blank"
						rel="noopener noreferrer"
					>
						Watch on YouTube →
					</a>
				</li>
				<li>
					Experimental project by Sandro Maglione: testing edge cases for the
					Machine module in Effect — fully type safe for your agent, fully
					explicit for you to read and understand.{" "}
					<a
						href="https://twitter.com/SandroMaglione/status/2079976425885475060"
						target="_blank"
						rel="noopener noreferrer"
					>
						See the thread on X →
					</a>
				</li>
				<li>
					<a
						href="https://github.com/mrtdurdenthe2/muster"
						target="_blank"
						rel="noopener noreferrer"
					>
						muster
					</a>{" "}
					- A keyboard-driven TUI for managing your GitHub issues across
					repositories, built with Effect. By mrtdurdenthe2.
				</li>
			</ul>

			<h2 id="effect-team-content-update">Effect Team Content Update</h2>
			<ul>
				<li>
					Effect v4 RC Prep, CLI Wizard Mode, HTTP API Patterns, Effect Office
					Hours 38 🔥{" "}
					<a
						href="https://youtube.com/watch?v=jgfS7s0XN6E"
						target="_blank"
						rel="noopener noreferrer"
					>
						Watch on YouTube →
					</a>
				</li>
				<li>
					Schema.struct vs Schema.class in V4, Schema.opaque vs Plain Struct
					schemas{" "}
					<a
						href="https://youtube.com/watch?v=6mNNOQlvYzI"
						target="_blank"
						rel="noopener noreferrer"
					>
						Watch on YouTube →
					</a>
				</li>
			</ul>

			<h2 id="effect-job-opportunities">Effect Job Opportunities</h2>
			<p>
				Looking for a role where you can work with Effect? We now have a
				dedicated Effect jobs page with open roles from companies using Effect.
				We'll keep it updated as new opportunities come in.
			</p>
			<p>
				<a
					href="https://www.effect.website/effect-jobs"
					target="_blank"
					rel="noopener noreferrer"
				>
					Explore Effect job opportunities →
				</a>
			</p>
			<p>
				New this week: <strong>Datapizza</strong> is hiring a Software Engineer
				in Milan, Italy.
			</p>
			<p>
				Disclaimer: Please note that these job postings are shared for
				informational purposes, and we encourage applicants to verify details
				directly with the hiring companies.
			</p>

			<h2 id="effect-merch-store">Effect Merch Store</h2>
			<p>
				The{" "}
				<a
					href="https://effect.website/merch"
					target="_blank"
					rel="noopener noreferrer"
				>
					Effect Merch Store
				</a>{" "}
				offers a selection of Effect-branded items designed for the community.
				All orders are processed and fully managed through{" "}
				<a
					href="https://www.printful.com/"
					target="_blank"
					rel="noopener noreferrer"
				>
					Printful
				</a>
				.
			</p>

			<h2 id="closing-notes">Closing Notes</h2>
			<p>
				That's all for this week. Thank you for being a vital part of our
				community. Your feedback is highly valued as we fine-tune this format.
				Feel free to share your thoughts, and we'll do our best to tailor it to
				the needs of our community.
			</p>
			<p>Effect Community Team</p>
		</>
	);
}

const content = {
	"effect-ui": EffectUiContent,
	"this-week-in-effect-128": Twie128Content,
	"effect-v4-beta": EffectV4BetaContent,
};

export function BlogPostPage({ slug }: { slug: string }) {
	const post = BLOG_POSTS.find((item) => item.slug === slug);
	const Body = content[slug as keyof typeof content];
	const blog = getAssetPath("/blog");
	if (!post || !Body)
		return (
			<MarketingPage path="/blog">
				<div className="ef-width py-20">
					<h1>Post not found</h1>
					<a href={blog}>Back to blog</a>
				</div>
			</MarketingPage>
		);
	return (
		<MarketingPage path="/blog">
			<div className="ef-width ep-post" id="post-top">
				<div className="ep-toolbar">
					<nav className="ep-trail" aria-label="Blog navigation">
						<a href={blog}>
							<ArrowLeft size={15} />
							Blog
						</a>
						{post.tags.map((tag) => (
							<a
								key={tag}
								href={`${blog}?category=${encodeURIComponent(tag)}#blog-grid`}
							>
								{topicName(tag)}
							</a>
						))}
					</nav>
					<ShareButtons title={post.title} />
				</div>
				<header className="ep-header">
					<StoryIntro post={post} />
					<div className="ep-art">
						<PostArtwork post={post} />
					</div>
				</header>
				<div className="ep-reading">
					<Contents />
					<article className="ep-body" aria-label={post.title}>
						<Body />
					</article>
				</div>
				<PostNavigation post={post} />
				<div className="ep-end">
					<a href={blog}>
						<ArrowLeft size={16} />
						All posts
					</a>
					<a
						href="https://discord.gg/effect-ts"
						target="_blank"
						rel="noopener noreferrer"
					>
						Join the conversation on Discord <ArrowUpRight size={16} />
					</a>
				</div>
			</div>
		</MarketingPage>
	);
}
