import type { ReactNode } from "react";
import { Button, Link } from "@/components/ui";
import { Icon, type IconName } from "@/components/ui/Icon";
import {
	PARTNER_LISTINGS,
	PARTNERS,
	type PartnerListing,
	type PartnershipType,
	sponsorEffect,
} from "../../data/partners";
import { getAssetPath } from "../../utils/assetPath";
import {
	Action,
	MarketingPage,
	PageIntro,
	SectionLinks,
} from "./MarketingPage";

/** Canonical text styles — copied verbatim from TypographyStyleguidePage. */
const text = {
	pageTitle:
		"leading-[1.1] text-4xl font-bold tracking-tight text-zinc-900 md:text-5xl dark:text-white",
	eyebrow:
		"mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400",
	sectionTitle:
		"leading-tighter text-[clamp(28px,3vw,38px)] leading-tight text-zinc-900 dark:text-white",
	subtitle: "mt-4 text-lg text-zinc-600 dark:text-zinc-400",
	cardTitle: "text-lg font-semibold text-zinc-900 dark:text-white",
	cardBody: "mt-1 text-sm leading-normal text-zinc-600 dark:text-zinc-400",
	micro:
		"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400",
};

const subtleLink = "inline-flex items-center gap-1.5 font-medium";

const PARTNERS_EMAIL = "contact@effectful.co";
const inquiry = (subject: string) =>
	`mailto:${PARTNERS_EMAIL}?subject=${encodeURIComponent(subject)}`;

const sponsorInquiry = `${inquiry("Company sponsorship of Effect")}&body=${encodeURIComponent(
	"Hi Effect team,\n\nOur company is interested in sponsoring Effect’s open-source development. Could you share the sponsorship options and next steps?",
)}`;

/** One entry per section, in page order. */
const PROGRAMS: {
	id: PartnershipType;
	eyebrow: string;
	title: string;
	subtitle: string;
	/** Shown in the Become a partner grid. */
	pitch: string;
	icon: IconName;
}[] = [
	{
		id: "sponsorship",
		eyebrow: "Sponsorship",
		title: sponsorEffect.label,
		subtitle:
			"Your company can help fund the work behind each Effect release, including bug fixes, developer tools, and documentation.",
		pitch:
			"Fund open-source development and discuss how we can recognize your company.",
		icon: "heart-handshake",
	},
	{
		id: "adoption",
		eyebrow: "Adoption",
		title: "Adoption partners",
		subtitle:
			"Endorsed by Effectful to help teams plan, implement and train for Effect in production.",
		pitch:
			"Help teams adopt Effect through implementation, consulting and training, endorsed by Effectful.",
		icon: "rocket",
	},
	{
		id: "agency",
		eyebrow: "Agency",
		title: "Agency partners",
		subtitle: "Studios and consultancies that build client work with Effect.",
		pitch:
			"Build client work with Effect and get listed for teams looking for an agency.",
		icon: "users",
	},
	{
		id: "infrastructure",
		eyebrow: "Infrastructure",
		title: "Infrastructure partners",
		subtitle:
			"Platforms and services that support Effect's builds, releases and runtime integrations.",
		pitch:
			"Provide the platforms Effect runs on, from CI and hosting to observability and runtimes.",
		icon: "layers",
	},
];

/** Every partner, flattened to what a listing needs. */
const LISTINGS: (PartnerListing & {
	href: string;
	region?: string;
	/** Brand-colored logos read on both themes; white ones go black on light. */
	keepColor?: boolean;
})[] = [
	...PARTNERS.map((p) => ({
		id: p.id,
		name: p.name,
		partnership: p.partnership,
		logoPath: p.logoPath,
		websiteUrl: p.websiteUrl,
		description: p.description,
		region: p.region,
		keepColor: Boolean(p.brandColor),
		// Only the featured partner has a full page on this site
		href: p.featured
			? getAssetPath(`/adoption-partners/${p.id}`)
			: p.websiteUrl,
	})),
	...PARTNER_LISTINGS.map((p) => ({ ...p, href: p.websiteUrl })),
];

const listingsFor = (type: PartnershipType) =>
	LISTINGS.filter((l) => l.partnership === type);

const isExternal = (href: string) => href.startsWith("http");

