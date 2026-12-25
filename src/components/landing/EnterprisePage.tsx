import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { sponsorEffect } from "@/data/partners";
import { getAssetPath } from "@/utils/assetPath";
import { Action, MarketingPage, PageIntro } from "./MarketingPage";
import "./enterprise.css";

const email = "contact@effectful.co";
const releases =
	"https://effect.website/blog/releases/effect/40#long-term-support";
const security = "https://github.com/Effect-TS/effect/security";
const mark = getAssetPath(
	"/assets/effect-logo/Logo symbol/SVG/effect-logomark-black.svg",
);

// Mirror one family of lines around the original mark. The same dot grid
// prints both the symbol and the fine screen behind it.
function EnterpriseMark() {
	return (
		<svg
			className="ef-print ef-enterprise-mark"
			viewBox="-270 -150 540 300"
			aria-hidden="true"
		>
			<defs>
				<pattern
					id="enterprise-ink"
					width="4"
					height="4"
					patternUnits="userSpaceOnUse"
				>
					<circle cx="2" cy="2" r="1.7" fill="currentColor" />
				</pattern>
				<pattern
					id="enterprise-paper"
					width="4"
					height="4"
					patternUnits="userSpaceOnUse"
				>
					<circle cx="2" cy="2" r=".6" fill="currentColor" />
				</pattern>
				<mask id="enterprise-symbol" style={{ maskType: "alpha" }}>
					<image href={mark} x="-72" y="-72" width="144" height="144" />
				</mask>
				<g
					id="enterprise-lines"
					fill="none"
					stroke="currentColor"
					strokeLinecap="round"
					strokeWidth="1.1"
				>
					{Array.from({ length: 31 }, (_, i) => {
						const n = i - 15;
						return (
							<path
								key={n}
								d={`M88 ${n * 2.45} C155 ${n * 2.45} 161 ${n * 10} 284 ${n * 10}`}
								opacity={1 - Math.abs(n) / 22}
							/>
						);
					})}
				</g>
			</defs>
			<rect
				x="-270"
				y="-150"
				width="540"
				height="300"
				fill="url(#enterprise-paper)"
				opacity=".22"
			/>
			<g className="ef-enterprise-lines">
				<use href="#enterprise-lines" />
				<use href="#enterprise-lines" transform="scale(-1 1)" />
			</g>
			<rect
				x="-72"
				y="-72"
				width="144"
				height="144"
				fill="url(#enterprise-ink)"
				mask="url(#enterprise-symbol)"
			/>
		</svg>
	);
}

function Services() {
	return (
		<section
			className="ef-width ef-enterprise-services"
			id="support"
			aria-label="How we can help"
		>
			<article className="ef-panel">
				<header>
					<h2>
						<img
							className="ef-enterprise-team"
							src={getAssetPath("/assets/effect-days/Effectful-black.svg")}
							alt="Effectful"
						/>
					</h2>
					<span className="ef-label">Core team</span>
				</header>
				<h3>Technical advisory</h3>
				<p>
					Review your architecture with us and choose where to introduce Effect
					in your existing TypeScript codebase.
				</p>
				<h3>Enterprise support</h3>
				<p>
					Agree on response times, escalation paths, and a private channel for
					your engineering team.
				</p>
			</article>
			<article className="ef-panel">
				<header>
					<h2>
						<a
							href={getAssetPath("/adoption-partners/ziverge")}
							aria-label="Explore Ziverge’s services"
						>
							<img
								src={getAssetPath("/assets/partner-logos/ziverge.svg")}
								alt="Ziverge"
							/>
							<ArrowRight size={16} aria-hidden="true" />
						</a>
					</h2>
					<span className="ef-label">Adoption partner</span>
				</header>
				<h3>Implementation</h3>
				<p>
					Bring experienced Effect engineers into your team to build a new
					service or migrate one in stages.
				</p>
				<h3>Training and onboarding</h3>
				<p>
					Get engineers up to speed with hands-on workshops on typed errors,
					concurrency, and dependency injection.
				</p>
			</article>
			<div className="col-span-full flex flex-wrap items-baseline justify-center gap-x-2 text-center text-[15px]">
				<span className="text-[var(--secondary)]">
					Want to support open-source development?
				</span>
				<a
					className="ef-enterprise-link py-2"
					href={getAssetPath(sponsorEffect.href)}
				>
					{sponsorEffect.label} <ArrowRight size={15} aria-hidden="true" />
				</a>
			</div>
		</section>
	);
}

const PROPOSAL_TEMPLATE = `# Proposal to adopt Effect

## Problem we want to solve
Describe the current problem and why it matters.

## Proposed use of Effect
Where Effect is introduced and its integration boundaries.

## Pilot and success criteria
A bounded trial, how it is evaluated, and the decision after.

## Team preparation
Learning, training, review, and ownership needs.

## Maintenance plan
Release line, support window, upgrade expectations.

## Security and licensing
License, advisory process, internal review.

## Support and staffing
Internal owners, Effect support, partner help.

## Tradeoffs and exit plan
Adoption costs, open questions, how we'd change course.

## Recommendation
Next step, owner, and review date.`;

