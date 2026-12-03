import { useState } from "react";
import { Button, Link, SoldOutButton } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";
import { GridOverlay } from "../GridOverlay";
import { EffectDaysNavigation } from "./EffectDaysNavigation";
import { EnjoyEffectDaysCTA } from "./EnjoyEffectDaysCTA";
import { Footer } from "./Footer";
import { SaveToCalendar } from "./SaveToCalendar";

/* Canonical text styles copied verbatim from TypographyStyleguidePage (/styleguide). */
const text = {
	pageTitle:
		"leading-[1.1] text-4xl font-bold tracking-tight text-zinc-900 md:text-5xl dark:text-white",
	eyebrow:
		"mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400",
	sectionTitle:
		"leading-tighter text-2xl font-bold text-zinc-900 md:text-3xl dark:text-white",
	subtitle: "mt-4 text-lg text-zinc-600 dark:text-zinc-400",
	cardTitle: "text-lg font-semibold text-zinc-900 dark:text-white",
	smallHeading: "text-base font-semibold text-zinc-900 dark:text-white",
	body: "text-base leading-relaxed text-zinc-600 dark:text-zinc-400",
	cardBody: "mt-1 text-sm leading-normal text-zinc-600 dark:text-zinc-400",
	micro:
		"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400",
};

/* Styleguide chrome strings — copy verbatim. */
const container = "mx-auto w-full max-w-[73.75rem] px-4";
/* Mobile rhythm is tighter than the styleguide's py-24: 64 top and bottom, so
   consecutive sections sit 128px apart instead of 192px. Desktop is unchanged. */
const sectionRhythm = "pt-16 pb-16 md:pt-40 md:pb-24";
/* Boxed mono label — the "Early bird" and per-pass tags in the tickets section,
   matching the timeline's "Next stop" chip. */
const chip =
	"border border-zinc-400 bg-white px-2 py-0.5 dark:border-zinc-600 dark:bg-zinc-950";

const PROGRAM = [
	{
		step: "01",
		day: "Wed",
		date: "Dec 9",
		id: "workshop",
		title: "Effect Workshop",
		description: "Full-day sessions led by Effect experts.",
	},
	{
		step: "02",
		day: "Thu",
		date: "Dec 10",
		id: "conference",
		title: "Effect Conference",
		description: "Engaging talks, afterparty & swags!",
	},
	{
		step: "03",
		day: "Fri",
		date: "Dec 11",
		id: "community",
		title: "Community Day",
		description: "More learning, networking, and fun!",
	},
];

/* Confirmed speakers, in a curated order: Kit, the MC, opens on a two-cell
   card beside Warp and Executor. The rest are placed for balance: bright,
   dark and strongly coloured portraits alternate across rows and down
   columns, so no edge glows and the loudest photo (Joel's) stays clear of
   the last row's open slot. Julius and Julia sit well apart so the similar
   names don't read as a duplicate. A card with no `photo` yet falls back to
   the initials placeholder below and switches over on its own once a path is
   dropped in.

   From md up every row runs four across (see SPEAKER_ROWS);
   the order above fills them left to right. */
export const SPEAKERS: {
	name: string;
	company: string;
	photo?: string;
	/** X handle, without the @. The card shows the icon only where one is set. */
	x?: string;
	/** The event's MC. Opens the grid on a two-cell card: the portrait, and
	 *  an "MC & speaker" label and bio beside it. One speaker. */
	host?: boolean;
	/** Host card only: a short bio under the portrait. */
	bio?: string;
}[] = [
	{
		name: "Kit Langton",
		company: "OpenCode",
		photo: "/assets/effect-days/kit-langton.png",
		x: "kitlangton",
		host: true,
		bio: "Built Visual Effect to watch fibers misbehave and the Effect Institute to explain why. Then moved OpenCode to Effect, and hasn't typed a line of code since.",
	},
	{
		name: "Adam Rankin",
		company: "Warp",
		photo: "/assets/effect-days/adam-rankin.png",
		x: "rankintweets",
	},
	{
		name: "Rhys Sullivan",
		company: "Executor",
		photo: "/assets/effect-days/rhys-sullivan.png",
		x: "RhysSullivan",
	},
	{
		name: "Julia Ortiz",
		company: "silklang.org",
		photo: "/assets/effect-days/julia.png",
		x: "JuliaScript",
	},
	{
		name: "Michael Arnaldi",
		company: "Effectful Technologies",
		photo: "/assets/effect-days/mike-race.png",
		x: "MichaelArnaldi",
	},
	{
		name: "John A. De Goes",
		company: "Ziverge",
		photo: "/assets/effect-days/john-degoes.png",
		x: "jdegoes",
	},
	{
		name: "Maximilian Schwarzmüller",
		company: "Academind",
		photo: "/assets/effect-days/maximilian.png",
		x: "maxedapps",
	},
	{
		name: "Leonie Gräßel",
		company: "Novelcrafter",
		photo: "/assets/effect-days/leonie.jpg",
		x: "spaceemotion",
	},
	{
		name: "Joel Hooks",
		company: "egghead.io",
		photo: "/assets/effect-days/joel-hooks.jpg",
		x: "joelhooks",
	},
	{
		name: "Sam Goodwin",
		company: "Alchemy",
		photo: "/assets/effect-days/sam-goodwin.png",
		x: "samgoodwin89",
	},
	{
		name: "Dillon Mulroy",
		company: "Cloudflare",
		photo: "/assets/effect-days/dillon-mulroy.png",
		x: "dillon_mulroy",
	},
	{
		name: "Devin Jameson",
		company: "Foldkit",
		photo: "/assets/effect-days/devin-jameson.jpg",
		x: "devinjameson",
	},
	{
		name: "Kyle Mistele",
		company: "HumanLayer",
		photo: "/assets/effect-days/kyle-mistele.png",
		x: "0xblacklight",
	},
	{
		name: "Julius Marminge",
		company: "T3 Code",
		photo: "/assets/effect-days/julius-marminge.jpeg",
		x: "jullerino",
	},
];

/* Early bird runs first. False once regular pricing starts, which drops the tag
   from the pass chips and prices the purchase rows at the regular figure with
   no strike-through. The early-bird figures stay on the passes below so the
   period can be run again for a future edition without re-entering them. */
const EARLY_BIRD_ON_SALE = false;

