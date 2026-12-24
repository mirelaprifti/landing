import { MarketingPage } from "../landing/MarketingPage";
import { LP2Hero } from "./LP2Hero";
import { PainPointsSection } from "./PainPointsSection";
import { LP2Features } from "./LP2Features";
import { LP2AI } from "./LP2AI";
import { LP2CTA } from "./LP2CTA";
import { DeveloperQuotes } from "../landing/QuotesSection";

function SectionDivider() {
	return <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />;
}

export function LandingPageV2() {
	return (
		<MarketingPage path="/lp2">
			<LP2Hero />
			<SectionDivider />
			<PainPointsSection />
			<SectionDivider />
			<LP2Features />
			<SectionDivider />
			<LP2AI />
			<SectionDivider />
			<DeveloperQuotes />
			<SectionDivider />
			<LP2CTA />
		</MarketingPage>
	);
}
