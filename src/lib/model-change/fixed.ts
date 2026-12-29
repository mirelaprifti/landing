import * as Effect from "effect/Effect";
import { ApiKey, busy, hostedModel, key, ok, type Reply } from "./models";

export const generate = hostedModel;

// biome-ignore format: keep the type boundary visible on narrow screens
export const chat = (
	prompt: string,
): Effect.Effect<Reply> =>
	generate(prompt).pipe(
		Effect.map(ok),
		Effect.catchTag("RateLimited", busy),
		Effect.provideService(ApiKey, key),
	);

// biome-ignore format: keep the type boundary visible on narrow screens
export const summary = (
	text: string,
): Effect.Effect<string> =>
	generate(text).pipe(
		Effect.orElseSucceed(() => "None"),
		Effect.provideService(ApiKey, key),
	);
