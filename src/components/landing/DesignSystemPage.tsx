import { ArrowRight, Download } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getAssetPath } from "@/utils/assetPath";
import type { BlogPost } from "../../data/blog";
import { StoryIntro } from "./BlogStory";
import { CodeBlock } from "./DocsCode";
import { MarketingPage, PageIntro, SectionLinks } from "./MarketingPage";
import "./blog-post.css";
import "./design-system.css";

const colors = [
	["Ink", "--ef-ink"],
	["Secondary", "--secondary"],
	["Focus", "--accent-ink"],
	["Divider", "--rule"],
	["Surface", "--surface"],
	["Panel", "--ef-panel"],
	["Page", "--page-fade"],
] as const;

const sections = {
	color: "Color",
	type: "Typography",
	layout: "Layout",
	components: "Components",
	patterns: "Page patterns",
	review: "Review",
};

function Section({
	id,
	description,
	children,
}: {
	id: keyof typeof sections;
	description: string;
	children: ReactNode;
}) {
	return (
		<section className="ds-section" id={id} aria-labelledby={`ds-${id}`}>
			<div className="ef-width ds-grid">
				<header>
					<h2 id={`ds-${id}`}>{sections[id]}</h2>
					<p>{description}</p>
				</header>
				<div className="ds-examples">{children}</div>
			</div>
		</section>
	);
}

function Palette() {
	const ref = useRef<HTMLUListElement>(null);
	const [values, setValues] = useState<string[]>([]);
	useEffect(() => {
		const list = ref.current;
		if (!list) return;
		const read = () => {
			const style = getComputedStyle(list);
			setValues(
				colors.map(([, token]) => style.getPropertyValue(token).trim()),
			);
		};
		read();
		const observer = new MutationObserver(read);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});
		return () => observer.disconnect();
	}, []);
	return (
		<ul className="ds-palette" ref={ref}>
			{colors.map(([name, token], i) => (
				<li key={token}>
					<span
						className="ds-swatch"
						style={{ backgroundColor: `var(${token})` }}
					/>
					<strong>{name}</strong>
					<code>{token}</code>
					<code>{values[i]}</code>
				</li>
			))}
		</ul>
	);
}

const patterns = [
	[
		"Homepage",
		"/",
		"Lead with one promise. Follow it with customer logos and a working example.",
	],
	[
		"Enterprise",
		"/enterprise",
		"Align the timeline and FAQ on the same pair of columns.",
	],
	[
		"Blog",
		"/blog",
		"Feature one story. Give each series its own space. Keep topics on the right.",
	],
	[
		"Article",
		"/blog/effect-ui",
		"Reuse the byline and summary. Collapse the outline above the article on phones.",
	],
	[
		"Documentation",
		"/docs/v4/onboarding",
		"Keep navigation, content, and the local outline distinct.",
	],
	[
		"Playground",
		"/play",
		"Keep the file name, source, and output visible while switching examples.",
	],
] as const;

