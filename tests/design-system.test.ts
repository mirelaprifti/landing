import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
	example,
	names,
	sourcePath,
} from "../src/components/landing/design-system/catalog";

describe("website guide", () => {
	it("covers the shared UI files", () => {
		const sources = names.map(sourcePath);
		for (const file of readdirSync("src/components/ui").filter((file) =>
			file.endsWith(".tsx"),
		))
			expect(sources).toContain(`src/components/ui/${file}`);
	});
	it.each(names)("points %s examples to a named export", (name) => {
		const path = sourcePath(name);
		expect(readFileSync(path, "utf8")).toMatch(
			new RegExp(`export (?:function |const |class |\\{ )${name}\\b`),
		);
		expect(example(name)).toContain(`<${name}`);
	});
});
