import { MarketingPage, Action, PageIntro } from "./MarketingPage";
import {
	Cpu,
	GitBranch,
	Globe,
	LifeBuoy,
	type LucideIcon,
	Sparkles,
	Workflow,
} from "lucide-react";
import { getAssetPath } from "../../utils/assetPath";
import { PartnerContactForm } from "./PartnerContactForm";

type Service = {
	icon: LucideIcon;
	title: string;
	body: string;
};

const SERVICES: Service[] = [
	{
		icon: Workflow,
		title: "Effect adoption",
		body: "Audits, code reviews, and pair-programming sessions to bring Effect into your existing TypeScript codebase without rewriting from scratch.",
	},
	{
		icon: Cpu,
		title: "Architecture & systems",
		body: "Distributed systems, AI/ML pipelines, and cloud-native architecture designed around Effect's runtime, observability, and concurrency primitives.",
	},
	{
		icon: LifeBuoy,
		title: "Production support",
		body: "On-call expertise, incident response, and ongoing maintenance for teams running Effect at scale in production.",
	},
];

type CaseStudy = {
	client: string;
	headline: string;
	body: string;
	stat: { label: string; value: string };
};

const CASE_STUDIES: CaseStudy[] = [
	{
		client: "Placeholder Client A",
		headline: "Untangled a callback-heavy ingestion pipeline",
		body: "Rewrote a brittle, Promise-chained data layer as a single composable Effect graph. The on-call rotation stopped paging every weekend.",
		stat: { label: "Production pages, six months in", value: "−72%" },
	},
	{
		client: "Placeholder Client B",
		headline: "Walked a platform team off Promise chains",
		body: "Six months of pairing, code review, and incremental migration. The dependency graph now fits on one screen and the codebase lost half its lines.",
		stat: { label: "Lines of code", value: "−51%" },
	},
];

type Differentiator = { icon: LucideIcon; title: string; body: string };

const DIFFERENTIATORS: Differentiator[] = [
	{
		icon: GitBranch,
		title: "Deep Effect roots",
		body: "A decade-plus of work on effect systems — first on the JVM with ZIO, now in TypeScript with Effect. The team brings hard-won production experience to every engagement.",
	},
	{
		icon: Globe,
		title: "Global delivery",
		body: "Timezone coverage across the Americas, Europe, and Asia means there's always someone on call. Incidents don't have to wait until your next standup.",
	},
	{
		icon: Sparkles,
		title: "Knowledge transfer included",
		body: "We don't disappear when the contract ends. Pairing, internal documentation, and team workshops are part of every engagement.",
	},
];