export function DesignSystemPage({ story }: { story: BlogPost }) {
	return (
		<MarketingPage path="/styleguide">
			<PageIntro
				label="Effect website"
				title="Design system"
				art="layers"
				description="A shared reference for building and updating Effect pages. Use the theme switch to compare the same components in light and dark."
			>
				{(["DESIGN.md", "effect-tokens.css"] as const).map((file, i) => (
					<Button
						key={file}
						variant={i ? "secondary" : "primary"}
						href={getAssetPath(`/styleguide/${file}`)}
						download={file}
					>
						<Download size={16} aria-hidden="true" />
						{i ? "CSS tokens" : "Design guide"}
					</Button>
				))}
			</PageIntro>
			<SectionLinks>
				{Object.entries(sections).map(([id, label]) => (
					<a href={`#${id}`} key={id}>
						{label}
					</a>
				))}
			</SectionLinks>
			<Section
				id="color"
				description="Use ink for the message, secondary text for context, and thin rules for separation. Save color for code and meaningful states."
			>
				<Palette />
			</Section>
			<Section
				id="type"
				description="Inter carries the reading hierarchy. Use JetBrains Mono for short labels, commands, and code."
			>
				<div className="ds-sample">
					<span className="ef-label">Developer tools</span>
					<code>Label · 12 / 18</code>
				</div>
				<div className="ds-sample">
					<h2>Built for production</h2>
					<code>Section · 26–39</code>
				</div>
				<div className="ds-sample">
					<p>Use a short summary to help readers decide where to go next.</p>
					<code>Body · 16 / 24</code>
				</div>
				<div className="ds-sample">
					<code>bun add effect</code>
					<code>Code · 14 / 21</code>
				</div>
			</Section>
			<Section
				id="layout"
				description="Center the page within 1,180 pixels, including fluid side gutters. Reuse the column edges across adjacent sections."
			>
				<figure className="ds-layout">
					<div aria-hidden="true">
						<span>2fr</span>
						<span>3fr</span>
					</div>
					<figcaption>
						Enterprise detail row · Stack at 740px and below.
					</figcaption>
				</figure>
				<dl className="ds-spacing">
					{[
						["Page gutter", "--page-gutter", "18–40px"],
						["Column gap", "--content-gap", "24–36px"],
						["Section padding", "--section-space", "36–64px"],
					].map(([label, variable, range]) => (
						<div key={variable}>
							<dt>{label}</dt>
							<dd>
								<code>{variable}</code>
								<span style={{ width: `var(${variable})` }} />
								<code>{range}</code>
							</dd>
						</div>
					))}
				</dl>
			</Section>
			<Section
				id="components"
				description="Use one primary action per task. Keep the same hierarchy for hover, keyboard focus, and touch."
			>
				<div className="ds-actions">
					<Button variant="primary" href={getAssetPath("/play")}>
						Open playground
					</Button>
					<Button
						variant="secondary"
						href={getAssetPath("/docs/v4/onboarding")}
					>
						Read the docs
					</Button>
					<Button variant="ghost" href={getAssetPath("/brand-assets")}>
						Brand assets <ArrowRight size={15} aria-hidden="true" />
					</Button>
				</div>
				<div className="ep-body">
					<CodeBlock>
						{
							'import { Effect } from "effect"\n\nconst greet = Effect.log("Hello, World!")\nEffect.runPromise(greet)'
						}
					</CodeBlock>
				</div>
				<div className="ef-panel ds-story">
					<StoryIntro post={story} href={getAssetPath(`/blog/${story.slug}`)} />
				</div>
			</Section>
			<Section
				id="patterns"
				description="Start from the closest existing page. Follow its reading order, widths, and behavior on narrow screens."
			>
				<ul className="ds-patterns">
					{patterns.map(([name, path, description]) => (
						<li key={path}>
							<a href={getAssetPath(path)}>
								<strong>{name}</strong>
								<span>{description}</span>
								<ArrowRight size={16} aria-hidden="true" />
							</a>
						</li>
					))}
				</ul>
			</Section>
			<Section
				id="review"
				description="Review a changed page alongside an existing one before sharing it with the team."
			>
				<ul className="ds-review">
					<li>
						Check both themes, long titles, missing artwork, and empty results.
					</li>
					<li>
						Test at 320, 390, 768, 1024, and 1440px. Check zoom and reduced
						motion.
					</li>
					<li>
						Use Tab, Enter, and Escape. Check focus return, screen-reader
						announcements, and contrast.
					</li>
					<li>
						Update shared tokens, examples, and the design guide together.
					</li>
				</ul>
				<a className="ds-legacy" href={getAssetPath("/styleguide/legacy")}>
					Legacy reference for migration{" "}
					<ArrowRight size={15} aria-hidden="true" />
				</a>
			</Section>
		</MarketingPage>
	);
}
