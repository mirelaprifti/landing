import { MarketingPage, PageIntro, Action } from "../landing/MarketingPage";
import { RuntimePerformanceSection } from "./RuntimePerformanceSection";
import { BundleSizeSection } from "./BundleSizeSection";
import { PackageConsolidationSection } from "./PackageConsolidationSection";
import { UnifiedVersioningSection } from "./UnifiedVersioningSection";
import { UnstableModulesSection } from "./UnstableModulesSection";

function SectionDivider() {
	return <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />;
}

export function V4BundleSizePage() {
	return (
		<MarketingPage path="/v4">
			<PageIntro
				label="Effect v4 beta"
				title="A smaller, faster Effect"
				description="Compare the runtime, bundle size, and package structure with v3."
				art="steps"
			>
				<Action href="/blog/effect-v4-beta">Read the beta announcement</Action>
			</PageIntro>

			<RuntimePerformanceSection />
			<SectionDivider />
			<BundleSizeSection />
			<SectionDivider />
			<PackageConsolidationSection />
			<SectionDivider />
			<UnifiedVersioningSection />
			<SectionDivider />
			<UnstableModulesSection />
		</MarketingPage>
	);
}