function Section({
	id,
	eyebrow,
	title,
	subtitle,
	action,
	children,
}: {
	id: string;
	eyebrow: string;
	title: string;
	subtitle?: ReactNode;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section
			id={id}
			className="scroll-mt-16 border-t border-zinc-200 dark:border-zinc-800"
		>
			<div className="mx-auto w-full max-w-[73.75rem] px-4 py-16">
				<div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
					<div className="lg:max-w-2xl lg:pr-4">
						<p className={text.eyebrow}>{eyebrow}</p>
						<h2 className={text.sectionTitle}>{title}</h2>
						{subtitle && (
							<p className={`${text.subtitle} max-w-2xl text-pretty`}>
								{subtitle}
							</p>
						)}
					</div>
					{action && <div className="shrink-0 md:self-center">{action}</div>}
				</div>
				{children && <div className="mt-8">{children}</div>}
			</div>
		</section>
	);
}

/** Partner logos ship white; flatten them to black on the light theme. */
function PartnerLogo({
	listing,
	className,
}: {
	listing: (typeof LISTINGS)[number];
	className: string;
}) {
	return (
		<img
			src={getAssetPath(listing.logoPath)}
			alt={listing.name}
			className={`${className} w-auto object-contain ${
				listing.keepColor ? "" : "brightness-0 dark:brightness-100"
			}`}
		/>
	);
}

/** Empty slot for a program that has no confirmed partners yet. */
function OpenSlot({ label, href }: { label: string; href: string }) {
	return (
		<a
			href={href}
			className="group flex h-full min-h-40 flex-col items-center justify-center gap-2 bg-zinc-50 p-6 text-center transition-colors hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900/80"
		>
			<span className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-zinc-300 text-zinc-400 transition-colors group-hover:border-zinc-500 group-hover:text-zinc-900 dark:border-zinc-700 dark:group-hover:border-zinc-500 dark:group-hover:text-white">
				<Icon name="plus" className="text-base" />
			</span>
			<span className={text.micro}>{label}</span>
		</a>
	);
}

/** Sponsors: a pure logo wall — the point is recognition at a glance. */
function LogoWall({ listings }: { listings: typeof LISTINGS }) {
	return (
		<ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
			{listings.map((l) => (
				<li key={l.id}>
					<a
						href={l.href}
						target="_blank"
						rel="noopener noreferrer"
						className="ef-panel group relative flex h-32 items-center justify-center p-8"
					>
						<PartnerLogo listing={l} className="h-10 max-w-[70%]" />
						<Icon
							name="arrow-up-right"
							className="absolute top-4 right-4 text-lg text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100"
						/>
					</a>
				</li>
			))}
		</ul>
	);
}

