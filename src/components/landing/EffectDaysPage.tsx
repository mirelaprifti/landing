import { Button } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";
import { GridOverlay } from "../GridOverlay";
import { EffectDaysEditions } from "./EffectDaysEditions";
import { Footer } from "./Footer";
import { Navigation } from "./Navigation";

/* Based on /styleguide, with balanced headings and slightly larger metadata. */
const text = {
	pageTitle:
		"leading-[1.1] text-4xl font-bold tracking-tight text-zinc-900 md:text-5xl dark:text-white",
	eyebrow:
		"mb-3 font-mono text-sm font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400",
	sectionTitle:
		"text-balance leading-tighter text-2xl font-bold text-zinc-900 md:text-3xl dark:text-white",
	subtitle: "mt-4 text-lg text-zinc-600 dark:text-zinc-400",
	cardTitle: "text-lg font-semibold text-zinc-900 dark:text-white",

	body: "text-base leading-relaxed text-zinc-600 dark:text-zinc-400",

	micro:
		"font-mono text-[0.75rem] font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-300",
};

/* Styleguide chrome strings — copy verbatim. */
const container = "mx-auto w-full max-w-[73.75rem] px-4";

const sectionRhythm = "scroll-mt-16 py-16 md:py-24";

const PROGRAM = [
	{
		title: "Workshops",
		description:
			"Write code alongside Effect maintainers and work through problems you’ve run into in your own projects.",
	},
	{
		title: "Conference talks",
		description:
			"Hear how teams use Effect in production, what went wrong along the way, and what they’d do differently.",
	},
	{
		title: "Community Day",
		description:
			"Demo a project, join a discussion, or pull up a chair next to someone whose work you’ve followed on GitHub.",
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

export function EffectDaysPage() {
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

			<Navigation activePath="/effect-days" />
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
									{"// "}The annual Effect conference
								</p>
								<h1 className={text.pageTitle}>Effect Days</h1>
								<p className={`${text.subtitle} max-w-md`}>
									Three days to write TypeScript, share what you’re building
									with Effect, and meet the people behind the library.
								</p>
								<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
									<Button href="#past-editions" variant="primary">
										Explore past editions <Icon name="arrow-down" />
									</Button>
									<Button href="https://discord.gg/effect-ts">
										Join us on Discord{" "}
										<i className="ri-discord-fill" aria-hidden="true" />
									</Button>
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

				{/* Mask the center rule where it intersects the three-column program. */}
				<section
					id="program"
					className={`${sectionRhythm} relative lg:before:absolute lg:before:inset-y-0 lg:before:left-1/2 lg:before:-z-10 lg:before:w-0.5 lg:before:-translate-x-1/2 lg:before:bg-zinc-950`}
				>
					<div className={container}>
						<p className={text.eyebrow}>{"// "}The program</p>
						<h2 className={text.sectionTitle}>What happens at Effect Days?</h2>
						<div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-4">
							{PROGRAM.map(({ title, description }, index) => (
								<div key={title} className="md:pr-6">
									<p className={text.micro}>Day 0{index + 1}</p>
									<h3 className={`${text.cardTitle} mt-2`}>{title}</h3>
									<p className={`${text.body} mt-2`}>{description}</p>
								</div>
							))}
						</div>
						<a
							href={getAssetPath("/effect-days/code-of-conduct")}
							className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
						>
							Code of conduct
							<Icon name="arrow-right" aria-hidden="true" />
						</a>
					</div>
				</section>
				<SectionDivider />
				<section id="past-editions" className={sectionRhythm}>
					<div className={container}>
						<p className={text.eyebrow}>{"// "}Archive</p>
						<h2 className={text.sectionTitle}>Past editions</h2>
						<EffectDaysEditions />
					</div>
				</section>
				<SectionDivider />
				<section id="sponsors" className={sectionRhythm}>
					<div className={container}>
						<div className="flex flex-col gap-4 sm:flex-row sm:items-baseline-last sm:justify-between">
							<div>
								<p className={text.eyebrow}>{"// Sponsors"}</p>
								<h2 className={text.sectionTitle}>
									Thank you to our 2026 sponsors
								</h2>
							</div>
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
			</main>

			<Footer activePath="/events" hideCommunityBorder />
		</div>
	);
}