/* Prices carry both figures; which one is live is EARLY_BIRD_ON_SALE's call. */
const PASSES: {
	name: string;
	days: { date: string; name: string; included: boolean }[];
	/** Brighter border — marks the pass to buy. It moves when one sells out,
	 *  rather than drawing the eye to something nobody can take. */
	featured: boolean;
	/** Gone. The chip says so and the purchase rows give way to an inert one;
	 *  the day list stays, since what the pass covered is still worth reading. */
	soldOut?: boolean;
	pricing: {
		self: { earlyBird: string; regular: string; url: string };
		business: { earlyBird: string; regular: string; url: string };
	};
}[] = [
	{
		name: "Workshop, Conference & Community Pass",
		days: [
			{ date: "Dec 9", name: "Workshop Day", included: true },
			{ date: "Dec 10", name: "Conference Day", included: true },
			{ date: "Dec 11", name: "Community Day", included: true },
		],
		featured: false,
		soldOut: true,
		pricing: {
			self: {
				earlyBird: "€349",
				regular: "€449",
				url: "https://book.stripe.com/dRm6oH1Ncf6z9eJgF39oc0P",
			},
			business: {
				earlyBird: "€549",
				regular: "€649",
				url: "https://book.stripe.com/9B68wPgI6bUnbmRagF9oc0N",
			},
		},
	},
	{
		name: "Conference & Community Pass",
		days: [
			{ date: "Dec 9", name: "Workshop Day", included: false },
			{ date: "Dec 10", name: "Conference Day", included: true },
			{ date: "Dec 11", name: "Community Day", included: true },
		],
		featured: false,
		soldOut: true,
		pricing: {
			self: {
				earlyBird: "€249",
				regular: "€299",
				url: "https://book.stripe.com/7sY00j77wbUnfD760p9oc0K",
			},
			business: {
				earlyBird: "€399",
				regular: "€449",
				url: "https://book.stripe.com/bJedR94ZobUnduZ3Sh9oc0O",
			},
		},
	},
];

/* Sponsors, as a ruled ledger: one hairline table, a row per tier with its
   name in a left rail and the marks sharing the rest. Rank is carried by the
   row's height and the size of the marks in it — never by colour or by an
   empty cell — so the wall reads as one group of backers, and a new sponsor is
   one entry below, not a layout problem.

   Every mark renders in a single ink (see SponsorLogo). A sponsor's own colour
   would rank it by palette rather than by tier: the loudest brand in the list
   would read as the biggest backer whatever row it sat in. That also means one
   file per sponsor — no light/dark pair, since the ink follows the theme. */

const SPONSOR_TIERS: {
	tier: string;
	/** Rail label, in the page's mono micro style. */
	label: string;
	/** Columns the marks split into. Mobile counts are picked so no row ends
	 *  on an orphan. */
	cols: string;
	/** Cell height — the step between tiers. */
	cellClass: string;
	/** Fixed logo slot per tier, so marks in a row line up however tall each
	 *  one is set. */
	logoBox: string;
}[] = [
	{
		tier: "Main sponsor",
		label: "Main",
		cols: "grid-cols-1 sm:grid-cols-3",
		cellClass: "h-24 sm:h-28 lg:h-44",
		logoBox: "h-10",
	},
	{
		tier: "Partner",
		label: "Partners",
		/* Four marks: two-by-two on phones, quarters from sm — halves beside
		   the main row's thirds would make a partner cell the bigger one. */
		cols: "grid-cols-2 sm:grid-cols-4",
		/* Narrower than a main cell at every breakpoint, and shorter too, so
		   each partner cell stays smaller in area than a main one. */
		cellClass: "h-20 sm:h-24 lg:h-28",
		logoBox: "h-10",
	},
	{
		tier: "Community",
		label: "Community",
		/* Six marks: sixths from sm, so each cell is narrower than a partner
		   quarter as well as a step shorter; on phones they pair up into three
		   even rows. The odd-one-out span stays for when the count changes. */
		cols: "grid-cols-2 sm:grid-cols-6 [&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1",
		cellClass: "h-16 sm:h-20 lg:h-24",
		/* Tall enough for a stacked lockup; one-line marks set well under it. */
		logoBox: "h-12",
	},
];

const SPONSORS: {
	name: string;
	/** Tier — keys the row it lands in. */
	tier: string;
	/** Any colour: it is flattened to the wall's ink. Marks with a knockout
	 *  need the cut-out to be transparent rather than a light fill, or it
	 *  flattens shut along with everything else. */
	logo: string;
	/** Capped per mark, by eye, so marks set at different proportions read at
	 *  the same optical size. */
	logoHeight: string;
	websiteUrl: string;
}[] = [
	{
		name: "Effectful",
		tier: "Main sponsor",
		logo: "/assets/effect-days/Effectful-white.svg",
		/* Light strokes beside Warp's and Ziverge's heavy ones, so the lockup
		   runs wider than theirs to carry the same weight. */
		logoHeight: "h-10",
		websiteUrl: "https://effectful.co/",
	},
	{
		name: "Ziverge",
		tier: "Main sponsor",
		logo: "/assets/effect-days/ziverge.svg",
		/* Heavy caps, so a half step where the others take a whole one: at
		   h-6 it outweighs the two lighter lockups beside it. */
		logoHeight: "h-5.5",
		websiteUrl: "https://www.ziverge.com/",
	},
	{
		name: "Warp",
		tier: "Main sponsor",
		logo: "/assets/effect-days/warp.svg",
		logoHeight: "h-8",
		websiteUrl: "https://www.warp.dev/",
	},
	{
		name: "Betalyra",
		tier: "Partner",
		logo: "/assets/effect-days/betalyra-dark.svg",
		logoHeight: "h-10",
		websiteUrl: "https://betalyra.com/",
	},
	{
		name: "Inato",
		tier: "Partner",
		logo: "/assets/effect-days/inato.png",
		logoHeight: "h-8",
		websiteUrl: "https://www.inato.com/",
	},
	{
		name: "Cloudflare",
		tier: "Partner",
		logo: "/assets/effect-days/cloudflare.svg",
		/* Stacked lockup — cloud over wordmark — so it sets taller than the
		   one-line marks beside it for its type to match theirs. */
		logoHeight: "h-10",
		websiteUrl: "https://www.cloudflare.com/",
	},
	{
		name: "Datapizza",
		tier: "Partner",
		logo: "/assets/effect-days/datapizza.svg",
		/* A long, low lockup: set shorter than its row-mates so it doesn't
		   run wider than them. */
		logoHeight: "h-6",
		websiteUrl: "https://datapizza.tech/",
	},
	{
		name: "Novelcrafter",
		tier: "Community",
		logo: "/assets/effect-days/novelcrafter.svg",
		/* Its type is small inside a wide lockup, so it sets at the same
		   height as its row-mates rather than under them, or it reads a size
		   smaller. */
		logoHeight: "h-6",
		websiteUrl: "https://www.novelcrafter.com/",
	},
	{
		name: "Executor",
		tier: "Community",
		/* The dark file ships the disc solid with a light glyph, which the ink
		   flattening closes up; the mono file cuts the glyph out of the disc,
		   so the tile shows through it in either theme. */
		logo: "/assets/effect-days/executor-mono.png",
		logoHeight: "h-6",
		websiteUrl: "https://www.executor.sh/",
	},
	{
		name: "Factory",
		tier: "Community",
		/* Wide caps lockup: a half step under the one-line marks, so its
		   heavier letters don't make it the loudest in the row. */
		logo: "/assets/effect-days/factory.svg",
		logoHeight: "h-4",
		websiteUrl: "https://factory.ai/",
	},
	{
		name: "August",
		tier: "Community",
		logo: "/assets/effect-days/august.png",
		logoHeight: "h-5",
		websiteUrl: "https://www.august.computer/",
	},
	{
		name: "Academind",
		tier: "Community",
		/* Stacked lockup — mark over two lines of type — so it sets taller
		   than its one-line row-mates, but only enough that its letters sit
		   at their size; any taller and its solid mark outweighs the row. */
		logo: "/assets/effect-days/academind.svg",
		logoHeight: "h-10",
		websiteUrl: "https://academind.com/",
	},
	{
		name: "Alchemy",
		tier: "Community",
		/* Alchemy ships no lockup file, so this is rebuilt from their site's
		   logo: the yantra mark beside "Alchemy" in Source Serif 4 italic,
		   outlined to paths. */
		logo: "/assets/effect-days/alchemy.svg",
		logoHeight: "h-6",
		websiteUrl: "https://alchemy.run/",
	},
];