export function PartnerZivergePage() {
	return (
		<MarketingPage path="/partners/ziverge">
			<PageIntro
				label={<a href={getAssetPath("/partners")}>← Adoption partners</a>}
				title="Ziverge"
				description="Engineering expertise in distributed systems, AI, and cloud infrastructure from a team that helped pioneer effect systems."
				visual={
					<img
						className="ef-partner-logo"
						src={getAssetPath("/assets/partner-logos/ziverge.svg")}
						alt=""
					/>
				}
			>
				<Action href="#contact">Talk to Ziverge</Action>
				<Action secondary href="https://www.ziverge.com/">
					Visit Ziverge
				</Action>
			</PageIntro>
			{/* At a glance — fact strip */}
			<section className="border-y border-zinc-200 dark:border-zinc-800">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<dl className="grid grid-cols-1 gap-px bg-zinc-200 sm:grid-cols-3 dark:bg-zinc-800">
						{[
							{ label: "Region", value: "Global" },
							{ label: "Working language", value: "English" },
							{ label: "Certifications", value: "Effect Engineer Program" },
						].map((fact) => (
							<div
								key={fact.label}
								className="flex flex-col gap-1 bg-zinc-50 px-6 py-6 dark:bg-zinc-950"
							>
								<dt className="font-mono text-xs tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
									{fact.label}
								</dt>
								<dd className="text-xl font-semibold text-zinc-900 tabular-nums dark:text-white">
									{fact.value}
								</dd>
							</div>
						))}
					</dl>
				</div>
			</section>

			{/* About */}
			<section className="border-b border-zinc-200 dark:border-zinc-800">
				<div className="mx-auto w-full max-w-[73.75rem] px-4 py-16 md:py-20">
					<div className="grid grid-cols-1 gap-10 md:grid-cols-12">
						<div className="md:col-span-4">
							<p className="font-mono text-sm font-medium tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
								About
							</p>
						</div>
						<div className="md:col-span-8">
							<p className="text-xl leading-relaxed text-zinc-900 dark:text-white">
								Ziverge has spent over a decade shipping effect systems in
								production — first on the JVM with ZIO, now in TypeScript with
								Effect.
							</p>
							<p className="mt-6 text-base leading-relaxed text-zinc-700 dark:text-zinc-400">
								Their engineers work alongside your team to adopt Effect
								pragmatically: not as a rewrite, not as a research project, but
								as a stepwise migration toward production-grade reliability.
							</p>
						</div>
					</div>
				</div>
			</section>

			{/* What we do */}
			<section className="border-b border-zinc-200 dark:border-zinc-800">
				<div className="mx-auto w-full max-w-[73.75rem] px-4 py-16 md:py-20">
					<p className="font-mono text-sm font-medium tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
						Services
					</p>
					<h2 className="mt-3 text-3xl leading-tight font-bold text-zinc-900 md:text-4xl dark:text-white">
						What Ziverge can do for your team
					</h2>

					<ul className="mt-8 grid grid-cols-1 gap-px bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3 dark:bg-zinc-800">
						{SERVICES.map((service) => {
							const Icon = service.icon;
							return (
								<li
									key={service.title}
									className="flex flex-col gap-4 bg-zinc-50 p-8 dark:bg-zinc-950"
								>
									<Icon
										className="h-6 w-6 text-zinc-500 dark:text-zinc-400"
										aria-hidden="true"
									/>
									<h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
										{service.title}
									</h3>
									<p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-400">
										{service.body}
									</p>
								</li>
							);
						})}
					</ul>
				</div>
			</section>

			{/* Featured work */}
			<section className="border-b border-zinc-200 dark:border-zinc-800">
				<div className="mx-auto w-full max-w-[73.75rem] px-4 py-16 md:py-20">
					<p className="font-mono text-sm font-medium tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
						In production
					</p>
					<h2 className="mt-3 text-3xl leading-tight font-bold text-zinc-900 md:text-4xl dark:text-white">
						What Ziverge has shipped
					</h2>

					<ul className="mt-8 grid grid-cols-1 gap-px bg-zinc-200 md:grid-cols-2 dark:bg-zinc-800">
						{CASE_STUDIES.map((cs) => (
							<li
								key={cs.client}
								className="flex flex-col gap-5 bg-zinc-50 p-8 md:p-10 dark:bg-zinc-950"
							>
								<p className="font-mono text-xs tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
									{cs.client}
								</p>
								<h3 className="text-xl leading-tight font-semibold text-zinc-900 dark:text-white">
									{cs.headline}
								</h3>
								<p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-400">
									{cs.body}
								</p>
								<div className="mt-auto border-t border-zinc-200 pt-5 dark:border-zinc-800">
									<p className="font-mono text-xs tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
										{cs.stat.label}
									</p>
									<p className="mt-1 text-3xl font-bold tabular-nums text-[#c2410c] dark:text-[#ff634b]">
										{cs.stat.value}
									</p>
								</div>
							</li>
						))}
					</ul>
				</div>
			</section>

			{/* Why Ziverge */}
			<section className="border-b border-zinc-200 dark:border-zinc-800">
				<div className="mx-auto w-full max-w-[73.75rem] px-4 py-16 md:py-20">
					<div className="grid grid-cols-1 gap-10 md:grid-cols-12">
						<div className="md:col-span-4">
							<p className="font-mono text-sm font-medium tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
								Why Ziverge
							</p>
							<h2 className="mt-3 text-3xl leading-tight font-bold text-zinc-900 md:text-4xl dark:text-white">
								What sets them apart
							</h2>
						</div>
						<div className="md:col-span-8">
							<ul className="flex flex-col">
								{DIFFERENTIATORS.map((d, idx) => {
									const Icon = d.icon;
									return (
										<li
											key={d.title}
											className={`flex gap-6 py-6 ${idx > 0 ? "border-t border-zinc-200 dark:border-zinc-800" : ""}`}
										>
											<Icon
												className="mt-1 h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400"
												aria-hidden="true"
											/>
											<div>
												<h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
													{d.title}
												</h3>
												<p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-400">
													{d.body}
												</p>
											</div>
										</li>
									);
								})}
							</ul>
						</div>
					</div>
				</div>
			</section>

			{/* Contact + form — centered, restrained */}
			<section
				id="contact"
				className="border-b border-zinc-200 dark:border-zinc-800"
			>
				<div className="mx-auto w-full max-w-2xl px-4 py-16 md:py-20">
					<p className="font-mono text-sm font-medium tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
						Get in touch
					</p>
					<h2 className="mt-3 text-2xl leading-tight font-semibold text-zinc-900 md:text-3xl dark:text-white">
						Work with Ziverge
					</h2>
					<p className="mt-3 text-base leading-relaxed text-zinc-700 dark:text-zinc-400">
						Tell us about your team, your stack, and what you're trying to ship.
					</p>
					<div className="mt-10">
						<PartnerContactForm partnerName="Ziverge" />
					</div>
				</div>
			</section>
		</MarketingPage>
	);
}
