import { afterEach, expect, it, vi } from "vitest";
import { runInvite } from "../src/lib/invite/client";
import type { Frame, Invite } from "../src/lib/invite/contract";
import { type Phase, report, seconds } from "../src/lib/invite/report";
import { handleInvite } from "../src/lib/invite/server";

const email = "alex@example.com";
afterEach(() => {
	vi.unstubAllGlobals();
});

function read(phase: Phase, frame?: Frame) {
	const { entries } = report(phase, frame);
	expect(entries).toHaveLength(6);
	return Object.fromEntries(entries.map((r) => [r.id, r.detail]));
}

async function run(scenario: Invite["scenario"]) {
	const frames: Frame[] = [];
	vi.stubGlobal("location", { origin: "http://localhost:4321" });
	const phase = await runInvite(
		{ email, scenario },
		(frame) => frames.push(frame),
		new AbortController().signal,
		handleInvite,
	);
	const last = frames.at(-1);
	if (!last) throw new Error("Missing final invite frame");
	expect(last.mailer).toBe("Demo mailer");
	expect(JSON.stringify(frames)).not.toContain(email);
	expect(
		frames.some((frame) => frame.spans.some((span) => span.end === undefined)),
	).toBe(true);
	expect(last.spans.every((span) => span.end !== undefined)).toBe(true);
	for (const frame of frames) {
		const r = report("running", frame);
		if (r.sent) expect(frame.spans.at(-1)?.failed).toBe(false);
		if (r.retrying)
			expect(frame.spans.filter((s) => s.name === "Email")).toHaveLength(1);
		expect(r.entries).toHaveLength(6);
	}
	const details = read(phase, last);
	expect(details.schema).toBe("Form and API passed");
	expect(details.mailer).toBe("Demo mailer provided");
	expect(details.checks).toBe("Two checks ran in parallel");
	expect(details.trace).toBe(`${last.spans.length} spans`);
	return { frames, last, details, result: report(phase, last) };
}

it("blocks invalid email at the form and independently at the API boundary", async () => {
	const invalid = { email: "broken", scenario: "normal" } as const;
	const dispatch = vi.fn(handleInvite);
	const phase = await runInvite(
		invalid,
		vi.fn(),
		new AbortController().signal,
		dispatch,
	);
	expect(phase).toBe("invalid");
	expect(dispatch).not.toHaveBeenCalled();
	expect(read(phase)).toEqual({
		schema: "Rejected by the form",
		mailer: "Skipped",
		checks: "Skipped",
		errors: "Invalid email format",
		retry: "Skipped",
		trace: "No request sent",
	});
	const response = await handleInvite(
		new Request("http://localhost:4321/api/invite", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(invalid),
		}),
	);
	expect(response.status).toBe(400);
});

it("checks permissions and seats in parallel, then retries just the failed delivery", async () => {
	const { frames, last, details, result } = await run("outage");
	expect(last.outcome).toBe("Sent");
	expect(last.spans.map((s) => s.name)).toEqual([
		"Invite",
		"Permissions",
		"Seats",
		"Email",
		"Email",
	]);
	const [root, permissions, seats, first, second] = last.spans;
	if (
		permissions.end === undefined ||
		seats.end === undefined ||
		first.end === undefined ||
		last.retryMs === undefined
	)
		throw new Error("Incomplete retry trace");
	expect(Math.max(permissions.start, seats.start)).toBeLessThan(
		Math.min(permissions.end, seats.end),
	);
	expect(Math.max(permissions.end, seats.end)).toBeLessThanOrEqual(first.start);
	expect(first.failed).toBe(true);
	expect(last.retryMs).toBe(1000);
	expect(frames.some((f) => report("running", f).retrying)).toBe(true);
	const gap = second.start - first.end;
	expect(gap).toBeGreaterThanOrEqual(last.retryMs - 20);
	expect(second.failed).toBe(false);
	expect(root.failed).toBe(false);
	expect(details.retry).toBe(`Email retried after ${seconds(gap)}`);
	expect(details.errors).toBe("Recovered from mail outage");
	expect(result.retryCount).toBe(1);
	expect(result.elapsed).toBe(root.end);
	expect(result.summary).toBe("Invite sent. Only the email was retried.");
}, 10000);

it("skips delivery when a workspace is full", async () => {
	const { last, result, details } = await run("full");
	expect(last.outcome).toBe("WorkspaceFull");
	expect(last.retryMs).toBeUndefined();
	expect(last.spans.find((s) => s.name === "Seats")?.failed).toBe(true);
	expect(last.spans.some((s) => s.name === "Email")).toBe(false);
	expect(result.summary).toBe("Workspace full. No email sent.");
	expect(result.retryCount).toBe(0);
	expect(details.errors).toBe("No seats available");
	expect(details.retry).toBe("Delivery skipped");
});

it("sends once when there is no outage", async () => {
	const { last, result, details } = await run("normal");
	expect(last.outcome).toBe("Sent");
	expect(last.spans.filter((s) => s.name === "Email")).toHaveLength(1);
	expect(last.retryMs).toBeUndefined();
	expect(result.retryCount).toBe(0);
	expect(result.summary).toBe("Invite sent on the first attempt.");
	expect(details.errors).toBe("No errors raised");
	expect(details.retry).toBe("No retry needed");
});

it("doesn't report a completed run if the stream ended early", async () => {
	vi.stubGlobal("location", { origin: "http://localhost:4321" });
	const incomplete = { spans: [{ name: "Invite", start: 0 }] } satisfies Frame;
	const send = async () => new Response(`${JSON.stringify(incomplete)}\n`);
	await expect(
		runInvite(
			{ email, scenario: "outage" },
			vi.fn(),
			new AbortController().signal,
			send,
		),
	).rejects.toThrow("Incomplete");
	expect(read("error", incomplete).trace).toBe("Unconfirmed");
	expect(report("error", incomplete).sent).toBe(false);
});
