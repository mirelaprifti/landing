import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { sponsorEffect } from "@/data/partners";
import { getAssetPath } from "@/utils/assetPath";
import { Action, MarketingPage, PageIntro } from "./MarketingPage";
import { SupportTimeline } from "./SupportTimeline";
import "./enterprise.css";

const email = "contact@effectful.co";
const releases =
	"https://effect.website/blog/releases/effect/40#long-term-support";
const security = "https://github.com/Effect-TS/effect/security";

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
							src={getAssetPath("/assets/effect-days/Effectful-black.svg")}
							alt="Effectful"
						/>
					</h2>
					<span className="ef-label">Effect core team</span>
				</header>
				<div>
					<h3>Adoption planning</h3>
					<p>
						We’ll review your architecture, pick one service for a pilot, and
						agree on what would justify a wider rollout.
					</p>
				</div>
				<div>
					<h3>Production support</h3>
					<p>
						Reach the core team in a private Slack or Discord channel, with
						agreed response times and escalation paths.
					</p>
				</div>
			</article>
			<div className="flex flex-wrap items-baseline justify-center gap-x-2 text-center text-[15px]">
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

const questions = [
	{
		question: "Can we get help with implementation and training?",
		answer: (
			<>
				Our adoption partner{" "}
				<a href={getAssetPath("/adoption-partners/ziverge")}>Ziverge</a> can
				work alongside your engineers to build a new service, migrate an
				existing one, or run hands-on workshops for your team.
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

function LongTermSupport() {
	return (
		<section
			className="ef-enterprise-row ef-enterprise-releases"
			id="releases"
			aria-labelledby="support-title"
		>
			<div className="ef-width">
				<header>
					<div className="ef-label">Long-term support</div>
					<h2 id="support-title">
						Effect 4.x is supported until at least{" "}
						<time dateTime="2029-09">September 2029</time>
					</h2>
					<p>
						After 5.0 ships, 4.x gets at&nbsp;least <strong>1 year</strong> of
						bug fixes and <strong>2 years</strong> of security fixes.
					</p>
					<a className="ef-enterprise-link" href={releases}>
						Read the 4.0 announcement{" "}
						<ArrowUpRight size={16} aria-hidden="true" />
					</a>
				</header>
				<SupportTimeline />
			</div>
		</section>
	);
}

function EnterpriseFAQ() {
	return (
		<section
			className="ef-enterprise-row"
			id="faq"
			aria-labelledby="enterprise-faq-title"
		>
			<div className="ef-width">
				<header>
					<div className="ef-label">FAQ</div>
					<h2 id="enterprise-faq-title">Working with us</h2>
				</header>
				<div className="ef-questions">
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
						Tell us which service you’re considering for Effect or what you need
						help with in production.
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
				description="Get an architecture review, a plan for your first Effect service, and direct support in production."
				art="weave"
			>
				<Action href="#contact">Talk to the team</Action>
				<a className="ef-enterprise-link" href="#releases">
					Long-term support <ArrowDown size={15} aria-hidden="true" />
				</a>
			</PageIntro>
			<Services />
			<LongTermSupport />
			<EnterpriseFAQ />
			<Contact />
		</MarketingPage>
	);
}