const EDITIONS = [
	{
		year: "2024",
		location: "Vienna, Austria",
		dates: "Feb 22-24",
		status: "past",
		note: "Where the Effect community gathered for the first time: 15 talks, 2 workshops.",
		playlistUrl:
			"https://www.youtube.com/playlist?list=PLDf3uQLaK2B_XZ8k3gD8R1k4-LBz8JmHP",
		image: "/assets/effect-days/ed-24-2.png",
		/* Greyscale strips the tint baked into this file, so the CSS duotone below
		   is the single source of the effect on every edition photo. */
		tint: true,
	},
	{
		year: "2025",
		location: "Livorno, Italy",
		dates: "Mar 19-21",
		status: "past",
		note: "Advanced use cases and real production stories: 19 talks, 2 workshops.",
		playlistUrl:
			"https://www.youtube.com/playlist?list=PLDf3uQLaK2B9vHzUNyvOSvoMv61LW7792",
		image: "/assets/effect-days/ed-25-3.png",
		tint: true,
	},
	{
		year: "2026",
		location: "Livorno, Italy",
		dates: "Dec 9-11",
		status: "next",
		note: "The 3rd edition. Back to the Tuscan coast, and you're invited.",
		playlistUrl: null,
		image: null,
		tint: false,
	},
];

const FAQS: Array<{ question: string; answer: React.ReactNode }> = [
	{
		question: "1. What is Effect Days?",
		answer: (
			<>
				Effect Days is a non-profit event dedicated to{" "}
				<Link href="https://effect.website" variant="inline">
					Effect
				</Link>
				, an open-source software library that offers an ecosystem of tools for
				building production-grade applications in TypeScript.
			</>
		),
	},
	{
		question: "2. When and where is Effect Days taking place?",
		answer: (
			<>
				Effect Days will take place on December 9-11, 2026 at{" "}
				<Link
					href="https://www.google.com/maps/search/?api=1&query=Palazzo+Pancaldi+Livorno"
					variant="inline"
				>
					Palazzo Pancaldi
				</Link>
				, Viale Italia, 56, 57127 Livorno LI, Italy.
			</>
		),
	},
	{
		question: "3. What is the schedule of the conference?",
		answer: (
			<>
				The full schedule for all three days is on the{" "}
				<Link href={getAssetPath("/effect-days/schedule")} variant="inline">
					schedule page
				</Link>
				. Talk titles will be added as we get closer to the event.
			</>
		),
	},
	{
		question: "4. Will the Effect Days conference be recorded?",
		answer: (
			<>
				The conference talks will be recorded and published on the{" "}
				<Link href="https://www.youtube.com/@effect-ts" variant="inline">
					Effect YouTube channel
				</Link>{" "}
				a few weeks later. In the meantime you can subscribe to our YouTube,
				follow{" "}
				<Link href="https://x.com/EffectTS_" variant="inline">
					Effect on X (Twitter)
				</Link>
				, or{" "}
				<Link href="https://discord.gg/effect-ts" variant="inline">
					join the community
				</Link>{" "}
				to stay updated.
			</>
		),
	},
	{
		question: "5. What is the Community Day?",
		answer:
			"Effect Days isn't just about talks, it's about real connections. The Community Day on December 11th is a full day dedicated to deeper discussions, networking, and community activities.",
	},
	{
		question: "6. Can I get a refund for my ticket?",
		answer: (
			<>
				Please refer to our{" "}
				<Link
					href={getAssetPath("/effect-days/refund-policy")}
					variant="inline"
				>
					Refund Policy
				</Link>{" "}
				for more details.
			</>
		),
	},
	{
		question: "7. How do I get to Livorno?",
		answer: (
			<>
				The closest airport is Pisa (PSA), about 30 minutes away by train or
				car. Florence (FLR) is roughly 90 minutes away. Livorno Centrale station
				has direct rail connections to both. See{" "}
				<Link
					href={getAssetPath("/effect-days/about-livorno#airports")}
					variant="inline"
				>
					the nearest airports
				</Link>{" "}
				for details.
			</>
		),
	},
	{
		question: "8. Is there a Code of Conduct?",
		answer: (
			<>
				Yes. Effect Days is dedicated to providing a harassment-free experience
				for everyone. Please read our{" "}
				<Link
					href={getAssetPath("/effect-days/code-of-conduct")}
					variant="inline"
				>
					Code of Conduct
				</Link>
				.
			</>
		),
	},
];

/* FAQs are split down the middle so each column opens independently. */
const FAQ_SPLIT = Math.ceil(FAQS.length / 2);

/* Stands in for the purchase rows once a pass is gone. It grows to fill the
   block, so it covers exactly the ground the purchase rows opposite it cover
   and the two cards read as a matched pair. Same disabled button as the
   page's other sold-out slots. */
function SoldOutRow() {
	return <SoldOutButton size="lg" className="w-full flex-1" />;
}

/* Purchase row — a full-width Button; renders as an anchor once the Stripe
   checkout URL is filled in on the pass, and as a <button> until then. */
function PurchaseRow({
	label,
	passName,
	price,
}: {
	label: string;
	/** Named in the accessible label — without it the four buttons on this
	 *  section announce as "Buy self-pay / Buy business" twice over, with
	 *  nothing to say which pass they belong to. */
	passName: string;
	price: { earlyBird: string; regular: string; url: string | null };
}) {
	/* Spoken form of the row: the pass it buys, the payment route without its
	   footnote marker, and — while early bird runs — the struck-through price
	   named as the old one rather than read out as a second live price. */
	const route = label.replace(/\*$/, "");
	const ariaLabel = EARLY_BIRD_ON_SALE
		? `Buy the ${passName}, ${route}, ${price.earlyBird} early bird, reduced from ${price.regular}`
		: `Buy the ${passName}, ${route}, ${price.regular}`;

	const content = (
		<>
			<span className="flex items-baseline gap-2">
				Buy {label}
				{/* The separator sits back from the words it divides. */}
				<span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
					·
				</span>
				{/* Off early bird there is no old price to strike, so the regular
				    figure is simply the price. */}
				{EARLY_BIRD_ON_SALE && (
					<span className="text-sm text-zinc-500 line-through dark:text-zinc-400">
						{price.regular}
					</span>
				)}
				<span className="text-base font-semibold">
					{EARLY_BIRD_ON_SALE ? price.earlyBird : price.regular}
				</span>
			</span>
			{/* Trailing arrow marks the row as something that goes somewhere —
			    the affordance a touch device can't get from hover. */}
			<Icon
				name="arrow-up-right"
				className="shrink-0 text-zinc-500 dark:text-zinc-400"
				aria-hidden="true"
			/>
		</>
	);

	/* Three call-site overrides on the button:
	   - px-4 below md, or "Buy business*" plus both prices wraps at 390px;
	   - text-base against xl's text-lg, which is here for the padding only —
	     at 20px the label outweighs the pass title above it;
	   - a brighter inset-ring than secondary's zinc-300/700, so the purchase
	     rows hold the eye. Button never uses a border for its outline, so the
	     ring colour is the supported way to strengthen it. */
	const shared = {
		variant: "secondary" as const,
		size: "xl" as const,
		className:
			"w-full justify-between px-4 text-base inset-ring-zinc-400 hover:inset-ring-zinc-500 md:px-6 dark:inset-ring-zinc-500 dark:hover:inset-ring-zinc-300",
		"aria-label": ariaLabel,
	};

	return price.url ? (
		<Button
			href={price.url}
			target="_blank"
			rel="noopener noreferrer"
			{...shared}
		>
			{content}
		</Button>
	) : (
		<Button {...shared}>{content}</Button>
	);
}

