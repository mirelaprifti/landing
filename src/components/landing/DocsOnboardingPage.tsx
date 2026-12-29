import {
	ArrowDown,
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	Braces,
	SquareTerminal,
} from "lucide-react";
import { CodeBlock } from "./DocsCode";
import { DocsLayout } from "./DocsLayout";
import { docsHref, learningPath } from "./docsLinks";
import { EffectTypeFigure } from "./EffectTypeFigure";

const TOC = [
	{ id: "overview", label: "Overview" },
	{ id: "why-effect", label: "Why Effect?" },
	{ id: "learning-path", label: "Your learning path" },
	{ id: "first-program", label: "Your first program" },
	{ id: "keep-going", label: "Keep going" },
	{ id: "join-our-community", label: "Community" },
];

const FIRST_PROGRAM = `import { Effect } from "effect"

const program = Effect.gen(function* () {
  const name = yield* Effect.succeed("world")
  yield* Effect.log("Hello, " + name + "!")
})

Effect.runPromise(program)`;

const destinations = [
	{ title: "Guides", href: "/docs/introduction", icon: BookOpen },
	{ title: "API reference", href: "/docs/api/v4", icon: Braces },
	{ title: "Playground", href: "/play", icon: SquareTerminal },
];

// Both halves use the same curved page profile, mirrored about the spine.
function OpenBook() {
	return (
		<svg
			className="ed-book"
			viewBox="0 0 256 176"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.15"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{[1, -1].map((side) => (
				<g key={side} transform={`translate(128 0) scale(${side} 1)`}>
					{Array.from({ length: 15 }, (_, i) => {
						const t = i / 14;
						const x = 120 - 60 * t * t;
						const y = 60 - 54 * t;
						return (
							<path
								key={i}
								opacity={0.45 + t * 0.5}
								d={`M0 74 Q${42 - t * 18} ${49 - t * 34} ${x} ${y} v94 Q${42 - t * 18} ${143 - t * 34} 0 168 Z`}
							/>
						);
					})}
				</g>
			))}
		</svg>
	);
}

export function DocsOnboardingPage() {
	return (
		<DocsLayout
			activeSlug="onboarding"
			versionHrefs={{ v3: "https://effect.website/docs/v3/onboarding" }}
			tocItems={TOC}
		>
			<article className="ed-welcome">
				<header id="overview">
					<p className="ed-kicker ed-path">Onboarding</p>
					<h1>Welcome to Effect</h1>
					<p className="ed-lead">
						Effect is a TypeScript library for building reliable applications.
						It brings error handling, concurrency and resource management into
						one programming model.
					</p>
					<div className="ed-actions">
						<a href="#learning-path">
							Start learning <ArrowDown size={15} aria-hidden="true" />
						</a>
						<a href={docsHref("/docs/installation")}>
							Installation <ArrowUpRight size={15} aria-hidden="true" />
						</a>
					</div>
					<OpenBook />
				</header>

				<section id="why-effect">
					<h2>Why Effect?</h2>
					<p>
						When you look up a user, <code>Promise&lt;User&gt;</code> tells you
						what you’ll get back on success. With Effect, TypeScript also tracks
						what can go wrong and which services you need.
					</p>
					<figure
						className="ed-type"
						aria-label="The three parts of an Effect type"
					>
						<EffectTypeFigure showExample={false} />
					</figure>
					<p>
						As you combine effects, <code>NotFound</code> stays in the type
						until you handle the error. <code>Database</code> stays until you
						provide the service.
					</p>
				</section>

				<section id="learning-path">
					<h2>Your learning path</h2>
					<ol className="ed-steps">
						{learningPath.map(({ slug, label, description }, i) => (
							<li key={slug}>
								<a href={docsHref(`/docs/${slug}`)}>
									<span className="ed-count" aria-hidden="true">
										{String(i + 1).padStart(2, "0")}
									</span>
									<span>
										<strong>{label}</strong>
										{description}
									</span>
									<ArrowUpRight size={17} aria-hidden="true" />
								</a>
							</li>
						))}
					</ol>
				</section>

				<section id="first-program">
					<h2>Your first program</h2>
					<p>
						Use <code>Effect.gen</code> to describe the steps. They run when you
						call <code>Effect.runPromise</code>.
					</p>
					<CodeBlock filename="main.ts">{FIRST_PROGRAM}</CodeBlock>
				</section>

				<section id="keep-going">
					<h2>Keep going</h2>
					<div className="ed-destinations">
						{destinations.map(({ title, href, icon: Glyph }) => (
							<a key={href} href={docsHref(href)}>
								<Glyph size={17} aria-hidden="true" />
								{title}
								<ArrowRight size={16} aria-hidden="true" />
							</a>
						))}
					</div>
				</section>
				<section id="join-our-community">
					<h2>Join the community</h2>
					<p>
						Ask a question, share your project or get feedback from other
						developers on <a href="https://discord.gg/effect-ts">Discord</a>.
					</p>
				</section>
				<a className="ed-next" rel="next" href={docsHref("/docs/why-effect")}>
					<span className="ed-kicker">Next</span> Why Effect?{" "}
					<ArrowRight size={16} aria-hidden="true" />
				</a>
			</article>
		</DocsLayout>
	);
}