const questions = [
	{
		question: "How do we plan a pilot?",
		answer: (
			<>
				Pick one service and agree on a failure case to test, who owns it, and
				what would justify a wider rollout.{" "}
				<a
					download="effect-adoption.md"
					href={`data:text/markdown;charset=utf-8,${encodeURIComponent(PROPOSAL_TEMPLATE)}`}
				>
					Download the proposal template
				</a>
				.
			</>
		),
	},
	{
		question: "Can we arrange an NDA or an SLA?",
		answer:
			"Yes. Share your procurement requirements with Effectful. We can discuss a mutual NDA, support hours, response times, and escalation before you sign.",
	},
	{
		question: "Can our engineers get private support?",
		answer:
			"Ask about a dedicated Slack or Discord channel. We’ll agree on who has access and how to escalate urgent issues as part of your support plan.",
	},
	{
		question: "How do we plan for upgrades?",
		answer: (
			<>
				Check the{" "}
				<a href="https://github.com/Effect-TS/effect/releases">release notes</a>{" "}
				for changes to the modules you use. Unstable and experimental APIs can
				change in minor or patch releases.
			</>
		),
	},
	{
		question: "How do we review security and licensing?",
		answer: (
			<>
				The maintainers publish the{" "}
				<a href="https://github.com/Effect-TS/effect">source and MIT license</a>{" "}
				on GitHub. Review <a href={security}>security advisories</a> there or
				report a vulnerability privately.
			</>
		),
	},
];

function SupportPolicy() {
	return (
		<section
			className="ef-enterprise-row"
			id="releases"
			aria-labelledby="support-title"
		>
			<div className="ef-width">
				<header>
					<div className="ef-label">Long-term support</div>
					<h2 id="support-title">Plan your rollout</h2>
					<p>
						Effect 4.x receives bug fixes and security updates until at least
						September 2029.
					</p>
					<a className="ef-enterprise-link" href={releases}>
						Read the support policy{" "}
						<ArrowUpRight size={16} aria-hidden="true" />
					</a>
				</header>
				<div id="faq" className="ef-questions">
					{questions.map(({ question, answer }) => (
						<details key={question} name="enterprise">
							<summary>
								{question}
								<Plus size={18} strokeWidth={1.6} aria-hidden="true" />
							</summary>
							<p>{answer}</p>
						</details>
					))}
				</div>
			</div>
		</section>
	);
}

function Contact() {
	const [draft, setDraft] = useState("");
	return (
		<section
			className="ef-enterprise-row"
			id="contact"
			aria-labelledby="contact-title"
		>
			<div className="ef-width">
				<header>
					<div className="ef-label">Contact Effectful</div>
					<h2 id="contact-title">Talk to the team</h2>
					<p>
						Tell us what you’re building and where you’d like help. We’ll
						connect you with the right people.
					</p>
					<a className="ef-enterprise-link" href={`mailto:${email}`}>
						{email} <ArrowUpRight size={16} aria-hidden="true" />
					</a>
				</header>
				<form
					action={`mailto:${email}`}
					method="post"
					encType="text/plain"
					aria-labelledby="contact-title"
					onChange={() => setDraft("")}
					onSubmit={(event) => {
						event.preventDefault();
						const fields = new FormData(event.currentTarget);
						const company = String(fields.get("company")).trim();
						const message = String(fields.get("message")).trim();
						const subject = company
							? `Effect for ${company}`
							: "Effect enterprise inquiry";
						const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
						setDraft(href);
						window.location.href = href;
					}}
				>
					<label>
						Company
						<input
							type="text"
							name="company"
							autoComplete="organization"
							maxLength={100}
							required
						/>
					</label>
					<label>
						How can we help?
						<textarea name="message" rows={3} maxLength={1000} required />
					</label>
					<Button type="submit" variant="primary">
						Continue in email <ArrowUpRight size={16} aria-hidden="true" />
					</Button>
					{draft && (
						<output>
							Send the draft in your email app. If it didn’t open, email us
							directly at <a href={draft}>{email}</a>.
						</output>
					)}
				</form>
			</div>
		</section>
	);
}

export function EnterprisePage() {
	return (
		<MarketingPage path="/enterprise">
			<PageIntro
				label="Enterprise"
				title="Build on Effect with the team behind it."
				description="Plan your first rollout, train your engineers, and get support for the services you run in production."
				visual={<EnterpriseMark />}
			>
				<Action href="#contact">Talk to the team</Action>
				<a className="ef-enterprise-link" href="#releases">
					Long-term support <ArrowDown size={15} aria-hidden="true" />
				</a>
			</PageIntro>
			<Services />
			<SupportPolicy />
			<Contact />
		</MarketingPage>
	);
}
