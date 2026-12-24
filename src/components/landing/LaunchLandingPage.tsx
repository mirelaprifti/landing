import { MarketingPage, PageIntro, Action } from "./MarketingPage";
import { HeroCommandPanel } from "./HeroCommandPanel";
import { WhyEffect } from "./WhyEffect";
import { ProductionTalks } from "./ProductionTalks";
import { AISection } from "./AISection";
import { DeveloperQuotes } from "./QuotesSection";
import { AdoptionFAQ } from "./AdoptionFAQ";
import { ClosingCTA } from "./ClosingCTA";

export function LaunchLandingPage() {
	return (
		<MarketingPage path="/launch">
			<PageIntro
				label="Effect 4.0 · Release candidate"
				title="Reliable TypeScript for the AI era"
				description="Explore the new runtime, smaller bundles, and a single install for the core modules."
				visual={<HeroCommandPanel v4Stable />}
			>
				<Action href="/v4">Explore the changes</Action>
				<Action secondary href="/blog/effect-v4-beta">
					Read the beta announcement
				</Action>
			</PageIntro>
			<div className="ef-campaign">
				<WhyEffect />
				<ProductionTalks />
				<AISection />
				<DeveloperQuotes />
				<AdoptionFAQ />
				<ClosingCTA />
			</div>
		</MarketingPage>
	);
}
