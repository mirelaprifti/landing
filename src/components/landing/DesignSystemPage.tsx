import { ArrowRight, Download } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getAssetPath } from "@/utils/assetPath";
import type { BlogPost } from "../../data/blog";
import { names } from "./design-system/catalog";
import { Explorer, Snippet } from "./design-system/Explorer";
import {
	AgentGuide,
	access,
	Comparisons,
	principles,
	Rows,
	Writing,
	workflow,
} from "./design-system/Guidance";
import { GuideNav, type SectionId, sections } from "./design-system/GuideNav";
import {
	ArtLab,
	CopyValue,
	FormLab,
	GridLab,
	MotionLab,
	Review,
} from "./design-system/Labs";
import { Illustration, MarketingPage } from "./MarketingPage";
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
	["Hover ink", "--ef-hover"],
	["Hover fill", "--ef-highlight"],
] as const;

function Section({
	id,
	description,
	children,
}: {
	id: Exclude<SectionId, "overview">;
	description: string;
	children: ReactNode;
}) {
	return (
		<section className="ds-section" id={id} aria-labelledby={`ds-${id}`}>
			<div className="ds-grid">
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
					<CopyValue value={`var(${token})`} label={token} />
					<code>{values[i]}</code>
				</li>
			))}
		</ul>
	);
}

