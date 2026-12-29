import { ResourceCard, ShareResource } from "./ResourceCard";
import { Carousel } from "./Carousel";
import { getAssetPath } from "@/utils/assetPath";
import { MarketingPage, PageIntro } from "./MarketingPage";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import {
	CATEGORIES,
	CATEGORY_DISPLAY_NAMES,
	CATEGORY_SLUGS,
	type Category,
	COMMUNITY_ITEMS,
} from "../../data/resources";
import { Button, Link } from "../ui";

// ── Constants ────────────────────────────────────────────────────

const ITEMS_PER_SECTION = 8; // 4 columns × 2 rows

// ── Category Section ─────────────────────────────────────────────

function CategorySection({ category }: { category: Category }) {
	const slug = CATEGORY_SLUGS[category];
	const displayName = CATEGORY_DISPLAY_NAMES[category];

	const items = useMemo(() => {
		return COMMUNITY_ITEMS.filter((item) => item.category === category)
			.sort(
				(a, b) =>
					new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
			)
			.slice(0, ITEMS_PER_SECTION);
	}, [category]);

	const totalCount = useMemo(
		() => COMMUNITY_ITEMS.filter((item) => item.category === category).length,
		[category],
	);

	if (items.length === 0) return null;

	return (
		<section aria-label={`${displayName} resources`} className="py-10 md:py-14">
			{/* Section header */}
			<div className="mb-8 flex items-center justify-between">
				<div className="flex items-center gap-3">
					<h2 className="text-3xl">{displayName}</h2>
					<span className="text-sm text-zinc-600 dark:text-zinc-400">
						{totalCount}
					</span>
				</div>
				<Link
					href={getAssetPath(`/community-resources/${slug}`)}
					variant="subtle"
					className="group/link flex items-center gap-1 font-medium"
				>
					View all
					<Icon
						name="arrow-right"
						className="text-sm transition-transform group-hover/link:translate-x-0.5"
						aria-hidden="true"
					/>
				</Link>
			</div>

			{/* 4-column grid, 2 rows max */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{items.map((item) => (
					<ResourceCard key={item.url} item={item} />
				))}
			</div>
		</section>
	);
}

// ── Search Results ───────────────────────────────────────────────

function SearchResults({
	query,
	onClear,
}: {
	query: string;
	onClear: () => void;
}) {
	const results = useMemo(() => {
		const q = query.toLowerCase();
		return COMMUNITY_ITEMS.filter(
			(item) =>
				item.title.toLowerCase().includes(q) ||
				item.description.toLowerCase().includes(q) ||
				item.author.toLowerCase().includes(q) ||
				item.tags?.some((t) => t.toLowerCase().includes(q)),
		).sort(
			(a, b) =>
				new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
		);
	}, [query]);

	if (results.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-16 md:py-24">
				<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ef-panel)]">
					<Icon
						name="search"
						className="text-2xl text-zinc-600 dark:text-zinc-400"
						aria-hidden="true"
					/>
				</div>
				<p className="mt-6 text-base font-medium text-zinc-700 dark:text-zinc-300">
					No resources found
				</p>
				<p className="mt-2 max-w-sm text-center text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
					Nothing matched &ldquo;{query}&rdquo;. Try a different search term.
				</p>
				<Button
					type="button"
					onClick={onClear}
					variant="ghost"
					size="sm"
					className="mt-4"
				>
					Clear search
				</Button>
			</div>
		);
	}

	return (
		<div className="py-8">
			<p
				role="status"
				className="mb-6 text-sm text-zinc-600 dark:text-zinc-400"
			>
				{results.length} result{results.length === 1 ? "" : "s"} matching
				&ldquo;{query}&rdquo;
			</p>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{results.map((item) => (
					<ResourceCard key={item.url} item={item} />
				))}
			</div>
		</div>
	);
}

// ── Main Page ────────────────────────────────────────────────────

export function CommunityResourcesPage() {
	const [searchQuery, setSearchQuery] = useState("");

	// Featured items in editorial order
	const featuredItems = useMemo(
		() => COMMUNITY_ITEMS.filter((item) => item.featured),
		[],
	);

	// Categories that have at least one item
	const activeCategories = useMemo(
		() =>
			CATEGORIES.filter((cat) =>
				COMMUNITY_ITEMS.some((item) => item.category === cat),
			),
		[],
	);

	const isSearching = searchQuery.trim().length > 0;

	return (
		<MarketingPage path="/community-resources">
			<PageIntro
				label="Made with Effect"
				title="Community resources"
				description="Explore projects, tools, and tutorials from developers building with Effect."
				art="library"
			>
				<div className="relative w-full max-w-[28rem]">
					<Icon
						name="search"
						className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base text-zinc-600 dark:text-zinc-400"
						aria-hidden="true"
					/>
					<input
						type="text"
						placeholder="Search resources..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						aria-label="Search resources"
						className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[var(--ef-panel)] py-3 pr-10 pl-10 text-sm text-zinc-900 dark:text-white placeholder-zinc-600 dark:placeholder-zinc-400 outline-none transition-all duration-200 focus:border-zinc-300 dark:focus:border-zinc-700 focus:bg-[var(--page-fade)] focus:ring-1 focus:ring-zinc-300 dark:focus:ring-zinc-700"
					/>
					{searchQuery && (
						<button
							type="button"
							onClick={() => setSearchQuery("")}
							aria-label="Clear search"
							className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-800 dark:hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-600 dark:focus-visible:ring-zinc-500"
						>
							<Icon name="x" className="text-base" aria-hidden="true" />
						</button>
					)}
				</div>
			</PageIntro>
			<div className="ef-width">
				{!isSearching && featuredItems.length > 0 && (
					<section
						className="border-b border-[var(--rule)] py-10"
						aria-label="Featured resources"
					>
						<h2 className="text-3xl">Featured</h2>
						<Carousel
							id="community-picks"
							label="Featured resources"
							itemName="resource"
							className="ef-stories"
						>
							{featuredItems.map((item) => (
								<li key={item.url}>
									<a
										className="ef-panel block h-full overflow-hidden"
										href={item.url}
										target="_blank"
										rel="noopener noreferrer"
									>
										{item.thumbnail && (
											<img
												className="aspect-video w-full object-cover"
												src={item.thumbnail}
												alt=""
												loading="lazy"
											/>
										)}
										<div className="flex items-start gap-4 p-5">
											<h3 className="grow text-lg font-semibold leading-snug">
												{item.title}
											</h3>
											<Icon
												name="arrow-up-right"
												aria-hidden="true"
												className="mt-1 shrink-0 text-[var(--secondary)]"
											/>
										</div>
									</a>
								</li>
							))}
						</Carousel>
					</section>
				)}
				{/* ── Category Sections or Search Results ── */}
				{isSearching ? (
					<SearchResults
						query={searchQuery.trim()}
						onClear={() => setSearchQuery("")}
					/>
				) : (
					<div className="divide-y divide-[var(--rule)]">
						{activeCategories.map((cat) => (
							<CategorySection key={cat} category={cat} />
						))}
					</div>
				)}

				<ShareResource />
			</div>
		</MarketingPage>
	);
}
