import { MarketingPage, Action, PageIntro } from "./MarketingPage";
import { useState } from "react";
import { Button } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { PARTNERS, type Partner } from "../../data/partners";
import { getAssetPath } from "../../utils/assetPath";

/* Hero — partner identity, tagline, CTAs */
function FeaturedPartnerHero({ partner }: { partner: Partner }) {
	return (
		<PageIntro
			label={<a href={getAssetPath("/partners")}>← Adoption partners</a>}
			title={partner.name}
			description={partner.tagline || partner.description}
			visual={
				<img
					className="ef-partner-logo"
					src={getAssetPath(partner.logoPath)}
					alt=""
				/>
			}
		>
			{partner.ctaPrimary && (
				<Action href={partner.ctaPrimary.href}>
					{partner.ctaPrimary.label}
				</Action>
			)}
			<Action secondary href={partner.ctaSecondary?.href ?? partner.websiteUrl}>
				{partner.ctaSecondary?.label ?? "Visit website"}
			</Action>
		</PageIntro>
	);
}

/* Track-record stats + customer testimonial */
function PartnerStatsSection({ partner }: { partner: Partner }) {
	if (!partner.stats?.length) return null;

	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800 py-16">
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
					Track record
				</p>
				<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 dark:text-white md:text-3xl">
					Production-grade delivery, at scale
				</h2>

				<div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
					{partner.stats.map((stat) => (
						<div
							key={stat.label}
							className="border-x border-zinc-200 dark:border-zinc-800 bg-[var(--ef-panel)] p-6"
						>
							<p className="text-4xl font-semibold text-zinc-900 dark:text-white md:text-5xl">
								{stat.value}
							</p>
							<p className="mt-2 font-mono text-sm tracking-wider uppercase">
								{stat.label}
							</p>
						</div>
					))}
				</div>

				{partner.testimonials && partner.testimonials.length > 0 && (
					<div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
						{partner.testimonials.map((testimonial, idx) => {
							// The long quote (second entry) gets the wide card at smaller type
							const isFeature = idx === 1;
							return (
								<figure
									key={testimonial.author}
									className={`flex flex-col border-x border-zinc-200 dark:border-zinc-800 bg-[var(--ef-panel)] ${
										isFeature ? "p-8 pb-6 lg:col-span-7" : "p-6 lg:col-span-5"
									}`}
								>
									<blockquote
										className={`flex-1 leading-relaxed text-zinc-800 dark:text-zinc-200 ${
											isFeature ? "text-base" : "text-lg"
										}`}
									>
										{`"${testimonial.quote}"`}
									</blockquote>
									<figcaption className="mt-5 font-mono text-xs tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
										— {testimonial.author}
									</figcaption>
								</figure>
							);
						})}
					</div>
				)}
			</div>
		</section>
	);
}