/* Full-width divider between sections. */
function SectionDivider() {
	return <div className="border-t border-zinc-200 dark:border-zinc-800" />;
}

/**
 * A sponsor's mark, flattened to the wall's single ink: `brightness-0` drops
 * whatever colour the file carries to black, and the dark tile inverts that
 * back to white. Alpha survives both, so a mark keeps its shape and any
 * knocked-out counters.
 *
 * One ink for every sponsor is what keeps the tier ladder legible — otherwise
 * the most saturated logo in the list reads as the biggest backer, whichever
 * row it is standing in.
 */
function SponsorLogo({ sponsor }: { sponsor: (typeof SPONSORS)[number] }) {
	return (
		<img
			src={getAssetPath(sponsor.logo)}
			alt={sponsor.name}
			className={`${sponsor.logoHeight} w-auto max-w-full object-contain brightness-0 dark:invert`}
		/>
	);
}

/**
 * One sponsor, one cell of the ledger. The cell is opaque so the table's
 * hairlines (the grid's background showing through a 1px gap) stay crisp, and
 * so the page's centre dashed line stops behind it. Marks sit in full
 * white; hover washes the cell and shows the arrow.
 */
function SponsorCell({
	sponsor,
	tier,
}: {
	sponsor: (typeof SPONSORS)[number];
	tier: (typeof SPONSOR_TIERS)[number];
}) {
	return (
		<a
			href={sponsor.websiteUrl}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`${sponsor.name} — visit website`}
			className={`group relative flex items-center justify-center bg-white px-3 transition-colors duration-200 hover:bg-zinc-50 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-zinc-900 md:px-8 dark:bg-zinc-950 dark:hover:bg-zinc-900 dark:focus-visible:outline-white ${tier.cellClass}`}
		>
			<span
				className={`flex ${tier.logoBox} max-w-full items-center justify-center`}
			>
				<SponsorLogo sponsor={sponsor} />
			</span>
			{/* External site — up-right, like every link that leaves the page. */}
			<Icon
				name="arrow-up-right"
				className="absolute top-3 right-3 text-base text-zinc-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100 dark:text-zinc-400"
			/>
		</a>
	);
}

/**
 * The invitation to sponsor. It sits in the section header, across from the
 * title, rather than in the wall as a tile: unsold inventory framed like a
 * sponsor gives an empty slot the same weight as a company that paid for one.
 */
function BecomeSponsorLink() {
	return (
		<a
			href="mailto:contact@effectful.co?subject=Effect Days Livorno - Sponsorship"
			className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
		>
			Become a sponsor
			{/* mailto — leaves the page, so up-right */}
			<Icon name="arrow-up-right" className="text-xs" />
		</a>
	);
}

/**
 * Stand-in for a speaker portrait: the dashed empty slot the sponsors section
 * uses for its open spot, holding the speaker's initials. Reads as a frame
 * waiting for a photo rather than a broken image.
 */
function SpeakerPlaceholder({ name }: { name: string }) {
	const initials = name
		.split(" ")
		.map((part) => part[0])
		.join("")
		.slice(0, 2);
	return (
		<div className="flex aspect-4/5 items-center justify-center bg-zinc-50 dark:bg-zinc-900/40">
			<span className="flex h-16 w-16 items-center justify-center border border-dashed border-zinc-300 font-mono text-lg font-medium tracking-wider text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
				{initials}
			</span>
		</div>
	);
}

/** The grade applied to every speaker portrait — the Figma settings
 *  Saturation -100, Temperature -100, Shadows -100 (the rest at 0):
 *  black and white with a faint cool cast, and the darker tones pulled
 *  down while the highlights stay put. Rendered once; portraits point at
 *  it by id. */
function SpeakerPhotoGrade() {
	return (
		<svg aria-hidden="true" className="absolute h-0 w-0">
			<filter id="speaker-photo-grade" colorInterpolationFilters="sRGB">
				{/* Saturation -100, with Temperature -100 tipping the grey cool */}
				<feColorMatrix
					type="matrix"
					values="0.2063 0.6936 0.0700 0 0
					        0.2126 0.7152 0.0722 0 0
					        0.2190 0.7367 0.0744 0 0
					        0 0 0 1 0"
				/>
				{/* Tone: darks and mids lifted a touch so the set reads lighter */}
				<feComponentTransfer>
					<feFuncR
						type="table"
						tableValues="0 0.12 0.24 0.35 0.46 0.56 0.66 0.75 0.84 0.92 1"
					/>
					<feFuncG
						type="table"
						tableValues="0 0.12 0.24 0.35 0.46 0.56 0.66 0.75 0.84 0.92 1"
					/>
					<feFuncB
						type="table"
						tableValues="0 0.12 0.24 0.35 0.46 0.56 0.66 0.75 0.84 0.92 1"
					/>
				</feComponentTransfer>
			</filter>
		</svg>
	);
}

/** A speaker's portrait, or the initials stand-in until one is dropped in. */
function SpeakerPhoto({ speaker }: { speaker: (typeof SPEAKERS)[number] }) {
	if (!speaker.photo) return <SpeakerPlaceholder name={speaker.name} />;
	/* 4:5 by default; where a row runs taller than that (Kit's bio on
	   tablet), the portrait fills the card instead of leaving a strip under
	   it. Most sources are square, and covering this taller frame crops their
	   sides rather than the top and bottom — centred is right for that. One is
	   already 4:5 and so sits uncropped; a source taller than 4:5 would crop
	   vertically instead and may want a per-card object-position. */
	return (
		<img
			src={getAssetPath(speaker.photo)}
			alt={speaker.name}
			/* The Figma portrait grade (see SpeakerPhotoGrade), so every
			   source, whatever its backdrop or lighting, reads as one set. */
			className="aspect-4/5 h-full w-full object-cover [filter:url(#speaker-photo-grade)]"
		/>
	);
}

