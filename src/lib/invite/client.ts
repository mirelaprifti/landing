import { decodeInvite, type Frame, type Invite } from "./contract";

async function dispatch(request: Request) {
	if (import.meta.env.INVITE_API) return fetch(request);
	const { handleInvite } = await import("./server");
	return handleInvite(request);
}

export async function runInvite(
	input: Invite,
	emit: (frame: Frame) => void,
	signal: AbortSignal,
	send = dispatch,
) {
	const decoded = decodeInvite(input);
	if (decoded._tag === "Left") return "invalid";
	const base = import.meta.env.BASE_URL.replace(/\/$/, "");
	const response = await send(
		new Request(new URL(`${base}/api/invite`, location.origin), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(decoded.right),
			signal,
		}),
	);
	if (!response.ok || !response.body) throw new Error("Invite request failed");
	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
	let pending = "";
	let complete = false;
	try {
		while (!signal.aborted) {
			const { value, done } = await reader.read();
			if (done) break;
			const lines = (pending + value).split("\n");
			pending = lines.pop() ?? "";
			for (const line of lines) {
				const frame: Frame = JSON.parse(line);
				emit(frame);
				complete = !!frame.outcome;
			}
		}
		if (!complete) throw new Error("Incomplete invite response");
		return "complete";
	} finally {
		await reader.cancel();
	}
}
