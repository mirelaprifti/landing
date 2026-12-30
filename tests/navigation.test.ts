import { expect, it } from "vitest";
import { navIndex } from "../src/components/landing/navIndex";
import {
	defaultVersion,
	playgroundPackages,
	sharedVersion,
} from "../src/components/landing/playgroundVersions";
import { searchEntries } from "../src/components/landing/searchEntries";
import { VERSION_LABELS } from "../src/components/ui/VersionSwitch";

it("opens and resets to stable v4 while honoring a shared v3 example", () => {
	expect(defaultVersion).toBe("v4");
	expect(VERSION_LABELS[defaultVersion]).toBe("v4");
	expect(playgroundPackages[defaultVersion]).toMatch(/^4\.\d+\.\d+$/);
	expect(sharedVersion(null)).toBe(defaultVersion);
	expect(sharedVersion("invalid")).toBe(defaultVersion);
	expect(sharedVersion("v4")).toBe("v4");
	expect(sharedVersion("v3")).toBe("v3");
});

it.each([false, true])(
	"finds service and retry guides in search (docs only = %s)",
	(docs) => {
		const find = (term: string) =>
			searchEntries(navIndex, term, docs).map((item) => item.href);
		const base = "https://effect.website/docs/v4";
		for (const query of ["Dependency injection", " DI ", "dependencies"]) {
			expect(find(query).slice(0, 2)).toEqual([
				`${base}/requirements-management/services`,
				`${base}/requirements-management/layers`,
			]);
		}
		for (const query of [
			"retry",
			"Effect.retry",
			"retries",
			"retry policy",
			"exponential backoff",
		]) {
			expect(find(query)[0]).toBe(`${base}/error-management/retrying`);
		}
		const concurrency = find("basic concurrency");
		expect(concurrency).toEqual([`${base}/concurrency/basic-concurrency`]);
	},
);

it("includes the weekly archive in site search and excludes it from Docs", () => {
	expect(searchEntries(navIndex, "#150", false)[0]?.href).toBe(
		"https://effect.website/blog/this-week-in-effect/150/",
	);
	expect(searchEntries(navIndex, "#150", true)).toEqual([]);
});
