import { Check, Copy, Download, Search } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getAssetPath } from "@/utils/assetPath";
import type { BlogPost } from "../../data/blog";
import { Explorer } from "./design-system/Explorer";
import { MarketingPage } from "./MarketingPage";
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

const sections = {
	color: "Color",
	type: "Typography",
	layout: "Spacing & shape",
	components: "Components",
};
function Section({
	id,
	description,
	children,
}: {
	id: keyof typeof sections;
	description?: string;
	children: ReactNode;
}) {
	return (
		<section className="ds-section" id={id} aria-labelledby={`ds-${id}`}>
			<div className="ds-grid">
				<header>
					<h2 id={`ds-${id}`}>{sections[id]}</h2>
					{description && <p>{description}</p>}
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

function CopyValue({ value, label }: { value: string; label: string }) {
	const [status, setStatus] = useState("");
	useEffect(() => {
		if (!status) return;
		const id = setTimeout(() => setStatus(""), 1800);
		return () => clearTimeout(id);
	}, [status]);
	return (
		<button
			type="button"
			className="ds-copy"
			title={value}
			aria-label={`Copy ${label}${status ? `, ${status}` : ""}`}
			onClick={async () => {
				try {
					await navigator.clipboard.writeText(value);
					setStatus("Copied");
				} catch {
					setStatus("Copy failed");
				}
			}}
		>
			<code>{label}</code>
			{status === "Copied" ? (
				<Check size={14} aria-hidden="true" />
			) : (
				<Copy size={14} aria-hidden="true" />
			)}
			<span
				aria-live="polite"
				className={status === "Copy failed" ? "" : "sr-only"}
			>
				{status}
			</span>
		</button>
	);
}

export function DesignSystemPage({ story }: { story: BlogPost }) {
	return (
		<MarketingPage path="/styleguide">
			<div className="ef-width ds-shell">
				<header className="ds-intro">
					<h1>Design system</h1>
					<div className="ds-links">
						<a href={getAssetPath("/brand-assets")}>Brand assets</a>
						<Button
							href={getAssetPath("/styleguide/effect-design-system.zip")}
							download
							variant="secondary"
							size="sm"
						>
							<Download size={15} aria-hidden="true" />
							Download kit
						</Button>
					</div>
				</header>
				<Section id="color">
					<Palette />
				</Section>
				<Section
					id="type"
					description="Inter for text. JetBrains Mono for labels and code."
				>
					{[
						["label", "Developer tools", "12px · 500 · 1.5"],
						["title", "Build with Effect", "34–60px · 570 · 1.07"],
						["section", "Built for production", "26–39px · 570 · 1.15"],
						["story", "Introducing Effect UI", "28–46px · 590 · 1.1"],
						["prose", "A request can fail.", "17–18px · 400 · 1.72"],
						["body", "Read the guide.", "16px · 400 · 1.5"],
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
				</Section>
				<Section id="layout" description="1,180px frame · 720px text width">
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
						<div>
							<dt>Divider</dt>
							<dd>
								<code>--rule</code>
								<i className="ds-divider" aria-hidden="true" />
								<code>1px</code>
							</dd>
						</div>
						<div>
							<dt>Corner radius</dt>
							<dd>
								<code>Control · Feature</code>
								<span className="ds-corners" aria-hidden="true">
									<i />
									<i />
								</span>
								<code>8px · 12px</code>
							</dd>
						</div>
						<div>
							<dt>Focus ring</dt>
							<dd>
								<code>Width · Offset</code>
								<i className="ds-focus" aria-hidden="true" />
								<code>2px · 3px</code>
							</dd>
						</div>
					</dl>
				</Section>
				<Section id="components">
					<div className="ds-icon-spec">
						<span>Lucide</span>
						{[14, 16, 20].map((size) => (
							<span key={size}>
								<Search size={size} aria-hidden="true" />
								<code>{size}px</code>
							</span>
						))}
						<code>Stroke 2</code>
					</div>
					<Explorer story={story} />
				</Section>
			</div>
		</MarketingPage>
	);
}
