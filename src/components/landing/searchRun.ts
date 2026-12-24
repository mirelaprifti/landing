import * as Context from "effect/Context";
import * as Data from "effect/Data";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Schedule from "effect/Schedule";
import * as Schema from "effect/Schema";
import type { Span } from "effect/Tracer";

type Stage = "binding" | "search" | "backoff" | "retry" | "cache" | "complete";
export type SearchFrame = {
	stage: Stage;
	offline: boolean;
	documents?: number;
	matches?: number;
	attempts: number;
	delays: number[];
	spans: { name: string; start: number; end: number }[];
};

class ServiceUnavailable extends Data.TaggedError("ServiceUnavailable") {}
const CodeSearch = Context.GenericTag<{
	search: (query: string) => Effect.Effect<unknown, ServiceUnavailable>;
}>("CodeSearch");

// Only the I/O is local. Both code providers satisfy the same service contract.
const documents = [
	"Retry policies",
	"Retry schedules",
	"Retrying requests",
	"Tracing",
];
const files = ["retry.ts", "retry.test.ts", "client.ts"];
const snapshot: unknown = ["retry.ts", "retry.test.ts"];
const lookup = (items: string[], query: string) =>
	items.filter((item) => item.toLowerCase().includes(query));
const online = Layer.succeed(CodeSearch, {
	search: (query) => Effect.sync(() => lookup(files, query)),
});
const unavailable = Layer.succeed(CodeSearch, {
	search: () => Effect.fail(new ServiceUnavailable()),
});
const decode = Schema.decodeUnknown(Schema.Array(Schema.NonEmptyString));

export function runSearch(
	offline: boolean,
	emit: (frame: SearchFrame) => void,
	signal: AbortSignal,
) {
	const spans: Span[] = [];
	const trace =
		(name: string) =>
		<A, E, R>(task: Effect.Effect<A, E, R>) =>
			Effect.useSpan(name, (span) => {
				spans.push(span);
				return Effect.withParentSpan(task, span);
			});
	let frame: SearchFrame = {
		stage: "binding",
		offline,
		attempts: 0,
		delays: [],
		spans: [],
	};
	// Copy elapsed times from completed Effect spans, in milliseconds.
	const update = (patch: Partial<SearchFrame>) =>
		Effect.sync(() => {
			const origin = spans[0].status.startTime;
			const finished = spans.flatMap(({ name, status }) =>
				status._tag === "Ended"
					? [
							{
								name,
								start: Number(status.startTime - origin) / 1e6,
								end: Number(status.endTime - origin) / 1e6,
							},
						]
					: [],
			);
			frame = { ...frame, ...patch, spans: finished };
			if (!signal.aborted) emit(frame);
		});

	const retry = Schedule.exponential("1 second").pipe(
		Schedule.intersect(Schedule.recurs(2)),
		Schedule.modifyDelayEffect((_, delay) =>
			update({
				stage: "backoff",
				delays: [...frame.delays, Duration.toMillis(delay)],
			}).pipe(Effect.as(delay)),
		),
	);

	const query = "retry";
	const docs = Effect.sleep("550 millis").pipe(
		Effect.flatMap(() => decode(lookup(documents, query))),
		trace("docs"),
		Effect.tap((data) => update({ documents: data.length })),
	);
	const code = Effect.gen(function* () {
		const provider = yield* CodeSearch;
		const attempt = Effect.gen(function* () {
			yield* update({
				stage: frame.attempts ? "retry" : "search",
				attempts: frame.attempts + 1,
			});
			yield* Effect.sleep("740 millis");
			return yield* provider.search(query);
		}).pipe(trace("code"));

		// Only service failures can retry. A malformed response must fail validation.
		return yield* attempt.pipe(
			Effect.retry(retry),
			Effect.catchTag("ServiceUnavailable", () =>
				update({ stage: "cache" }).pipe(
					Effect.zipRight(Effect.sleep("850 millis")),
					Effect.as(snapshot),
					trace("cache"),
				),
			),
			Effect.flatMap(decode),
		);
	});

	const search = Effect.gen(function* () {
		yield* update({ stage: "binding" });
		yield* Effect.sleep("460 millis");
		return yield* Effect.all({ docs, code }, { concurrency: "unbounded" });
	});
	return Effect.runPromise(
		search.pipe(
			Effect.provide(offline ? unavailable : online),
			trace("search"),
			Effect.tap(({ code }) =>
				update({ stage: "complete", matches: code.length }),
			),
		),
		{ signal },
	);
}
