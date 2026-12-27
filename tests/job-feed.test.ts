import { afterEach, expect, it, vi } from "vitest";
import { JOBS } from "../src/data/effect-jobs";
import { fetchJobs, parseJobs } from "../src/data/job-feed";

const opening = {
	id: "sample",
	addedOn: "2026-12-01",
	company: "Example",
	role: "Engineer",
	url: "https://example.org/careers#engineer",
	logo: "example.svg",
};

afterEach(() => {
	vi.restoreAllMocks();
});

it("uses the feed alone for membership and sorts by date, company and role", () => {
	const jobs = parseJobs([
		{ ...opening, id: "older", addedOn: "2026-11-30" },
		{ ...opening, id: "lead", role: "Lead" },
		opening,
		{ ...opening, id: "other", company: "Another" },
	]);
	expect(jobs.map((job) => job.id)).toEqual([
		"other",
		"sample",
		"lead",
		"older",
	]);
	expect(jobs[1].logo).toMatch(/\/assets\/company-logos\/example\.svg$/);
	expect(parseJobs([])).toEqual([]);
});

it("keeps local summaries only for matching roles and reflects upstream edits", () => {
	const saved = JOBS[0];
	const updated = {
		...saved,
		addedOn: "2026-11-16",
		location: "Italy",
		logo: "icon.svg",
	};
	expect(parseJobs([updated])).toMatchObject([
		{ location: "Italy", logo: saved.logo, description: saved.description },
	]);
	const [replacement] = parseJobs([{ ...updated, url: opening.url }]);
	expect(replacement.url).toBe(opening.url);
	expect(replacement.description).toBeUndefined();
});

it("rejects invalid updates without publishing a partial board", () => {
	expect(() => parseJobs([opening, opening])).toThrow();
	expect(() =>
		parseJobs([opening, { ...opening, id: "bad", url: "javascript:alert(1)" }]),
	).toThrow();
	expect(() => parseJobs([{ ...opening, addedOn: "2026-02-31" }])).toThrow();
	expect(
		parseJobs([{ ...opening, logo: "../other.svg" }])[0].logo,
	).toBeUndefined();
});

it("distinguishes outages and invalid data from a valid removal of all roles", async () => {
	vi.spyOn(console, "warn").mockImplementation(() => {});
	vi.spyOn(globalThis, "fetch")
		.mockRejectedValueOnce(new Error("offline"))
		.mockResolvedValueOnce(new Response("", { status: 503 }))
		.mockResolvedValueOnce(Response.json({ jobs: [] }))
		.mockResolvedValueOnce(Response.json([]));
	expect(await fetchJobs()).toBeUndefined();
	expect(await fetchJobs()).toBeUndefined();
	expect(await fetchJobs()).toBeUndefined();
	expect(await fetchJobs()).toEqual([]);
});