/** Service partners: logo plus what they do and where. */
function PartnerCard({ listing }: { listing: (typeof LISTINGS)[number] }) {
	const external = isExternal(listing.href);
	return (
		<a
			href={listing.href}
			{...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
			className="group flex h-full flex-col bg-zinc-50 p-6 transition-colors hover:bg-zinc-100 md:p-8 dark:bg-zinc-950 dark:hover:bg-zinc-900/80"
		>
			<span className="flex items-start justify-between gap-4">
				<span className="flex h-8 items-center">
					<PartnerLogo listing={listing} className="h-7" />
				</span>
				<Icon
					name={external ? "arrow-up-right" : "arrow-right"}
					className="shrink-0 text-lg text-zinc-400 transition-colors group-hover:text-zinc-900 dark:group-hover:text-white"
				/>
			</span>
			<span className={`${text.cardTitle} mt-6`}>{listing.name}</span>
			{listing.description && (
				<span className={`${text.cardBody} text-pretty`}>
					{listing.description}
				</span>
			)}
			{listing.region && (
				<span className={`${text.micro} mt-auto pt-6`}>{listing.region}</span>
			)}
		</a>
	);
}

/**
 * Blank cells that complete the last row, so the gap-px grid never shows
 * its background. Counts differ for the 2-col (md) and 3-col (lg) layouts.
 */
function RowFillers({ count }: { count: number }) {
	const md = (2 - (count % 2)) % 2;
	const lg = (3 - (count % 3)) % 3;
	return Array.from({ length: Math.max(md, lg) }, (_, i) => (
		<li
			// biome-ignore lint/suspicious/noArrayIndexKey: static fillers
			key={i}
			aria-hidden="true"
			className={`hidden bg-zinc-50 dark:bg-zinc-950 ${i < md ? "md:block" : ""} ${
				i < lg ? "lg:block" : "lg:hidden"
			}`}
		/>
	));
}

function PartnerGrid({
	listings,
	program,
}: {
	listings: typeof LISTINGS;
	program: (typeof PROGRAMS)[number];
}) {
	return (
		<ul className="grid grid-cols-1 gap-px border border-zinc-200 bg-zinc-200 md:grid-cols-2 lg:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-800">
			{listings.map((l) => (
				<li key={l.id}>
					<PartnerCard listing={l} />
				</li>
			))}
			<li>
				<OpenSlot
					label={`Become an ${program.eyebrow.toLowerCase()} partner`}
					href={inquiry(`Partnership: ${program.eyebrow}`)}
				/>
			</li>
			<RowFillers count={listings.length + 1} />
		</ul>
	);
}

export function PartnersPage() {
	return (
		<MarketingPage path="/partners">
			<PageIntro
				label="Partners"
				title="Building Effect together"
				description="Meet the companies that use Effect, fund its development, and help other teams adopt it."
				art="weave"
			>
				<Action href="#become-a-partner">Become a partner</Action>
				<Action secondary href="/enterprise">
					For enterprise
				</Action>
			</PageIntro>
			<SectionLinks>
				{PROGRAMS.map((p) => (
					<a key={p.id} href={"#" + p.id}>
						{p.eyebrow}
					</a>
				))}
			</SectionLinks>
			{PROGRAMS.map((program) => {
				const listings = listingsFor(program.id);
				const isSponsor = program.id === "sponsorship";
				return (
					<Section
						key={program.id}
						id={program.id}
						eyebrow={isSponsor ? "Open source" : program.eyebrow}
						title={program.title}
						subtitle={program.subtitle}
						action={
							isSponsor && (
								<div className="flex flex-col items-start gap-2 md:items-center">
									<Button href={sponsorInquiry} variant="primary">
										Discuss sponsorship
										<Icon name="arrow-up-right" aria-hidden="true" />
									</Button>
									<span className="select-all text-sm text-[var(--secondary)]">
										{PARTNERS_EMAIL}
									</span>
								</div>
							)
						}
					>
						{isSponsor ? (
							listings.length > 0 && <LogoWall listings={listings} />
						) : (
							<PartnerGrid listings={listings} program={program} />
						)}
					</Section>
				);
			})}

			{/* Become a partner */}
			<Section
				id="become-a-partner"
				eyebrow="Become a partner"
				title="Partner with Effect"
				subtitle="Tell us how you use Effect and how you'd like to work together. We'll get back to you within a few days."
				action={
					<Button
						href={inquiry("Partnership inquiry")}
						variant="primary"
						size="lg"
					>
						Get in touch
					</Button>
				}
			>
				<ul className="grid grid-cols-1 gap-px border border-zinc-200 bg-zinc-200 md:grid-cols-2 lg:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-800">
					{PROGRAMS.map((p) => (
						<li
							key={p.id}
							className="flex flex-col bg-zinc-50 p-6 md:p-8 dark:bg-zinc-950"
						>
							<Icon
								name={p.icon}
								className="text-xl text-zinc-500 dark:text-zinc-400"
							/>
							<h3 className={`${text.cardTitle} mt-6`}>{p.eyebrow}</h3>
							<p className={`${text.cardBody} flex-1 text-pretty`}>{p.pitch}</p>
							<Link
								href={
									p.id === "sponsorship"
										? sponsorInquiry
										: inquiry(`Partnership: ${p.eyebrow}`)
								}
								variant="subtle"
								className={`${subtleLink} mt-6 text-sm`}
							>
								{p.id === "sponsorship" ? "Discuss sponsorship" : "Apply"}
								<Icon
									name={
										p.id === "sponsorship" ? "arrow-up-right" : "arrow-right"
									}
									className="text-xs"
								/>
							</Link>
						</li>
					))}
				</ul>
			</Section>
		</MarketingPage>
	);
}