/** One speaker: the portrait with name, company and X link set into its foot. */
function SpeakerCard({
	speaker,
	className = "",
}: {
	speaker: (typeof SPEAKERS)[number];
	className?: string;
}) {
	/* The MC's card is two cells wide: the portrait in the first, the role
	   and bio beside it, flush, so the two read as one card.
	   The portrait always fills the card's height. From md up that height
	   comes from the speaker cards beside it; on phones the portrait's slot
	   holds at least 4:5, and grows if the bio beside it runs longer. */
	const host = speaker.host === true;
	return (
		<div
			/* Opaque, so the page's centre dashed line stops behind the card
			   rather than running across a portrait. */
			className={`relative overflow-hidden bg-white dark:bg-zinc-950 ${host ? "flex" : ""} ${className}`}
		>
			<div
				className={
					host
						? "relative aspect-4/5 w-1/2 shrink-0 md:aspect-auto [&_img]:absolute [&_img]:inset-0 [&_img]:aspect-auto [&_img]:h-full"
						: "h-full"
				}
			>
				<SpeakerPhoto speaker={speaker} />
				{/* Details set into the foot of the portrait, on a scrim that
				    darkens only the bottom of the frame — dark in both themes, so
				    the light ink always holds. A step smaller and tighter below
				    desktop, where cards are narrow and a long name would climb
				    over the face. */}
				<div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/60 to-transparent p-3 pt-12 lg:p-4 lg:pt-16">
					<SpeakerDetails speaker={speaker} onImage />
				</div>
			</div>
			{/* The MC's panel, on the page colour with theme ink. The role sits
			    at the top; the bio settles at the foot, level with the names on
			    the photos beside it. */}
			{host && (
				<div className="flex flex-1 flex-col p-3 lg:p-4">
					{/* The role in the page's boxed mono label — the tickets'
					    "Sold out" and "Early bird" tags. */}
					<span
						className={`${text.micro} ${chip} self-start whitespace-nowrap`}
					>
						MC &amp; speaker
					</span>
					{speaker.bio && (
						<p className="mt-auto pt-3 text-sm leading-relaxed text-zinc-600 lg:text-[0.9375rem] dark:text-zinc-400">
							{speaker.bio}
						</p>
					)}
				</div>
			)}
		</div>
	);
}

/* Cards per row after the MC's, from md up: every row four across, the MC's
   two-cell card opening the first. Thirteen speakers leave the last row one
   short; its open slot sits at the end. */
const SPEAKER_ROWS = [2, 4, 4, 3];

/* Desktop column for each slot of a four-across row. The row is two pairs:
   16px inside each pair and 32px down the middle, so the page's centre
   dashed line has room to show through — a zero-width spacer track (column
   3) between the pairs, never assigned. Literal classes, so Tailwind sees
   them. */
const FOUR_ROW_COLUMN = [
	"lg:col-start-1",
	"lg:col-start-2",
	"lg:col-start-4",
	"lg:col-start-5",
];

/** Name, then company with the X link riding on the same line. */
function SpeakerDetails({
	speaker,
	onImage = false,
}: {
	speaker: (typeof SPEAKERS)[number];
	/** Set over a portrait's dark scrim: light ink in either theme. */
	onImage?: boolean;
}) {
	return (
		<>
			<h3
				className={
					onImage
						? "text-base leading-[1.1] font-semibold text-white lg:text-lg lg:leading-[1.1]"
						: text.cardTitle
				}
			>
				{speaker.name}
			</h3>
			{/* The X icon rides on the company line rather than the name: that
			    line is always one line deep, so the icon keeps a fixed position
			    even where a longer name wraps. */}
			<div className="flex items-center justify-between gap-2">
				<p
					className={
						onImage
							? "text-xs leading-normal text-zinc-300 lg:text-sm"
							: text.cardBody
					}
				>
					{speaker.company}
				</p>
				{speaker.x && (
					<Link
						href={`https://x.com/${speaker.x}`}
						variant="icon"
						aria-label={`${speaker.name} on X`}
						className={`shrink-0 ${onImage ? "text-zinc-300 hover:text-white" : "mt-1 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"}`}
					>
						<i className="ri-twitter-x-fill text-base" aria-hidden="true" />
					</Link>
				)}
			</div>
		</>
	);
}