/* What we offer — service cards */
function PartnerServicesSection({ partner }: { partner: Partner }) {
	if (!partner.services?.length) return null;

	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800 py-16 md:pb-24">
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				<div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
					<div>
						<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
							Services
						</p>
						<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 dark:text-white md:text-3xl">
							What {partner.name} offers
						</h2>
					</div>
					<Button
						href="#contact"
						variant="primary"
						size="md"
						className="group shrink-0"
					>
						Get in touch
						<Icon
							name="arrow-right"
							className="text-base transition-transform group-hover:translate-x-0.5"
						/>
					</Button>
				</div>

				<div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
					{partner.services.map((service) => (
						<div
							key={service.title}
							className="flex flex-col border border-zinc-300 dark:border-zinc-700 bg-[var(--ef-panel)] p-6 md:p-8"
						>
							{service.icon && (
								<Icon
									name={service.icon}
									className="mb-4 text-2xl text-zinc-700 dark:text-zinc-300"
									aria-hidden="true"
								/>
							)}
							<h3 className="leading-tighter text-lg font-semibold text-zinc-900 dark:text-white">
								{service.title}
							</h3>
							<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
								{service.description}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

/* Training & certification feature block */
function PartnerTrainingSection({ partner }: { partner: Partner }) {
	if (!partner.training) return null;
	const t = partner.training;

	return (
		<section
			id="training"
			className="border-t border-zinc-200 dark:border-zinc-800 py-16 md:pb-24"
		>
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				<div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
					<div>
						<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
							{t.title}
						</p>
						<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 dark:text-white md:text-3xl">
							From fundamentals to production
						</h2>
					</div>
				</div>

				<div className="mt-8">
					<div className="relative">
						<ul className="grid grid-cols-1 sm:grid-cols-2">
							{t.topics.map((outcome, idx) => {
								const isLastOverall = idx === t.topics.length - 1;
								return (
									<li
										key={outcome.title}
										className={`py-6 first:pt-0 sm:p-8 ${
											!isLastOverall
												? "border-b border-zinc-200 dark:border-zinc-800 sm:border-b-0"
												: ""
										} ${idx % 2 === 0 ? "sm:pl-0" : "sm:pr-0"} ${
											idx < 2 ? "sm:pt-0" : "sm:pb-0"
										}`}
									>
										{outcome.icon && (
											<Icon
												name={outcome.icon}
												className="mb-3 text-2xl text-zinc-700 dark:text-zinc-300"
												aria-hidden="true"
											/>
										)}
										<h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
											{outcome.title}
										</h3>
										<p className="mt-1.5 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
											{outcome.detail}
										</p>
									</li>
								);
							})}
						</ul>
						{/* Vertical divider — 1px line with 2px dashes, split top + bottom halves with a gap at center */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute top-0 left-1/2 hidden h-[calc(50%-1.5rem)] w-px -translate-x-1/2 text-zinc-300 dark:text-zinc-700 sm:block"
							style={{
								backgroundImage:
									"repeating-linear-gradient(to bottom, currentColor 0 3px, transparent 3px 6px)",
							}}
						/>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute bottom-0 left-1/2 hidden h-[calc(50%-1.5rem)] w-px -translate-x-1/2 text-zinc-300 dark:text-zinc-700 sm:block"
							style={{
								backgroundImage:
									"repeating-linear-gradient(to bottom, currentColor 0 3px, transparent 3px 6px)",
							}}
						/>
						{/* Horizontal divider — 1px line with 2px dashes, split left + right halves with a gap at center */}
						<div
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-0 hidden h-px w-[calc(50%-1.5rem)] -translate-y-1/2 text-zinc-300 dark:text-zinc-700 sm:block"
							style={{
								backgroundImage:
									"repeating-linear-gradient(to right, currentColor 0 3px, transparent 3px 6px)",
							}}
						/>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 right-0 hidden h-px w-[calc(50%-1.5rem)] -translate-y-1/2 text-zinc-300 dark:text-zinc-700 sm:block"
							style={{
								backgroundImage:
									"repeating-linear-gradient(to right, currentColor 0 3px, transparent 3px 6px)",
							}}
						/>
					</div>
				</div>
			</div>
		</section>
	);
}

/* What this means for your team — differentiators */
function PartnerDifferentiatorsSection({ partner }: { partner: Partner }) {
	if (!partner.differentiators?.length) return null;

	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800 py-16">
			<div className="mx-auto grid w-full max-w-[73.75rem] grid-cols-1 gap-12 px-4 md:grid-cols-12">
				<div className="md:col-span-5 md:flex md:items-center">
					<div>
						<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
							Why {partner.name}
						</p>
						<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 dark:text-white md:max-w-md md:text-3xl">
							What this means for your team
						</h2>
					</div>
				</div>

				<div className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800 md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
					{partner.differentiators.map((d, idx) => (
						<div key={d.eyebrow} className="py-8 first:pt-0 last:pb-0">
							<div className="flex items-baseline gap-5">
								<p className="font-mono text-xl font-medium text-zinc-300 dark:text-zinc-700">
									{String(idx + 1).padStart(2, "0")}
								</p>
								<h3 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
									{d.title}
								</h3>
							</div>
							<p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400 md:max-w-xl md:pl-12">
								{d.description}
							</p>
							{d.link && (
								<a
									href={d.link.href}
									target="_blank"
									rel="noopener noreferrer"
									className="group mt-4 inline-flex w-fit items-center gap-2 text-sm font-medium text-zinc-900 dark:text-white md:ml-12"
								>
									<i
										className="ri-youtube-fill text-lg text-zinc-900 dark:text-white"
										aria-hidden="true"
									/>
									{d.link.label}
									<Icon
										name="arrow-up-right"
										className="text-base transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
										aria-hidden="true"
									/>
								</a>
							)}
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

/* FAQ accordion */
function FaqItem({ q, a }: { q: string; a: string }) {
	const [open, setOpen] = useState(false);
	return (
		<div className="border-b border-zinc-200 dark:border-zinc-800">
			<button
				type="button"
				onClick={() => setOpen((v) => !v)}
				aria-expanded={open}
				className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-zinc-900 dark:text-white transition-colors hover:text-zinc-800 dark:hover:text-zinc-200"
			>
				<span>{q}</span>
				<Icon
					name="chevron-down"
					className={`shrink-0 text-xl text-zinc-600 dark:text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
					aria-hidden="true"
				/>
			</button>
			{open && (
				<p className="pb-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
					{a}
				</p>
			)}
		</div>
	);
}

function PartnerFaqSection({ partner }: { partner: Partner }) {
	if (!partner.faqs?.length) return null;

	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800 py-16 md:pb-24">
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
					FAQ
				</p>
				<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 dark:text-white md:text-3xl">
					Frequently asked questions
				</h2>

				<div className="mt-8 max-w-3xl">
					{partner.faqs.map((f) => (
						<FaqItem key={f.question} q={f.question} a={f.answer} />
					))}
				</div>
			</div>
		</section>
	);
}

/* Smaller "other partners" cards */
function OtherPartnerCard({ partner }: { partner: Partner }) {
	return (
		<a
			href={getAssetPath(`/partners/${partner.id}`)}
			className="group relative flex flex-col overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[var(--ef-panel)] p-6 transition-all duration-300 ease-out hover:border-zinc-300 dark:hover:border-zinc-700"
		>
			<div className="mb-5 flex items-center">
				<img
					src={getAssetPath(partner.logoPath)}
					alt={`${partner.name} logo`}
					className="h-8 w-auto max-w-[160px]"
				/>
			</div>
			<p className="mb-4 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
				{partner.longDescription}
			</p>
			<div className="mb-5 flex flex-wrap items-center gap-3">
				<div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-[var(--ef-panel)] px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
					<Icon
						name="map-pin"
						className="text-xs text-zinc-600 dark:text-zinc-400"
						aria-hidden="true"
					/>
					{partner.region}
				</div>
				<div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 bg-[var(--ef-panel)] px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
					<span className="text-xs leading-none">{partner.languageFlag}</span>
					{partner.language}
				</div>
			</div>
			<span className="inline-flex items-center text-sm font-medium text-zinc-900 dark:text-white">
				View details
				<Icon
					name="arrow-right"
					className="ml-1 text-sm text-zinc-600 dark:text-zinc-400 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-zinc-700 dark:group-hover:text-zinc-300"
					aria-hidden="true"
				/>
			</span>
		</a>
	);
}

function OtherPartnersSection({ partners }: { partners: Partner[] }) {
	if (!partners.length) return null;
	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800 py-16 md:pb-24">
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
					Regional partners
				</p>
				<h2 className="leading-tighter text-2xl font-semibold text-zinc-900 dark:text-white md:text-3xl">
					Other implementation partners
				</h2>
				<div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
					{partners.map((p) => (
						<OtherPartnerCard key={p.id} partner={p} />
					))}
				</div>
			</div>
		</section>
	);
}

export function ImplementationPartnersPage() {
	const featuredPartner = PARTNERS.find((p) => p.featured);
	const otherPartners = PARTNERS.filter((p) => !p.featured);
	const [emailCopied, setEmailCopied] = useState(false);

	const copyEmail = () => {
		if (!featuredPartner?.contactEmail) return;
		navigator.clipboard.writeText(featuredPartner.contactEmail).then(() => {
			setEmailCopied(true);
			setTimeout(() => setEmailCopied(false), 1500);
		});
	};

	return (
		<MarketingPage path="/adoption-partners/ziverge">
			{featuredPartner && (
				<>
					<FeaturedPartnerHero partner={featuredPartner} />
					<PartnerStatsSection partner={featuredPartner} />
					<PartnerServicesSection partner={featuredPartner} />
					<PartnerTrainingSection partner={featuredPartner} />
					<PartnerDifferentiatorsSection partner={featuredPartner} />
				</>
			)}

			{/* <OtherPartnersSection partners={otherPartners} /> hidden for now */}

			{/* Contact — direct email to the partner */}
			<section
				id="contact"
				className="relative overflow-hidden border-t border-zinc-200 dark:border-zinc-800 py-16"
			>
				<div className="relative mx-auto w-full max-w-[73.75rem] px-4">
					<div className="flex flex-col items-center text-center">
						<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
							Get in touch
						</p>
						<h2 className="leading-tighter max-w-2xl text-3xl font-bold text-zinc-900 dark:text-white md:text-4xl">
							Ready to build?
						</h2>
						<p className="mt-4 max-w-[40rem] text-lg leading-normal text-zinc-600 dark:text-zinc-400">
							Share where you are with Effect and what you're trying to build.
							Your inquiry goes directly to{" "}
							{featuredPartner?.name ?? "the partner"}, who will scope the right
							engagement, and get back to you quickly.
						</p>
						{featuredPartner?.contactEmail && (
							<button
								type="button"
								onClick={copyEmail}
								aria-label={`Copy email address ${featuredPartner.contactEmail}`}
								className="group mt-8 rounded-md flex w-full max-w-[395px] cursor-pointer items-center justify-between gap-3 border border-zinc-300 dark:border-zinc-700 bg-[var(--ef-panel)] px-4 py-4 font-mono text-base backdrop-blur-sm transition-colors hover:border-zinc-600 dark:hover:border-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900"
							>
								{featuredPartner.contactEmail}
								{emailCopied ? (
									<Icon name="check" className="text-lg" aria-hidden="true" />
								) : (
									<Icon
										name="copy"
										className="text-lg text-zinc-600 dark:text-zinc-400 transition-colors group-hover:text-zinc-800 dark:group-hover:text-zinc-200"
										aria-hidden="true"
									/>
								)}
							</button>
						)}
					</div>
				</div>
			</section>
		</MarketingPage>
	);
}
