import fixed from "./fixed.ts?raw";
import local from "./local.ts?raw";

// Display the same TypeScript that runs in the browser. The intermediate
// example changes just the provider, leaving both callers untouched.
export const programs = {
	local,
	hosted: local.replaceAll("localModel", "hostedModel"),
	fixed,
};
export type Version = keyof typeof programs;
export type Caller = "chat" | "summary";

function sections(source: string) {
	const [, model, chat, summary] = source
		.trim()
		.replace(/^\/\/ biome-ignore .*\n/gm, "")
		.split(/\n\s*\n/);
	return {
		model,
		chat: chat.replaceAll("\t", "  ").split("\n"),
		summary: summary.replaceAll("\t", "  ").split("\n"),
	};
}

export const snippets = {
	local: sections(programs.local),
	hosted: sections(programs.hosted),
	fixed: sections(programs.fixed),
};
