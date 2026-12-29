import {
	Braces,
	ChartNoAxesGantt,
	CircleAlert,
	Clock3,
	GitFork,
	Plug,
} from "lucide-react";
import { ModelChange } from "./ModelChange";
import "./why-effect.css";

const features = [
	[CircleAlert, "Typed errors", "See which failures you need to handle."],
	[Plug, "Dependency injection", "Catch missing services at compile time."],
	[
		GitFork,
		"Structured concurrency",
		"Cancel child tasks when a request ends.",
	],
	[Braces, "Unified schema", "Share validation across client and server."],
	[Clock3, "Scheduling", "Retry temporary failures with backoff."],
	[
		ChartNoAxesGantt,
		"Built-in tracing",
		"Follow a request across async tasks.",
	],
] as const;

export function WhyEffect() {
	return (
		<section id="why-effect" className="ef-why" aria-labelledby="why-title">
			<header className="ef-why-intro">
				<div className="ef-label">Why Effect</div>
				<h2 id="why-title">Keep complexity in&nbsp;check as you scale.</h2>
				<p>
					A hosted AI model needs an API key and can hit rate limits. Effect
					tracks both in the type, so TypeScript flags the code that needs to
					change.
				</p>
			</header>
			<ModelChange />
			<dl className="ef-why-features">
				{features.map(([Icon, name, description]) => (
					<div key={name}>
						<dt>
							<Icon size={17} strokeWidth={1.65} aria-hidden="true" />
							{name}
						</dt>
						<dd>{description}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
