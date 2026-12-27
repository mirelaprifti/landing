import * as Context from "effect/Context";
import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import { expect, expectTypeOf, it } from "vitest";

// The Why Effect diagram models a shared function with two callers.
// Keep the type check here so the homepage never has to ship the compiler.
class ApiKey extends Context.Tag("Model/ApiKey")<ApiKey, string>() {}
class RateLimited extends Data.TaggedError("RateLimited") {}

const local = Effect.succeed("local response");
const hosted = (atLimit: boolean) =>
	Effect.gen(function* () {
		yield* ApiKey;
		if (atLimit) return yield* Effect.fail(new RateLimited());
		return "hosted response";
	});

function app<E, R>(model: Effect.Effect<string, E, R>) {
	const generateText = model.pipe(Effect.map((response) => response.trim()));

	// The endpoint already supplies credentials. The job already has a fallback.
	const chat = generateText.pipe(
		Effect.provideService(ApiKey, "test"),
		Effect.map((body) => ({ status: 200, body })),
	);
	const summary = generateText.pipe(
		Effect.orElseSucceed(() => "cached summary"),
	);
	return { chat, summary };
}

type Response = { status: number; body: string };

it("the local model leaves both callers ready to run", () => {
	const { chat, summary } = app(local);
	expectTypeOf(chat).toEqualTypeOf<Effect.Effect<Response>>();
	expectTypeOf(summary).toEqualTypeOf<Effect.Effect<string>>();
});

it("switching models exposes a different unresolved type in each caller", () => {
	const { chat, summary } = app(hosted(false));
	expectTypeOf(chat).toEqualTypeOf<Effect.Effect<Response, RateLimited>>();
	expectTypeOf(summary).toEqualTypeOf<Effect.Effect<string, never, ApiKey>>();
});

it("mapping rate limits to HTTP 429 and supplying the job key satisfies both boundaries", async () => {
	const fix = (atLimit: boolean) => {
		const { chat, summary } = app(hosted(atLimit));
		const endpoint: Effect.Effect<Response> = chat.pipe(
			Effect.catchTag("RateLimited", () =>
				Effect.succeed({ status: 429, body: "Try again later" }),
			),
		);
		const job: Effect.Effect<string> = summary.pipe(
			Effect.provideService(ApiKey, "test"),
		);
		return Effect.runPromise(Effect.all({ endpoint, job }));
	};
	expect(await fix(true)).toEqual({
		endpoint: { status: 429, body: "Try again later" },
		job: "cached summary",
	});
	expect(await fix(false)).toEqual({
		endpoint: { status: 200, body: "hosted response" },
		job: "hosted response",
	});
});
