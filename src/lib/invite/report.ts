import type { Frame } from "./contract";

export type Phase = "ready" | "running" | "invalid" | "complete" | "error";
export const seconds = (ms: number) => `${Number((ms / 1000).toFixed(2))}s`;

export const demoNote = "Demo only. No email will be sent.";

const features = {
	schema: ["Unified schema", "Form and API share one email rule"],
	mailer: ["Dependency injection", "Swap the real mailer for a test one"],
	checks: ["Structured concurrency", "Check permissions and seats in parallel"],
	errors: ["Typed errors", "Tell a full workspace from a mail outage"],
	retry: ["Scheduling", "Retry only the failed email after 1s"],
	trace: ["Built-in tracing", "See every check and retry in one trace"],
} as const;

export type Feature = keyof typeof features;
type State = "idle" | "active" | "done" | "blocked" | "skipped" | "recovered";
type Reading = { state: State; detail: string };

// The scenario is deliberately absent. Only observations from this request
// can turn a feature into a completed, failed or skipped step.
export function report(phase: Phase, frame?: Frame) {
	const spans = frame?.spans ?? [];
	const permissions = spans.find((s) => s.name === "Permissions");
	const seats = spans.find((s) => s.name === "Seats");
	const parallel =
		permissions &&
		seats &&
		Math.max(permissions.start, seats.start) <
			Math.min(permissions.end ?? Infinity, seats.end ?? Infinity);
	const emails = spans.filter((s) => s.name === "Email");
	const retryCount = Math.max(0, emails.length - 1);
	const elapsed = spans.find((s) => s.name === "Invite")?.end;
	const sent = frame?.outcome === "Sent";
	const full = frame?.outcome === "WorkspaceFull";
	const retryDelay =
		phase === "running" && emails.length === 1 && !frame?.outcome
			? frame?.retryMs
			: undefined;
	const readings: Partial<Record<Feature, Reading>> = {};
	let summary = demoNote;

	if (phase === "invalid") {
		summary = "Enter a valid email address.";
		readings.schema = { state: "blocked", detail: "Rejected by the form" };
		readings.errors = { state: "blocked", detail: "Invalid email format" };
		readings.trace = { state: "skipped", detail: "No request sent" };
	} else if (phase !== "ready") {
		summary = "Validating email…";
		readings.schema = frame
			? { state: "done", detail: "Form and API passed" }
			: { state: "active", detail: "Checking email…" };
		if (frame?.mailer)
			readings.mailer = { state: "done", detail: `${frame.mailer} provided` };
		if (permissions || seats) {
			summary = "Checking access and seats…";
			readings.checks = {
				state: "active",
				detail: parallel ? "Checking both in parallel…" : "Checking access…",
			};
			if (permissions?.end !== undefined && seats?.end !== undefined)
				readings.checks = {
					state: "done",
					detail: parallel
						? "Two checks ran in parallel"
						: "Two checks ran in sequence",
				};
		}
		if (emails.length)
			summary = retryCount ? "Retrying delivery…" : "Sending invite…";
		if (frame?.mailError)
			readings.errors = sent
				? { state: "recovered", detail: "Recovered from mail outage" }
				: { state: "blocked", detail: "Mail outage detected" };
		if (retryDelay !== undefined) {
			summary = `Email failed. Retrying in ${seconds(retryDelay)}…`;
			readings.retry = {
				state: "active",
				detail: `Retry in ${seconds(retryDelay)}`,
			};
		} else if (retryCount && emails[0].end !== undefined) {
			const gap = emails[1].start - emails[0].end;
			readings.retry = {
				state: "done",
				detail: `Email retried after ${seconds(gap)}`,
			};
		}
		if (sent) {
			summary = retryCount
				? "Invite sent. Only the email was retried."
				: "Invite sent on the first attempt.";
			readings.errors ??= { state: "done", detail: "No errors raised" };
			readings.retry ??= { state: "skipped", detail: "No retry needed" };
		} else if (full) {
			summary = "Workspace full. No email sent.";
			readings.errors = { state: "blocked", detail: "No seats available" };
			readings.retry = { state: "skipped", detail: "Delivery skipped" };
		} else if (frame?.outcome === "MailUnavailable") {
			summary = "Email unavailable";
		}
		if (frame)
			readings.trace =
				elapsed !== undefined
					? { state: "done", detail: `${spans.length} spans` }
					: { state: "active", detail: "Recording spans…" };
		if (phase === "error") summary = "Demo interrupted. Try again.";
	}

	const entries = (Object.keys(features) as Feature[]).map((id) => {
		const [name, hint] = features[id];
		let reading = readings[id];
		if (phase === "running" && !reading)
			reading = { state: "idle", detail: "Pending" };
		if (phase === "error" && (!reading || reading.state === "active"))
			reading = { state: "skipped", detail: "Unconfirmed" };
		if (phase === "invalid" && !reading)
			reading = { state: "skipped", detail: "Skipped" };
		return {
			id,
			name,
			hint,
			state: reading?.state ?? "idle",
			detail: reading?.detail ?? hint,
		};
	});
	return {
		entries,
		summary,
		spans,
		sent,
		full,
		retrying: retryDelay !== undefined,
		retryCount,
		elapsed,
	};
}
