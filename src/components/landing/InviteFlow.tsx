import {
	Armchair,
	Check,
	MailCheck,
	RefreshCw,
	Send,
	ShieldCheck,
	X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Timing } from "../../lib/invite/contract";

type State = "idle" | "active" | "done" | "failed" | "retry";
const settle = [0.37, 0, 0.22, 1] as const;
const checks = [
	{ name: "Permissions", icon: ShieldCheck, y: 25 },
	{ name: "Seats", icon: Armchair, y: 75 },
] as const;

function stateOf(span: Timing | undefined, interrupted: boolean): State {
	if (!span || (interrupted && span.end === undefined)) return "idle";
	if (span.failed) return "failed";
	return span.end === undefined ? "active" : "done";
}

function Node({
	icon: Icon,
	label,
	state,
	x,
	y,
}: {
	icon: typeof Send;
	label: string;
	state: State;
	x: number;
	y: number;
}) {
	const quiet = useReducedMotion();
	const Mark = state === "failed" ? X : state === "retry" ? RefreshCw : Check;
	return (
		<div
			className="ef-step"
			data-state={state}
			style={{ left: `${x}%`, top: `${y}%` }}
		>
			<motion.div
				className="ef-step-icon"
				initial={false}
				animate={{ scale: !quiet && state === "active" ? 1.08 : 1 }}
				transition={{ duration: 0.32, ease: settle }}
			>
				<Icon className="ef-step-glyph" size={20} strokeWidth={1.6} />
				{state !== "idle" && state !== "active" && (
					<motion.span
						key={state}
						initial={quiet ? false : { opacity: 0, scale: 0.75 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.25, ease: settle }}
					>
						<Mark size={10} strokeWidth={2.7} />
					</motion.span>
				)}
			</motion.div>
			<span>{label}</span>
		</div>
	);
}

// Each transition is cued by the corresponding server span. A retry stays
// at the mailer, so the finished branches never play through twice.
export function InviteFlow({
	spans,
	invalid,
	retrying,
	interrupted,
	full,
}: {
	spans: Timing[];
	invalid: boolean;
	retrying: boolean;
	interrupted: boolean;
	full: boolean;
}) {
	const quiet = useReducedMotion();
	const emails = spans.filter((s) => s.name === "Email");
	const delivery = retrying ? "retry" : stateOf(emails.at(-1), interrupted);
	const deliveryLabel = {
		idle: full || invalid ? "Skipped" : "Email",
		active: emails.length > 1 ? "Retrying" : "Sending",
		failed: "Failed",
		retry: "Email failed",
		done: "Sent",
	}[delivery];
	return (
		<div className="ef-flow" aria-hidden="true">
			<div className="ef-flow-stage">
				<svg
					aria-hidden="true"
					width="100%"
					height="100%"
					viewBox="0 0 400 180"
					preserveAspectRatio="none"
					fill="none"
				>
					{checks.flatMap(({ name, y }) => {
						const check = spans.find((s) => s.name === name);
						const h = y * 1.8;
						const paths = [
							{
								d: `M48 90 H86 C127 90 106 ${h} 148 ${h} H200`,
								active: !!check,
							},
							{
								d: `M200 ${h} H252 C294 ${h} 273 90 314 90 H352`,
								active: emails.length > 0,
							},
						];
						return paths.map(({ d, active }) => (
							<g key={d}>
								<path
									d={d}
									stroke="var(--ef-wire)"
									vectorEffect="non-scaling-stroke"
								/>
								<motion.path
									d={d}
									stroke="currentColor"
									strokeLinecap="round"
									strokeWidth="1.4"
									vectorEffect="non-scaling-stroke"
									initial={false}
									animate={{
										pathLength: active ? 1 : 0,
										opacity: active ? 0.75 : 0,
									}}
									transition={{
										duration: quiet || !active ? 0 : 0.38,
										ease: settle,
									}}
								/>
							</g>
						));
					})}
				</svg>
				<Node
					icon={MailCheck}
					label={invalid ? "Invalid" : "Validate"}
					x={12}
					y={50}
					state={invalid ? "failed" : spans.length ? "done" : "idle"}
				/>
				{checks.map(({ name, icon, y }) => (
					<Node
						key={name}
						icon={icon}
						label={name === "Seats" && full ? "No seats" : name}
						x={50}
						y={y}
						state={stateOf(
							spans.find((s) => s.name === name),
							interrupted,
						)}
					/>
				))}
				<Node
					icon={Send}
					label={deliveryLabel}
					x={88}
					y={50}
					state={delivery}
				/>
			</div>
		</div>
	);
}