const patterns = [
	[
		"Brand assets",
		"/brand-assets",
		"Pair clear asset previews with a direct download and usage guidance.",
	],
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
			<div className="ef-width ds-shell">
				<GuideNav />
				<div className="ds-content">
					<header id="overview" className="ds-intro">
						<div>
							<span className="ef-label">Effect website</span>
							<h1>Design system</h1>
							<p>
								Build pages that feel like Effect. Start with the shared
								foundations, try a component, and use the review checklist
								before shipping.
							</p>
							<div className="ds-actions">
								<Button
									href={getAssetPath("/styleguide/effect-design-system.zip")}
									download
									variant="primary"
								>
									<Download size={16} aria-hidden="true" />
									Download kit
								</Button>
								<Button href="#components" variant="secondary">
									Explore components <ArrowRight size={15} aria-hidden="true" />
								</Button>
							</div>
						</div>
						<Illustration art="layers" />
					</header>
					<Section
						id="principles"
						description="Give each page a clear task and let real examples carry the explanation."
					>
						<Rows items={principles} />
					</Section>
					<Section
						id="color"
						description="Switch themes in the navigation to see the current values. Select a token to copy its CSS variable."
					>
						<Palette />
						<p>
							Use ink for the message, secondary text for context, and thin
							rules for separation. Reserve color for syntax and meaningful
							states.
						</p>
						<Snippet language="CSS">{`.example {
  color: var(--ef-ink);
  background: var(--ef-panel);
  border: 1px solid var(--rule);
  border-radius: var(--ef-radius);
}`}</Snippet>
					</Section>
					<Section
						id="type"
						description="Use variable Inter for text and JetBrains Mono for labels, commands, and code. Choose heading levels by document structure."
					>
						{[
							["label", "Developer tools", "12px · 500 · 1.5"],
							["title", "Build with Effect", "38–60px · 570 · 1.07"],
							["section", "Built for production", "26–39px · 570 · 1.15"],
							["story", "Introducing Effect UI", "36–46px · 590 · 1.1"],
							[
								"prose",
								"Start with one boundary, such as a request that can fail.",
								"17–18px · 400 · 1.72",
							],
							["body", "Read the guide to get started.", "16px · 400 · 1.5"],
							["metadata", "Devin Jameson · Nov 27, 2026", "13–14px · 440–550"],
							["code", "bun add effect", "14px · 400 · 1.5"],
						].map(([role, copy, spec]) => (
							<div key={role} className="ds-sample">
								<span className={`ds-type-${role}`}>{copy}</span>
								<code>
									{role} · {spec}
								</code>
							</div>
						))}
						<p>
							Balance headings, keep introductions near 48–52 characters per
							line, and cap long-form reading at 720px. On phones, page titles
							use 34–46px and article titles use 28–38px.
						</p>
					</Section>
					<Section
						id="layout"
						description="Center a 1,180px frame including fluid gutters. Use full-width rules and align the content inside them."
					>
						<GridLab />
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
						<p>
							Start at 4px for paired details, 8px between an icon and label,
							12–16px within a group, and 20–24px between groups. The homepage
							uses a slightly wider 28–40px gap and 40–64px section padding.
						</p>
					</Section>
					<Section
						id="art"
						description="Choose a motif by meaning. Keep illustrations monochrome and let the surrounding space separate them from the copy."
					>
						<ArtLab />
						<p>
							Use fine, even contour lines or a single halftone pitch. Keep the
							focal point legible at 320px. For logo rows, compare visual weight
							and descenders in both themes. Use the{" "}
							<a href={getAssetPath("/brand-assets")}>approved brand assets</a>.
						</p>
					</Section>
					<Section
						id="motion"
						description="Motion should explain a change, preserve position, or provide feedback. Replay the reference transitions below."
					>
						<MotionLab />
					</Section>
					<Section
						id="components"
						description={`Explore ${names.length} shared components. Try the controls, then open the code for imports and usage. Examples with state expect the surrounding page to provide data and handlers.`}
					>
						<Explorer story={story} />
					</Section>
					<Section
						id="forms"
						description="Test an empty submission, a valid draft, a failed save, and a retry. Open the reset dialog and dismiss it with Escape."
					>
						<FormLab />
					</Section>
					<Section
						id="patterns"
						description="Open the closest existing page to compare its shell, first action, and behavior on narrow screens."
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
						<Snippet>{`import { MarketingPage, PageIntro, Action } from "@/components/landing/MarketingPage"

<MarketingPage path="/example">
  <PageIntro label="Developer tools" title="Explore Effect"
    description="Inspect a working example." art="layers">
    <Action href="/play">Open playground</Action>
  </PageIntro>
</MarketingPage>`}</Snippet>
					</Section>
					<Section
						id="comparison"
						description="Compare the same content with one design decision changed at a time."
					>
						<Comparisons />
					</Section>
					<Section
						id="writing"
						description="Help the reader decide what to do next."
					>
						<Writing />
					</Section>
					<Section
						id="accessibility"
						description="Target WCAG 2.2 AA. Combine automated scans with keyboard, zoom, forced colors, captions, and screen-reader testing."
					>
						<Rows items={access} />
					</Section>
					<Section
						id="agents"
						description="Give coding agents the same starting point as the team."
					>
						<AgentGuide />
					</Section>
					<Section
						id="governance"
						description="Keep one source for each value and one documented behavior for each reusable pattern."
					>
						<Rows items={workflow} />
					</Section>
					<Section
						id="review"
						description="Review the changed page and one unchanged sibling. Mark a check only after you’ve verified it."
					>
						<Review />
					</Section>
					<Section
						id="resources"
						description="Start with the complete kit or download individual references. The starter page works without the prototype."
					>
						<ul className="ds-downloads">
							{[
								["effect-design-system.zip", "Complete kit"],
								["DESIGN.md", "Design guide"],
								["effect-tokens.css", "CSS tokens"],
								["COMPONENTS.md", "Component reference"],
								["AGENTS.md", "Coding agent instructions"],
								["REVIEW.md", "Review and change templates"],
							].map(([file, label]) => (
								<li key={file}>
									<a href={getAssetPath(`/styleguide/${file}`)} download={file}>
										<Download size={16} aria-hidden="true" />
										{label}
										<code>{file}</code>
									</a>
								</li>
							))}
						</ul>
						<a className="ds-legacy" href={getAssetPath("/styleguide/legacy")}>
							Legacy reference for migration{" "}
							<ArrowRight size={15} aria-hidden="true" />
						</a>
					</Section>
				</div>
			</div>
		</MarketingPage>
	);
}
