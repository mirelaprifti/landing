import { resolve } from "node:path";
import * as Effect from "effect/Effect";
import ts from "typescript";
import { expect, it } from "vitest";
import * as fixed from "../src/lib/model-change/fixed";
import { chatPrompt } from "../src/lib/model-change/models";
import { runExample } from "../src/lib/model-change/run";
import { programs, snippets } from "../src/lib/model-change/source";

it("reports exactly the two illustrated errors in the unchanged callers", () => {
	// Compile the actual snippets together, keeping the compiler out of the browser.
	const options: ts.CompilerOptions = {
		strict: true,
		skipLibCheck: true,
		noEmit: true,
		types: [],
		target: ts.ScriptTarget.ES2022,
		module: ts.ModuleKind.ESNext,
		moduleResolution: ts.ModuleResolutionKind.Bundler,
	};
	const files = Object.entries(programs).map(([name, text]) => ({
		path: resolve(`src/lib/model-change/${name}.ts`),
		text,
	}));
	const host = ts.createCompilerHost(options);
	const read = host.readFile;
	host.readFile = (name) =>
		files.find((f) => f.path === name)?.text ?? read(name);
	const program = ts.createProgram(
		files.map((file) => file.path),
		options,
		host,
	);
	const diagnostics = ts
		.getPreEmitDiagnostics(program)
		.map(({ file, messageText, start }) => ({
			file: file?.fileName.split("/").pop(),
			line:
				file && start !== undefined
					? file.text.slice(start).split("\n")[0]
					: undefined,
			message: ts.flattenDiagnosticMessageText(messageText, "\n"),
		}));
	expect(diagnostics).toEqual([
		{
			file: "hosted.ts",
			line: expect.stringContaining("generate(prompt)"),
			message: expect.stringContaining(
				"Type 'RateLimited' is not assignable to type 'never'",
			),
		},
		{
			file: "hosted.ts",
			line: expect.stringContaining("generate(text)"),
			message: expect.stringContaining(
				"Type 'ApiKey' is not assignable to type 'never'",
			),
		},
	]);
});

it("changes only the shared model before fixing the two callers", () => {
	expect(snippets.local.model).toContain("localModel");
	for (const snippet of Object.values(snippets)) {
		for (const line of [...snippet.chat, ...snippet.summary]) {
			expect(line.length).toBeLessThanOrEqual(41);
		}
	}
	expect(snippets.hosted.model).toContain("hostedModel");
	expect(snippets.hosted.model).toEqual(snippets.fixed.model);
	for (const caller of ["chat", "summary"] as const) {
		expect(snippets.hosted[caller]).toEqual(snippets.local[caller]);
		const added = snippets.fixed[caller].filter(
			(line) => !snippets.local[caller].includes(line),
		);
		expect(added).toHaveLength(1);
		expect(added[0]).toContain(
			caller === "chat" ? "catchTag" : "provideService",
		);
	}
});

it("runs the local program, catches a real typed failure and supplies the job key", () => {
	expect(runExample("local")).toEqual({
		chat: { status: 200, body: "Hello" },
		summary: "Launch confirmed",
	});
	expect(runExample("fixed")).toEqual({
		chat: { status: 429, body: "Try again later" },
		summary: "Launch confirmed",
	});
	expect(Effect.runSync(fixed.chat("Write a summary")).status).toBe(200);
	expect(Effect.runSync(fixed.summary(chatPrompt))).toBe("None");
});
