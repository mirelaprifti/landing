import { ArrowUpRight, Search, X } from "lucide-react";
import { type RefObject, useEffect, useState } from "react";
import { sponsorEffect } from "@/data/partners";
import { getAssetPath } from "@/utils/assetPath";
import { groups, primary } from "./NavMenu";

const guides = [
	{ label: "Welcome to Effect", href: "/docs/v4/onboarding" },
	{ label: "Why Effect?", href: "/docs/why-effect" },
	{ label: "Introduction", href: "/docs/introduction" },
	{ label: "API reference", href: "/docs/api/v4" },
	{ label: "API reference · v3 archive", href: "/docs/api/v3" },
].map((link) => ({ ...link, section: "Docs" }));

const pages = [
	...guides,
	...primary.slice(1).map((link) => ({ ...link, section: "Effect" })),
	...groups.flatMap((group) =>
		group.links.map((link) => ({ ...link, section: group.label })),
	),
	{ label: "Effect in production", href: "/#in-production", section: "Effect" },
	{ label: "Effect & AI", href: "/#ai-title", section: "Effect" },
	{ label: "What’s new", href: "/#whats-new", section: "Effect" },
	{ ...sponsorEffect, section: "Community" },
	{ label: "FAQ", href: "/#faq", section: "Effect" },
];

export function NavSearch({
	dialog,
	docs,
}: {
	dialog: RefObject<HTMLDialogElement | null>;
	docs: boolean;
}) {
	const [query, setQuery] = useState("");
	const [index, setIndex] = useState<typeof guides>();
	const [failed, setFailed] = useState(false);
	const term = query.trim().toLowerCase().replaceAll("'", "’");
	const searching = term.length > 0;
	useEffect(() => {
		if (!searching || index) return;
		setFailed(false);
		import("./navIndex")
			.then(({ navIndex }) => setIndex(navIndex))
			.catch(() => setFailed(true));
	}, [searching, index]);

	const destinations = docs ? guides : pages;
	const terms = term.split(/\s+/);
	const results = searching
		? [...destinations, ...(index ?? [])]
				.filter((item) => !docs || item.section !== "Blog")
				.filter((item) => {
					const keywords = "keywords" in item ? item.keywords : "";
					const text =
						`${item.label} ${item.section} ${keywords ?? ""}`.toLowerCase();
					return terms.every((word) => text.includes(word));
				})
				.sort(
					(a, b) =>
						Number(b.label.toLowerCase().startsWith(term)) -
						Number(a.label.toLowerCase().startsWith(term)),
				)
				.slice(0, 8)
		: destinations.slice(0, 6);

	return (
		<dialog
			ref={dialog}
			className="ef-search-dialog"
			aria-label="Search Effect"
			onClose={() => setQuery("")}
			onClick={(e) => {
				if (e.target === e.currentTarget) e.currentTarget.close();
			}}
			onKeyDown={(e) => {
				if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
				const choices = Array.from(
					e.currentTarget.querySelectorAll<HTMLElement>("input, a"),
				);
				const current = choices.indexOf(e.target as HTMLElement);
				if (current < 0) return;
				e.preventDefault();
				choices[
					(current + (e.key === "ArrowDown" ? 1 : -1) + choices.length) %
						choices.length
				]?.focus();
			}}
		>
			<div className="ef-search-field">
				<Search size={19} aria-hidden="true" />
				<input
					type="search"
					aria-label="Search"
					value={query}
					autoComplete="off"
					placeholder={
						docs
							? "Search guides and API modules…"
							: "Search pages, modules and posts…"
					}
					onChange={(e) => setQuery(e.currentTarget.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.nativeEvent.isComposing)
							dialog.current?.querySelector("a")?.click();
					}}
				/>
				<button
					type="button"
					aria-label="Close search"
					onClick={() => dialog.current?.close()}
				>
					<X size={18} aria-hidden="true" />
				</button>
			</div>
			<div className="ef-search-results">
				<output>
					{!searching
						? "Quick links"
						: results.length
							? `${results.length} ${results.length === 1 ? "result" : "results"}`
							: failed
								? "Couldn’t load the search index"
								: !index
									? "Searching…"
									: "No results"}
				</output>
				{results.map(({ label, href, section }) => {
					const external = href.startsWith("https://");
					return (
						<a
							key={href}
							href={external ? href : getAssetPath(href)}
							onClick={() => dialog.current?.close()}
						>
							<span>{label}</span>
							<small>
								{section}
								{external && <ArrowUpRight size={14} aria-hidden="true" />}
							</small>
						</a>
					);
				})}
			</div>
		</dialog>
	);
}
