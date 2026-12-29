import * as Effect from "effect/Effect";
import * as fixed from "./fixed";
import * as local from "./local";
import { chatPrompt } from "./models";

// Only the two programs that satisfy both type boundaries can run.
export function runExample(version: "local" | "fixed") {
	const { chat, summary } = version === "local" ? local : fixed;
	return Effect.runSync(
		Effect.all({
			chat: chat(chatPrompt),
			summary: summary("The product launch has been confirmed."),
		}),
	);
}