export function EffectDaysLivornoPage() {
	const [openFaqs, setOpenFaqs] = useState<Set<number>>(new Set());
	const toggleFaq = (index: number) => {
		setOpenFaqs((prev) => {
			const next = new Set(prev);
			if (next.has(index)) {
				next.delete(index);
			} else {
				next.add(index);
			}
			return next;
		});
	};

	const renderFaq = (faq: (typeof FAQS)[number], index: number) => {
		const isOpen = openFaqs.has(index);
		return (
			<div
				key={faq.question}
				className="border-b border-zinc-200 dark:border-zinc-800"
			>
				<h3>
					<button
						type="button"
						onClick={() => toggleFaq(index)}
						aria-expanded={isOpen}
						className="group flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left"
					>
						<span className={text.smallHeading}>{faq.question}</span>
						<Icon
							name="chevron-down"
							className={`shrink-0 text-base text-zinc-500 transition-transform duration-200 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white ${
								isOpen ? "rotate-180" : ""
							}`}
						/>
					</button>
				</h3>

				<div
					className={`grid transition-all duration-300 ease-out ${
						isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
					}`}
				>
					<div className="overflow-hidden">
						<p className={`${text.body} pb-6`}>{faq.answer}</p>
					</div>
				</div>
			</div>
		);
	};

	return (
		<div className="relative min-h-screen bg-zinc-950 text-white">
			{/* Dithered background overlay */}
			<div
				className="pointer-events-none fixed inset-0 z-0 opacity-[0.03]"
				style={{
					backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3Crect x='0' y='0' width='1' height='1' fill='white'/%3E%3Crect x='2' y='2' width='1' height='1' fill='white'/%3E%3C/svg%3E")`,
					backgroundSize: "4px 4px",
				}}
			/>
			{/* Skip Navigation Link */}
			<a
				href="#main-content"
				className="absolute -left-[9999px] z-999 rounded-br-lg bg-zinc-800 px-6 py-4 font-semibold text-white no-underline focus:top-0 focus:left-0"
			>
				Skip to main content
			</a>

			<EffectDaysNavigation activePath="/effect-days" />
			<GridOverlay />

			{/* Vertical border lines container — behind content, so full-bleed images cover them */}
			<div className="pointer-events-none absolute top-0 right-0 bottom-0 left-0 z-0 hidden lg:block">
				<div className="relative mx-auto h-full w-full max-w-[73.75rem]">
					<div className="absolute top-0 bottom-0 left-0 w-px bg-zinc-800" />
					<div className="absolute top-0 right-0 bottom-0 w-px bg-zinc-800" />
				</div>
			</div>

			{/* Center vertical line - dashed, behind content */}
			<div className="pointer-events-none absolute top-0 right-0 bottom-0 left-0 z-0 hidden lg:block">
				<div className="relative mx-auto h-full w-full max-w-[73.75rem]">
					<div
						className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 text-zinc-200 dark:text-zinc-800"
						style={{
							width: "1px",
							backgroundImage:
								"repeating-linear-gradient(to bottom, currentColor 0px, currentColor 2px, transparent 2px, transparent 4px)",
						}}
					/>
				</div>
			</div>

			<main id="main-content" className="relative z-10 w-full pt-16">
				{/* Hero Section — copy left, photo bleeding off the right edge (lg+) */}
				<section className="relative w-full pt-16 pb-14 md:pt-24 md:pb-24 lg:pt-40 lg:pb-40">
					{/* Right half — photo from the Livorno edition (lg+), full-bleed */}
					<div className="absolute inset-y-0 right-0 z-10 hidden w-1/2 overflow-hidden lg:block">
						<img
							src={getAssetPath("/assets/effect-days/ed-25-2.png")}
							alt="The Effect community at Effect Days 2025 in Livorno"
							className="h-full w-full object-cover"
						/>
						{/* Blend into the dark page */}
						<div className="pointer-events-none absolute inset-0 bg-linear-to-r from-zinc-950 via-transparent to-transparent" />
						<div className="pointer-events-none absolute inset-0 bg-linear-to-t from-zinc-950/70 via-transparent to-transparent" />
						<p className="absolute bottom-3 left-4 font-mono text-xs font-medium tracking-wider text-zinc-300 uppercase">
							{"// "}Effect Days 2025 · Livorno
						</p>
					</div>

					<div className={`relative ${container}`}>
						<div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
							{/* Left — copy */}
							<div>
								<p className={text.eyebrow}>
									{"// "}Livorno, Italy · Dec 9–11, 2026
								</p>
								<h1 className={text.pageTitle}>Effect Days</h1>
								<p className={`${text.subtitle} max-w-md`}>
									For Effect and TypeScript engineers: three days of workshops,
									talks, and community.
								</p>

								<div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start">
									{/* Same text-sm / py-3.5 as Save to calendar beside it: one type size
									    across the pair, still 48px tall. */}
									{/* Tickets are gone, so the hero's lead CTA points at the
									    schedule instead; Sold out still shows in the navbar and
									    the tickets section. */}
									<Button
										href={getAssetPath("/effect-days/schedule")}
										variant="primary"
										size="lg"
										className="w-full py-3.5 text-sm sm:w-auto"
									>
										View schedule
										<Icon name="arrow-right" className="text-base" />
									</Button>
									<SaveToCalendar />
								</div>
							</div>

							{/* Below lg the absolute panel can't apply, so the same image runs
							    in flow here instead of vanishing */}
							<div className="relative overflow-hidden lg:hidden">
								<img
									src={getAssetPath("/assets/effect-days/ed-25-2.png")}
									alt="The Effect community at Effect Days 2025 in Livorno"
									className="aspect-16/9 w-full object-cover"
								/>
								<div className="pointer-events-none absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent" />
								<p className="absolute bottom-3 left-4 font-mono text-xs font-medium tracking-wider text-zinc-300 uppercase">
									{"// "}Effect Days 2025 · Livorno
								</p>
							</div>
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* The Program - pipeline */}
				<section id="program" className={`scroll-mt-16 ${sectionRhythm}`}>
					<div className={container}>
						<p className={text.eyebrow}>{"// "}The Program</p>
						<h2 className={text.sectionTitle}>The Effect Days experience</h2>
						<p className={text.subtitle}>
							A community-driven, non-profit event celebrating{" "}
							<br className="hidden md:inline" />
							the Effect ecosystem.
						</p>

						<div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
							{PROGRAM.map((step) => (
								<a
									key={step.step}
									href={getAssetPath(`/effect-days/schedule#${step.id}`)}
									className="group block border border-zinc-200 bg-white p-6 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
								>
									{/* Header row — number chip and day/date share one line */}
									<div className="flex items-center justify-between">
										<div className="flex h-10 w-10 items-center justify-center border border-zinc-300 font-mono text-sm font-medium text-zinc-900 dark:border-zinc-600 dark:text-white">
											{step.step}
										</div>
										<span className={text.micro}>
											{step.day} · {step.date}
										</span>
									</div>
									<h3 className={`${text.cardTitle} mt-6`}>{step.title}</h3>
									<p className={text.cardBody}>{step.description}</p>
									<span
										className={`${text.micro} mt-6 inline-flex items-center gap-1.5 transition-colors group-hover:text-white`}
									>
										View schedule
										<Icon name="arrow-right" className="text-xs" />
									</span>
								</a>
							))}
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* Speakers — sits after the program and ahead of the sponsors and
				    venue, so the page answers "who will I hear" before it asks for
				    a ticket. */}
				<section id="speakers" className={`scroll-mt-16 ${sectionRhythm}`}>
					<SpeakerPhotoGrade />
					<div className={container}>
						<div>
							<p className={text.eyebrow}>{"// "}Speakers</p>
							<h2 className={text.sectionTitle}>Who you'll hear from</h2>
							<p className={text.subtitle}>
								{/* Broken after the comma from sm up; on phones the first half
								    alone outruns the line, so it wraps where it falls. */}
								Builders, maintainers and educators shipping with Effect,{" "}
								<br className="hidden sm:inline" />
								from Cloudflare and Warp to OpenCode and Alchemy.
							</p>
						</div>

						{/* Rows of four from md up (see SPEAKER_ROWS). Kit, the MC,
						    opens it on a two-cell card.

						    Each row is its own grid from md up. On phones the rows dissolve
						    (display: contents) into one two-across grid, Kit's card the
						    full width. */}
						<div className="mt-12 grid grid-cols-2 gap-4 md:flex md:flex-col">
							{SPEAKER_ROWS.map((count, row) => {
								const speakers = SPEAKERS.filter((speaker) => !speaker.host);
								const start = SPEAKER_ROWS.slice(0, row).reduce(
									(sum, n) => sum + n,
									0,
								);
								const cards = speakers.slice(start, start + count);
								return (
									<div
										key={cards[0]?.name ?? "mc"}
										className="contents md:grid md:grid-cols-4 md:gap-4 lg:grid-cols-[repeat(2,1fr)_0px_repeat(2,1fr)]"
									>
										{row === 0 &&
											SPEAKERS.filter((speaker) => speaker.host).map(
												(speaker) => (
													<SpeakerCard
														key={speaker.name}
														speaker={speaker}
														className="col-span-2 lg:col-start-1"
													/>
												),
											)}
										{cards.map((speaker, index) => (
											<SpeakerCard
												key={speaker.name}
												speaker={speaker}
												className={FOUR_ROW_COLUMN[index + (row === 0 ? 2 : 0)]}
											/>
										))}
									</div>
								);
							})}
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* Sponsors — right under the speakers, so the companies behind the
				    event read as part of "who's involved", and sit high enough that
				    most visitors reach them. */}
				<section id="sponsors" className={`scroll-mt-16 ${sectionRhythm}`}>
					<div className={container}>
						<div className="flex flex-col gap-4 sm:flex-row sm:items-baseline-last sm:justify-between">
							<div>
								<p className={text.eyebrow}>{"// Sponsors"}</p>
								<h2 className={text.sectionTitle}>Made possible by</h2>
							</div>
							<BecomeSponsorLink />
						</div>

						{/* The ledger: one hairline frame, and hairlines between every
						    cell — the grid's background showing through a 1px gap. */}
						<div className="mt-10 md:mt-12">
							<div className="grid gap-px border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800">
								{SPONSOR_TIERS.map((tier) => {
									const marks = SPONSORS.filter(
										(sponsor) => sponsor.tier === tier.tier,
									);
									if (marks.length === 0) return null;
									return (
										<div
											key={tier.tier}
											className="grid gap-px lg:grid-cols-[9.5rem_1fr]"
										>
											{/* Rail: tier name, centred on the marks it names so every
											    row reads label-then-logos at the same distance. Below lg
											    it heads its block as a ruled, tinted strip — a table's
											    header row — so the cell dividers start from a line and
											    the strip can't pass for an empty sponsor cell. */}
											<div className="flex items-center bg-zinc-50 px-4 py-2.5 lg:bg-white lg:px-5 lg:py-0 dark:bg-zinc-900 lg:dark:bg-zinc-950">
												<p className={text.micro}>{tier.label}</p>
											</div>
											<div className={`grid gap-px ${tier.cols}`}>
												{marks.map((sponsor) => (
													<SponsorCell
														key={sponsor.name}
														sponsor={sponsor}
														tier={tier}
													/>
												))}
											</div>
										</div>
									);
								})}
							</div>
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* The Venue */}
				<section id="venue" className={`scroll-mt-16 ${sectionRhythm}`}>
					<div className={container}>
						{/* Header — copy in the left half, links in the right half */}
						<div className="grid grid-cols-1 gap-4 md:gap-8 lg:grid-cols-2 lg:items-baseline-last">
							<div>
								<p className={text.eyebrow}>{"// "}The Venue</p>
								<h2 className={text.sectionTitle}>Palazzo Pancaldi, Livorno</h2>
								<p className={text.subtitle}>
									A beautiful seaside location in the Tuscan riviera, where you
									can enjoy good food and the coastal views.
								</p>
							</div>
							<div className="flex flex-wrap items-center gap-x-8 gap-y-3 lg:justify-end">
								<Link
									href={getAssetPath("/effect-days/about-livorno")}
									variant="subtle"
									className="inline-flex items-center gap-1.5 font-medium"
								>
									About Livorno
									<Icon name="arrow-right" className="text-xs" />
								</Link>
								<Link
									href="https://www.google.com/maps/search/?api=1&query=Palazzo+Pancaldi+Livorno"
									variant="subtle"
									className="inline-flex items-center gap-1.5 font-medium"
								>
									View on map
									<Icon name="arrow-up-right" className="text-xs" />
								</Link>
							</div>
						</div>

						<div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
							{/* Featured photo, full column height */}
							<div className="overflow-hidden">
								<img
									src={getAssetPath(
										"/assets/effect-days/pancaldi-exterior.avif",
									)}
									alt="Palazzo Pancaldi on the Livorno seafront"
									className="aspect-4/3 w-full object-cover lg:aspect-auto lg:h-full"
								/>
							</div>

							{/* Venue and city tiles */}
							<div className="grid grid-cols-2 gap-4">
								<img
									src={getAssetPath("/assets/effect-days/pancaldi-hall.avif")}
									alt="The conference hall at Palazzo Pancaldi"
									className="aspect-4/3 w-full object-cover"
								/>
								<img
									src={getAssetPath("/assets/effect-days/livorno-7.avif")}
									alt="Livorno's harborfront seen from the water"
									className="aspect-4/3 w-full object-cover"
								/>
								<img
									src={getAssetPath("/assets/effect-days/livorno-1.avif")}
									alt="Boats on a canal in Livorno's Venezia Nuova district"
									className="aspect-4/3 w-full object-cover"
								/>
								<img
									src={getAssetPath("/assets/effect-days/livorno-6.avif")}
									alt="Canal-side buildings and boats in Livorno"
									className="aspect-4/3 w-full object-cover"
								/>
							</div>
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* Tickets Section */}
				<section id="tickets" className={`scroll-mt-16 ${sectionRhythm}`}>
					<div className={container}>
						<p className={text.eyebrow}>{"// "}Only 100 tickets</p>
						<h2 className={text.sectionTitle}>Choose your pass</h2>

						<div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
							{PASSES.map((pass) => (
								<div
									key={pass.name}
									/* p-8 rather than the styleguide card's p-6 — these hold the
									   most content of any card on the page. */
									className={`flex flex-col border bg-white p-8 dark:bg-zinc-950 ${
										pass.featured
											? "border-zinc-400 dark:border-zinc-600"
											: "border-zinc-200 dark:border-zinc-800"
									}`}
								>
									{/* Day count comes from the pass itself, so it stays true if a
								    day is ever added or dropped. The tier rides in the same chip
								    and drops out with the early bird, leaving just "3-day pass".
								    A sold-out pass gives the chip over to saying so — it is the
								    one fact worth reading first, and the day list below still
								    carries the count. */}
									<span className={`${text.micro} ${chip} self-start`}>
										{pass.soldOut ? (
											"Sold out"
										) : (
											<>
												{EARLY_BIRD_ON_SALE ? "Early bird " : ""}
												{pass.days.filter((day) => day.included).length}-day
												pass
											</>
										)}
									</span>
									<h3 className={`${text.cardTitle} mt-4`}>{pass.name}</h3>

									{/* Day checklist, mono style. The marker is the same ticked box
									    the editions timeline uses, minus the opaque fill that only
									    exists there to mask the connector line. */}
									<div className="mt-6 space-y-3 font-mono text-sm">
										{pass.days.map((day) => (
											<div key={day.date} className="flex items-center gap-3">
												{/* Same muted tone as the · separator, so the checklist chrome sits
										    at one weight and only the marks distinguish the rows */}
												<span className="flex h-4 w-4 shrink-0 items-center justify-center border border-zinc-400 dark:border-zinc-600">
													{day.included && (
														<Icon
															name="check"
															className="text-[0.65rem] text-zinc-900 dark:text-white"
															aria-hidden="true"
														/>
													)}
												</span>
												<span
													className={
														day.included
															? "text-zinc-700 dark:text-zinc-200"
															: "text-zinc-500 dark:text-zinc-500"
													}
												>
													{day.date}
													<span className="px-1.5 text-zinc-400 dark:text-zinc-600">
														·
													</span>
													{day.name}
												</span>
											</div>
										))}
									</div>

									<div className="mt-6 border-t border-dashed border-zinc-200 dark:border-zinc-700" />

									{/* Purchase rows take the rest of the card. Everything above
									    this block is the same height on both cards and the grid
									    stretches the pair level, so the space left here is
									    identical too — which lets the single sold-out row grow to
									    exactly the height the two purchase rows opposite it make,
									    without either measurement being written down. */}
									<div className="mt-6 flex flex-1 flex-col gap-3">
										{pass.soldOut ? (
											<SoldOutRow />
										) : (
											<>
												<PurchaseRow
													label="self-pay"
													passName={pass.name}
													price={pass.pricing.self}
												/>
												{/* Keeps the asterisk so the invoicing note below still
													    has something to point at. */}
												<PurchaseRow
													label="business*"
													passName={pass.name}
													price={pass.pricing.business}
												/>
											</>
										)}
									</div>
								</div>
							))}
						</div>

						{/* One stacked run rather than two columns — the asterisk note used
						    to sit under the left card only, which read as belonging to that
						    pass even though both cards carry the marker. */}
						<div className="mt-4">
							<p className="text-sm leading-normal text-zinc-600 dark:text-zinc-400">
								*Suitable for invoicing.
							</p>
							<p className="text-sm leading-normal text-zinc-600 dark:text-zinc-400">
								Selecting a pass takes you to Stripe to complete your purchase.
							</p>
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* Editions timeline */}
				<section id="past-editions" className={sectionRhythm}>
					<div className={container}>
						<p className={text.eyebrow}>{"// "}3rd Edition</p>
						<h2 className={text.sectionTitle}>The journey continues</h2>

						<div className="relative mt-12">
							{/* Timeline line (desktop) — fades out past the last node, so the
							    trailing run reads as the journey continuing rather than an
							    unterminated rule */}
							<div
								className="absolute top-3.5 right-0 left-8 hidden text-zinc-300 md:block dark:text-zinc-700"
								style={{
									height: "1px",
									backgroundImage:
										"repeating-linear-gradient(to right, currentColor 0px, currentColor 4px, transparent 4px, transparent 8px)",
									/* Full strength through the last node, then fading across the
									   run that follows it — the dashes thin out instead of stopping */
									maskImage:
										"linear-gradient(to right, #000 0%, #000 93%, transparent 100%)",
									WebkitMaskImage:
										"linear-gradient(to right, #000 0%, #000 93%, transparent 100%)",
								}}
							/>
							{/* Two across in mobile landscape (2024 beside 2025, 2026 starting
							    the next row), one column in portrait, all three in a row from
							    md where the dashed timeline connects them. */}
							<div className="grid grid-cols-1 gap-12 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
								{EDITIONS.map((edition) => (
									<div
										key={edition.year}
										/* The next edition starts row two on its own in the sm
										   two-column layout, so it takes the full row rather than
										   leaving the cell beside it empty. */
										className={`relative ${
											edition.status === "next"
												? "sm:col-span-2 md:col-span-1"
												: ""
										}`}
									>
										{/* Timeline node — labels carry an opaque background so the
										    dashed line reads as a connector between nodes, not a
										    rule struck through the text */}
										<div className="relative z-10 mb-6 flex items-center">
											<span
												className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
													edition.status === "next"
														? "border-zinc-900 bg-zinc-200 dark:border-zinc-300 dark:bg-zinc-700"
														: "border-zinc-400 bg-white dark:border-zinc-600 dark:bg-zinc-950"
												}`}
											>
												{/* Past editions are ticked off; the next one stays an empty marker */}
												{edition.status === "past" && (
													<Icon
														name="check"
														className="text-[0.65rem] text-zinc-900 dark:text-white"
														aria-hidden="true"
													/>
												)}
											</span>
											{/* Never wraps — a second line here would push the next
											    edition's card below the other two. */}
											<h3
												className={`${text.cardTitle} bg-white px-3 whitespace-nowrap dark:bg-zinc-950`}
											>
												Effect Days {edition.year}
											</h3>
											{/* Title plus badge does not fit a third of the md grid, so
											    the badge waits for lg rather than wrapping the row. */}
											{edition.status === "next" && (
												<span
													className={`${text.micro} hidden shrink-0 border border-zinc-300 bg-white px-2 py-0.5 whitespace-nowrap lg:inline-block dark:border-zinc-600 dark:bg-zinc-950`}
												>
													Next stop
												</span>
											)}
										</div>

										<div
											className={`flex flex-col overflow-hidden border bg-white dark:bg-zinc-950 ${
												edition.status === "next"
													? "border-zinc-400 dark:border-zinc-600"
													: "border-zinc-200 dark:border-zinc-800"
											}`}
										>
											{edition.image ? (
												<div className="relative isolate aspect-21/9 overflow-hidden">
													<img
														src={getAssetPath(edition.image)}
														alt={`Effect Days ${edition.year}`}
														className={`h-full w-full object-cover ${
															edition.tint ? "grayscale" : ""
														}`}
													/>
													{/* Duotone — grayscale underneath, hue and saturation
													    from this layer, matching the pre-tinted photos */}
													{edition.tint && (
														<div className="pointer-events-none absolute inset-0 bg-[#5b5fc7] mix-blend-color" />
													)}
													<div className="pointer-events-none absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/10 to-transparent" />
												</div>
											) : (
												<div className="flex aspect-21/9 items-center justify-center border-b border-zinc-200 dark:border-zinc-800">
													<span className="font-mono text-sm text-zinc-700 dark:text-zinc-200">
														Dec 9–11, 2026
														<span className="animate-[terminal-blink_1s_step-end_infinite]">
															{" ▊"}
														</span>
													</span>
												</div>
											)}
											<div className="flex flex-1 flex-col p-6">
												<div className="flex items-baseline justify-between gap-3">
													<span className={text.micro}>{edition.location}</span>
													<span className={text.micro}>{edition.dates}</span>
												</div>
												<p className={`${text.cardBody} mt-4`}>
													{edition.note}
												</p>
												{edition.playlistUrl ? (
													<Link
														href={edition.playlistUrl}
														variant="subtle"
														className="mt-4 inline-flex items-center gap-1.5 font-medium"
													>
														<i className="ri-youtube-fill text-base" />
														Full playlist
														<Icon name="arrow-up-right" className="text-xs" />
													</Link>
												) : (
													<Link
														href="#tickets"
														variant="subtle"
														className="mt-4 inline-flex items-center gap-1.5 font-medium"
													>
														Be part of it
														<Icon name="arrow-up" className="text-xs" />
													</Link>
												)}
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				</section>

				<SectionDivider />

				{/* FAQ Section */}
				<section id="faq" className={`scroll-mt-16 ${sectionRhythm}`}>
					<div className={container}>
						<p className={text.eyebrow}>{"// "}FAQ</p>
						<h2 className={text.sectionTitle}>Frequently Asked Questions</h2>

						{/* Two independent columns — opening one never reflows the other */}
						<div className="mt-12 grid grid-cols-1 items-start gap-x-4 md:grid-cols-2 md:gap-x-8">
							<div>
								{FAQS.slice(0, FAQ_SPLIT).map((faq, i) => renderFaq(faq, i))}
							</div>
							<div>
								{FAQS.slice(FAQ_SPLIT).map((faq, i) =>
									renderFaq(faq, FAQ_SPLIT + i),
								)}
							</div>
						</div>
					</div>
				</section>

				<SectionDivider />

				<EnjoyEffectDaysCTA />
			</main>

			<Footer activePath="/events" hideCommunityBorder />
		</div>
	);
}
