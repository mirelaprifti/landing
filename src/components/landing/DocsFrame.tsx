import { ChevronDown, List, PanelLeft, Search } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { EffectVersion } from "@/components/ui/VersionSwitch";
import { type DocsSectionKey, DocsSectionSwitch } from "./DocsSectionSwitch";
import {
	DocsLegacyNotice,
	type DocsVersionHrefs,
	DocsVersionMenu,
} from "./DocsVersionMenu";
import { Footer } from "./Footer";
import { Navigation } from "./Navigation";
import "./docs.css";

type Heading = { id: string; label: string; depth?: number };
type Panel = "browse" | "outline";

export function DocsGroup({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<details className="ed-group" open>
			<summary>
				{title}
				<ChevronDown size={14} aria-hidden="true" />
			</summary>
			<ul>{children}</ul>
		</details>
	);
}

// Search the document-ordered headings in logarithmic time, even on very
// long module pages. A fixed activation line also works on upward scroll.
function PageOutline({ items }: { items: Heading[] }) {
	const [active, setActive] = useState(items[0]?.id);
	const [query, setQuery] = useState("");
	const list = useRef<HTMLUListElement>(null);
	useEffect(() => {
		const headings = items
			.map(({ id }) => document.getElementById(id))
			.filter((el): el is HTMLElement => el !== null);
		if (!headings.length) return;
		let frame = 0;
		const activationLine = () =>
			parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 10;
		let line = activationLine();
		function measure() {
			frame = 0;
			let lo = 0;
			let hi = headings.length;
			while (lo < hi) {
				const mid = (lo + hi) >>> 1;
				if (headings[mid].getBoundingClientRect().top <= line) lo = mid + 1;
				else hi = mid;
			}
			const atEnd =
				window.scrollY + window.innerHeight >=
				document.documentElement.scrollHeight - 2;
			// Short final sections may share the same scroll position.
			if (atEnd) {
				const target = headings.find((h) => h.id === location.hash.slice(1));
				if (target && target.getBoundingClientRect().top >= line - 12) {
					setActive(target.id);
					return;
				}
			}
			setActive(headings[atEnd ? headings.length - 1 : Math.max(0, lo - 1)].id);
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(measure);
		}
		const observer = new ResizeObserver(() => {
			line = activationLine();
			schedule();
		});
		observer.observe(document.body);
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("hashchange", schedule);
		return () => {
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("hashchange", schedule);
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	}, [items]);

	useEffect(() => {
		const nav = list.current;
		const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
		if (!nav || !link || query || nav.contains(document.activeElement)) return;
		const { top, bottom } = link.getBoundingClientRect();
		const box = nav.getBoundingClientRect();
		if (top < box.top || bottom > box.bottom)
			nav.scrollTop += top - box.top - box.height / 3;
	}, [active, query]);

	const term = query.trim().toLowerCase();
	const visible = term
		? items.filter((item) => item.label.toLowerCase().includes(term))
		: items;
	return (
		<>
			<h2 className="ed-kicker">On this page</h2>
			{items.length > 14 && (
				<label className="ed-filter">
					<Search size={15} aria-hidden="true" />
					<input
						type="search"
						aria-label="Filter this page"
						placeholder="Filter this page"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
					/>
				</label>
			)}
			<ul ref={list} className="ed-outline-list">
				{visible.map(({ id, label, depth }) => (
					<li key={id}>
						<a
							title={depth ? label : undefined}
							href={`#${id}`}
							aria-current={active === id ? "location" : undefined}
							className={depth ? "ed-symbol" : undefined}
							style={
								depth && !term ? { paddingLeft: 14 + depth * 10 } : undefined
							}
						>
							{label}
						</a>
					</li>
				))}
				{visible.length === 0 && <li role="status">No matches</li>}
			</ul>
		</>
	);
}

export function DocsFrame({
	section,
	version,
	versionHrefs,
	tocItems,
	sidebar,
	children,
}: {
	section: DocsSectionKey;
	version: EffectVersion;
	versionHrefs: DocsVersionHrefs;
	tocItems?: Heading[];
	sidebar: ReactNode;
	children: ReactNode;
}) {
	const [panel, setPanel] = useState<Panel | null>(null);
	const root = useRef<HTMLDivElement>(null);
	const outline = !!tocItems?.length;

	useEffect(() => {
		const rail = root.current?.querySelector<HTMLElement>("#ed-browse");
		const current = rail?.querySelector<HTMLElement>('[aria-current="page"]');
		if (
			rail &&
			current &&
			current.offsetTop > rail.clientHeight - current.offsetHeight
		) {
			rail.scrollTop = current.offsetTop - rail.clientHeight / 3;
		}
	}, []);

	useEffect(() => {
		if (!panel) return;
		const trigger = root.current?.querySelector<HTMLButtonElement>(
			'[aria-expanded="true"][data-panel-toggle]',
		);
		const nav = document.getElementById(`ed-${panel}`);
		const desktop = window.matchMedia("(min-width: 64rem)");
		const close = () => setPanel(null);
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") {
				close();
				trigger?.focus();
			}
		}
		function dismiss(e: Event) {
			if (
				e.target instanceof Element &&
				!e.target.closest(".ed-mobile") &&
				!nav?.contains(e.target)
			)
				close();
		}
		nav?.focus({ preventScroll: true });
		const selected = nav?.querySelector<HTMLElement>(
			'[aria-current="location"], [aria-current="page"]',
		);
		if (selected) selected.scrollIntoView({ block: "nearest" });
		function onSelect(event: MouseEvent) {
			if (event.target instanceof Element && event.target.closest("a")) close();
		}
		nav?.addEventListener("click", onSelect);
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", dismiss);
		document.addEventListener("focusin", dismiss);
		desktop.addEventListener("change", close);
		return () => {
			nav?.removeEventListener("click", onSelect);
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", dismiss);
			document.removeEventListener("focusin", dismiss);
			desktop.removeEventListener("change", close);
		};
	}, [panel]);

	const toggle = (key: Panel, label: string, icon: ReactNode) => (
		<button
			type="button"
			data-panel-toggle
			aria-controls={`ed-${key}`}
			aria-expanded={panel === key}
			onClick={() => setPanel(panel === key ? null : key)}
		>
			{icon}
			{label}
			<ChevronDown size={14} aria-hidden="true" />
		</button>
	);

	return (
		<div className="ed-docs antialiased" ref={root} data-panel={panel}>
			<a href="#main-content" className="ed-skip">
				Skip to main content
			</a>
			<Navigation
				activePath="/docs"
				wide
				versionMenu={<DocsVersionMenu value={version} hrefs={versionHrefs} />}
			/>
			<div className="ed-mobile">
				{toggle(
					"browse",
					"Browse docs",
					<PanelLeft size={16} aria-hidden="true" />,
				)}
				{outline &&
					toggle(
						"outline",
						"On this page",
						<List size={16} aria-hidden="true" />,
					)}
			</div>
			{panel && <div className="ed-shade" aria-hidden="true" />}
			<div className="ed-grid" data-outline={outline || undefined}>
				<nav
					aria-label={section === "api" ? "API packages" : "Docs navigation"}
					id="ed-browse"
					tabIndex={-1}
					className="ed-rail"
				>
					<DocsSectionSwitch section={section} version={version} />
					{sidebar}
				</nav>
				<main id="main-content" className="ed-main">
					{version === "v3" && (
						<DocsLegacyNotice v4Href={versionHrefs.v4} className="ed-archive" />
					)}
					{children}
				</main>
				{outline && (
					<nav
						aria-label="On this page"
						id="ed-outline"
						tabIndex={-1}
						className="ed-rail"
					>
						<PageOutline items={tocItems} />
					</nav>
				)}
			</div>
			<Footer activePath="/docs" />
		</div>
	);
}
