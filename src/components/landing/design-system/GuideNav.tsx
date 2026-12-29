import { ArrowUp, Search } from "lucide-react";
import { useEffect, useState } from "react";

const groups = [
	["Overview", ["overview", "principles"]],
	["Foundations", ["color", "type", "layout", "art", "motion"]],
	["Interface", ["components", "forms", "patterns", "comparison", "writing"]],
	[
		"Delivery",
		["accessibility", "agents", "governance", "review", "resources"],
	],
] as const;
export const sections = {
	overview: "Design system",
	principles: "Principles",
	color: "Color & tokens",
	type: "Typography",
	layout: "Layout & spacing",
	art: "Art direction",
	motion: "Motion",
	components: "Components",
	forms: "Forms & feedback",
	patterns: "Page patterns",
	comparison: "Do and avoid",
	writing: "Content design",
	accessibility: "Accessibility",
	agents: "AI instructions",
	governance: "Governance",
	review: "Review checklist",
	resources: "Downloads",
};
export type SectionId = keyof typeof sections;
export function GuideNav() {
	const [active, setActive] = useState("overview");
	const [query, setQuery] = useState("");
	const q = query.toLowerCase().trim();
	const filtered = groups
		.map(([group, ids]) => ({
			group,
			ids: ids.filter((id) =>
				`${sections[id]} ${group} ${id}`.toLowerCase().includes(q),
			),
		}))
		.filter((item) => item.ids.length);
	useEffect(() => {
		const targets = Object.keys(sections).map((id) =>
			document.getElementById(id),
		);
		function update() {
			let current = "overview";
			for (const item of targets)
				if (
					item &&
					item.getBoundingClientRect().top <=
						Math.min(200, window.innerHeight * 0.32)
				)
					current = item.id;
			if (
				window.innerHeight + window.scrollY >=
				document.documentElement.scrollHeight - 4
			)
				current = "resources";
			setActive(current);
		}
		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);
	useEffect(() => {
		const nav = document.querySelector<HTMLElement>(".ds-index");
		const link = nav?.querySelector<HTMLElement>(`a[href="#${active}"]`);
		if (!link || !nav || query) return;
		const box = link.getBoundingClientRect(),
			area = nav.getBoundingClientRect();
		if (box.top < area.top + 12 || box.bottom > area.bottom - 12)
			nav.scrollTop += box.top - area.top - area.height / 2;
	}, [active, query]);
	return (
		<nav className="ds-navigation" aria-label="Design system sections">
			<div className="ds-index">
				<label className="ds-search">
					<Search size={15} aria-hidden="true" />
					<input
						type="search"
						value={query}
						aria-label="Filter sections"
						placeholder="Find a section"
						onChange={(e) => setQuery(e.target.value)}
					/>
				</label>
				{filtered.map(({ group, ids }) => (
					<div key={group}>
						<span>{group}</span>
						{ids.map((id) => (
							<a
								href={`#${id}`}
								key={id}
								aria-current={active === id ? "location" : undefined}
								onClick={() => setQuery("")}
							>
								{sections[id]}
							</a>
						))}
					</div>
				))}
				{!filtered.length && (
					<p aria-live="polite">
						No sections found.{" "}
						<button
							type="button"
							className="ds-text-link"
							onClick={() => setQuery("")}
						>
							Clear search
						</button>
					</p>
				)}
			</div>
			<div className="ds-jump">
				<select
					aria-label="Jump to section"
					value={active}
					onChange={(e) => {
						location.hash = e.target.value;
						document.getElementById(e.target.value)?.scrollIntoView();
					}}
				>
					{groups.map(([group, ids]) => (
						<optgroup key={group} label={group}>
							{ids.map((id) => (
								<option key={id} value={id}>
									{sections[id]}
								</option>
							))}
						</optgroup>
					))}
				</select>
				<a href="#overview" aria-label="Back to top">
					<ArrowUp size={18} />
				</a>
			</div>
		</nav>
	);
}
