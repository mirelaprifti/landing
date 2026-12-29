import { MarketingPage, Action, PageIntro } from "./MarketingPage";
import type { Partner } from "../../data/partners";
import { getAssetPath } from "../../utils/assetPath";
import { ContactForm } from "./ContactForm";

export function PartnerDetailsPage({ partner }: { partner: Partner }) {
	return (
		<MarketingPage path="/partners">
			<PageIntro
				label={<a href={getAssetPath("/partners")}>← Adoption partners</a>}
				title={partner.name}
				description={partner.longDescription}
				visual={
					<img
						className="ef-partner-logo"
						src={getAssetPath(partner.logoPath)}
						alt=""
					/>
				}
			>
				<Action href={partner.websiteUrl}>Visit website</Action>
				<span className="text-sm text-[var(--secondary)]">
					{partner.region} · {partner.language}
				</span>
			</PageIntro>
			<section className="py-8 pb-16">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<div className="border-t border-zinc-200 dark:border-zinc-800 pt-16">
						<p className="mb-3 font-mono text-sm font-medium tracking-wide text-zinc-600 dark:text-zinc-400 uppercase">
							{"Get in touch"}
						</p>
						<h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-white md:text-3xl">
							Work with {partner.name}
						</h2>
						<p className="mb-8 max-w-xl text-base text-zinc-600 dark:text-zinc-400">
							Tell us about your project and we'll connect you with{" "}
							{partner.name}.
						</p>
						<ContactForm defaultPartner={partner.name} />
					</div>
				</div>
			</section>
		</MarketingPage>
	);
}
