import { MarketingPage } from "./MarketingPage";
import { Link } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";

const LAST_UPDATED = "August 30, 2024";

export function RefundPolicyPage() {
	return (
		<MarketingPage path="/effect-days/refund-policy">
			<article className="ef-reading">
				<header className="mb-9 border-b border-[var(--rule)] pb-8">
					{" "}
					<Link
						href={getAssetPath("/effect-days")}
						variant="subtle"
						className="mb-6 inline-flex items-center gap-2"
					>
						<Icon name="arrow-left" />
						Back to Effect Days
					</Link>
					<p className="mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
						Legal
					</p>
					<h1 className="leading-tighter text-3xl font-bold tracking-tight text-zinc-900 dark:text-white md:text-4xl">
						Ticket Refund Policy
					</h1>
					<p className="mt-4 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
						Last updated: {LAST_UPDATED}
					</p>
				</header>{" "}
				<div className="max-w-3xl space-y-12">
					<div className="space-y-4">
						<p className="text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
							This policy explains how refunds are handled for Effect Days
							Conference tickets, sold by Effectful Technologies Inc.
						</p>
					</div>

					{/* Section 1 */}
					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							1. General policy
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							All ticket sales for Effect Days Conference are final and
							non-refundable unless stated otherwise. Refund requests are
							evaluated individually and require approval from Effectful
							Technologies Inc.
						</p>
					</div>

					{/* Section 2 */}
					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							2. Refund eligibility
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							Effectful Technologies Inc. determines who qualifies for a refund.
							Approved refunds may be subject to processing fees, which will be
							deducted from the refund amount.
						</p>
					</div>

					{/* Section 3 */}
					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							3. Requesting a refund
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							To request a refund, contact the team at{" "}
							<Link
								href="mailto:contact@effectful.co?subject=Effect Days - Refund Request"
								variant="inline"
							>
								contact@effectful.co
							</Link>{" "}
							and include your order confirmation or ticket number. Additional
							information may be required to process your request.
						</p>
					</div>

					{/* Section 4 */}
					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							4. Processing fees
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							If a refund is approved, processing fees may be deducted from the
							refund amount. Fee amounts vary by ticket type and payment method.
						</p>
					</div>

					{/* Section 5 */}
					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							5. Timing
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							Refunds are issued at the discretion of Effectful Technologies
							Inc. and take a reasonable amount of time to process.
						</p>
					</div>

					{/* Section 6 */}
					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							6. Event cancellation
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							If Effect Days Conference is canceled or rescheduled, registered
							attendees may be eligible for a full or partial refund.
						</p>
					</div>

					<div className="space-y-3">
						<h2 className="leading-tighter text-xl font-semibold text-zinc-900 dark:text-white">
							7. Changes to this policy
						</h2>
						<p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
							This policy may change. The current version is always the one
							published on this page and shown during purchase, along with the
							date at the top.
						</p>
					</div>
				</div>
			</article>
		</MarketingPage>
	);
}
