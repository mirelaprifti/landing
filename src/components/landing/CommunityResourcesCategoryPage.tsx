import { ResourceCard, ShareResource } from "./ResourceCard";
import { getAssetPath } from "@/utils/assetPath";
import { MarketingPage, PageIntro } from "./MarketingPage";
import { useMemo } from "react";
import {
	CATEGORY_DISPLAY_NAMES,
	type Category,
	COMMUNITY_ITEMS,
} from "../../data/resources";

export function CommunityResourcesCategoryPage({
	category,
}: {
	category: Category;
}) {
	const displayName = CATEGORY_DISPLAY_NAMES[category];

	const items = useMemo(() => {
		return COMMUNITY_ITEMS.filter((item) => item.category === category).sort(
			(a, b) =>
				new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
		);
	}, [category]);

	return (
		<MarketingPage path="/community-resources">
			<PageIntro
				label={
					<a href={getAssetPath("/community-resources")}>
						← Community resources
					</a>
				}
				title={displayName}
				description={
					items.length === 1 ? "1 resource" : items.length + " resources"
				}
			></PageIntro>
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				<div className="py-12 md:py-16">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{items.map((item) => (
							<ResourceCard key={item.url} item={item} />
						))}
					</div>
				</div>

				<ShareResource />
			</div>
		</MarketingPage>
	);
}
