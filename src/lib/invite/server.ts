import * as Context from "effect/Context";
import * as Data from "effect/Data";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Schedule from "effect/Schedule";
import type { Span } from "effect/Tracer";
import { decodeInvite, type Frame, type Invite, type Step } from "./contract";

class WorkspaceFull extends Data.TaggedError("WorkspaceFull") {}
class MailUnavailable extends Data.TaggedError("MailUnavailable") {}

const Mailer = Context.GenericTag<{
	name: string;
	send: (email: string) => Effect.Effect<void, MailUnavailable>;
}>("InviteDemo/Mailer");

// Each run has its own sandbox. No external service, persistence or real delivery.
function demoMailer(outage: boolean) {
	const outbox = new Set<string>();
	return Layer.succeed(Mailer, {
		name: "Demo mailer",
		send: (email) =>
			Effect.gen(function* () {
				yield* Effect.sleep("480 millis");
				if (outage) {
					outage = false;
					return yield* Effect.fail(new MailUnavailable());
				}
				outbox.add(email);
			}),
	});
}

function invite(input: Invite, publish: (frame: Frame) => void) {
	const spans: { name: Step; span: Span }[] = [];
	let frame: Frame = { spans: [] };
	const update = (patch: Partial<Frame> = {}) =>
		Effect.sync(() => {
			const origin = spans[0].span.status.startTime;
			frame = {
				...frame,
				...patch,
				spans: spans.map(({ name, span: { status } }) => ({
					name,
					start: Number(status.startTime - origin) / 1e6,
					...(status._tag === "Ended" && {
						end: Number(status.endTime - origin) / 1e6,
						failed: status.exit._tag === "Failure",
					}),
				})),
			};
			publish(frame);
		});
	const trace =
		(name: Step) =>
		<A, E, R>(task: Effect.Effect<A, E, R>) =>
			Effect.useSpan(name, (span) => {
				spans.push({ name, span });
				return update().pipe(
					Effect.zipRight(task),
					Effect.withParentSpan(span),
				);
			}).pipe(Effect.ensuring(update()));

	const retry = Schedule.spaced("1 second").pipe(
		Schedule.intersect(Schedule.recurs(1)),
		Schedule.modifyDelayEffect((_, delay) =>
			update({ retryMs: Duration.toMillis(delay) }).pipe(Effect.as(delay)),
		),
	);

	const run = Effect.gen(function* () {
		const mailer = yield* Mailer;
		yield* update({ mailer: mailer.name });
		const workspace = {
			role: "admin",
			seats: input.scenario === "full" ? 0 : 1,
		};
		const permissions = Effect.sleep("540 millis").pipe(
			Effect.zipRight(Effect.sync(() => workspace.role === "admin")),
			trace("Permissions"),
		);
		const seats = Effect.sleep("760 millis").pipe(
			Effect.zipRight(
				Effect.suspend(() =>
					workspace.seats > 0 ? Effect.void : Effect.fail(new WorkspaceFull()),
				),
			),
			trace("Seats"),
		);
		const [allowed] = yield* Effect.all([permissions, seats], {
			concurrency: "unbounded",
		});
		if (!allowed) return yield* Effect.dieMessage("Expected a demo admin");

		// The retry boundary encloses only the side effect that can recover.
		yield* mailer.send(input.email).pipe(
			trace("Email"),
			Effect.tapError((failure) => update({ mailError: failure._tag })),
			Effect.retry(retry),
		);
	});

	return run.pipe(
		Effect.provide(demoMailer(input.scenario === "outage")),
		trace("Invite"),
		Effect.matchEffect({
			onSuccess: () => update({ outcome: "Sent" }),
			onFailure: (failure) => update({ outcome: failure._tag }),
		}),
	);
}

// Stream actual Effect spans as they start and finish. The static build calls
// this same Request handler in-process, without a network or server dependency.
export async function handleInvite(request: Request): Promise<Response> {
	if (request.method !== "POST") return new Response(null, { status: 405 });
	if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
		return new Response(null, { status: 415 });
	const decoded = decodeInvite(await request.json().catch(() => null));
	if (decoded._tag === "Left") return new Response(null, { status: 400 });

	const abort = new AbortController();
	const cancel = () => abort.abort();
	const encoder = new TextEncoder();
	return new Response(
		new ReadableStream({
			start(controller) {
				request.signal.addEventListener("abort", cancel, { once: true });
				if (request.signal.aborted) cancel();
				const send = (frame: Frame) => {
					if (!abort.signal.aborted)
						controller.enqueue(encoder.encode(`${JSON.stringify(frame)}\n`));
				};
				void Effect.runPromise(invite(decoded.right, send), {
					signal: abort.signal,
				})
					.then(
						() => controller.close(),
						(error) => controller.error(error),
					)
					.finally(() => request.signal.removeEventListener("abort", cancel));
			},
			cancel,
		}),
		{
			headers: {
				"Content-Type": "application/x-ndjson",
				"Cache-Control": "no-store, no-transform",
				"X-Accel-Buffering": "no",
			},
		},
	);
}
