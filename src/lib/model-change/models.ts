import * as Context from "effect/Context";
import * as Data from "effect/Data";
import * as Effect from "effect/Effect";

export class ApiKey extends Context.Tag("Model/ApiKey")<ApiKey, string>() {}
class RateLimited extends Data.TaggedError("RateLimited") {}

export type Reply = { status: number; body: string };
export const ok = (body: string): Reply => ({ status: 200, body });
export const busy = () =>
	Effect.succeed<Reply>({ status: 429, body: "Try again later" });

// Only the providers are fixtures. The two requests exercise different
// responses, without sending prompts or credentials to an external API.
export const key = "demo";
export const chatPrompt = "Say hello";
export const localModel = (input: string) =>
	Effect.succeed(input === chatPrompt ? "Hello" : "Launch confirmed");

export const hostedModel = (input: string) =>
	Effect.gen(function* () {
		const credential = yield* ApiKey;
		if (credential !== key) return yield* Effect.die("Invalid demo key");
		if (input === chatPrompt) return yield* Effect.fail(new RateLimited());
		return "Launch confirmed";
	});
