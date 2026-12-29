import { expect, it } from "vitest";
import { BLOG_POSTS, getPostUrl } from "../src/data/blog";
import { EPISODES } from "../src/data/episodes";
import { blogCard, cards, previewFor } from "../src/og/cards";
import { headline } from "../src/og/og-fonts";
import { generateOgImage } from "../src/og/og-image";

it("generates previews for the same paths used by articles and episodes", () => {
	for (const post of BLOG_POSTS.filter((p) => !p.url)) {
		const path = new URL(
			getPostUrl(post),
			"https://effect.website",
		).pathname.replace(/\/$/, "");
		expect(previewFor(path).path.split("?")[0]).toBe(`/og${path}.png`);
	}
	for (const episode of EPISODES) {
		const path = `/podcast/episodes/${episode.slug}`;
		expect(previewFor(`/landing${path}/`).path.split("?")[0]).toBe(
			`/og${path}.png`,
		);
		expect(previewFor(path).alt).toContain(episode.guest);
	}
});

it("uses the nearest available card under the deployment prefix", () => {
	expect(previewFor("/landing/docs/v4/onboarding/").path.split("?")[0]).toBe(
		"/og/docs/v4/onboarding.png",
	);
	expect(previewFor("/landing/")).toEqual(previewFor("/"));
	expect(previewFor("/landing/docs/api/v3/cli/HelpDoc/Span")).toEqual(
		previewFor("/docs/api/v3/cli"),
	);
	expect(previewFor("/blog/unlisted")).toEqual(previewFor("/blog"));
	expect(previewFor("/unknown")).toEqual(previewFor("/"));
});

it("uses series titles and issue numbers, independent of the homepage teaser", () => {
	const weekly = BLOG_POSTS.find((p) =>
		p.tags.includes("This Week In Effect"),
	)!;
	const card = blogCard({
		...weekly,
		title: "This Week in Effect #1000",
		headline: "A single story",
	});
	expect(card).toMatchObject({
		art: "number",
		number: "1000",
		detail: weekly.date,
	});
	expect(card.title).not.toContain("A single story");
	expect(cards.get("blog/module-of-the-week/event-log")).toMatchObject({
		art: "module",
		title: "EventLog",
	});
	expect(cards.get("blog/astra-vs-the-boys")?.title).toBe(
		"One bug, 207 pull requests",
	);
});

it("keeps all titles intact in at most four lines", () => {
	for (const card of cards.values()) {
		const { lines, size } = headline(card.title);
		expect(lines.join(" ")).toBe(card.title.replace(/\s+/g, " ").trim());
		expect(lines.length).toBeLessThanOrEqual(4);
		expect(size).toBeGreaterThanOrEqual(40);
	}
});

it("renders each illustration as a real 1200 × 630 PNG", () => {
	const examples = new Map(
		Array.from(cards.values(), (card) => [card.art, card]),
	);
	for (const card of examples.values()) {
		const png = generateOgImage(card);
		expect(png.toString("ascii", 1, 4)).toBe("PNG");
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
	}
});
