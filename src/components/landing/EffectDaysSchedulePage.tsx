import { useEffect, useState } from "react";
import { Link } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";
import { GridOverlay } from "../GridOverlay";
import { EffectDaysNavigation } from "./EffectDaysNavigation";
import { EnjoyEffectDaysCTA } from "./EnjoyEffectDaysCTA";
import { Footer } from "./Footer";

/* Canonical text styles copied verbatim from TypographyStyleguidePage (/styleguide). */
const text = {
	pageTitleSub:
		"leading-[1.1] text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl dark:text-white",
	sectionTitle:
		"leading-tighter text-2xl font-bold text-zinc-900 md:text-3xl dark:text-white",
	subtitle: "mt-4 text-lg text-zinc-600 dark:text-zinc-400",
	cardTitle: "text-lg font-semibold text-zinc-900 dark:text-white",
	smallHeading: "text-base font-semibold text-zinc-900 dark:text-white",
	micro:
		"font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400",
};

const container = "mx-auto w-full max-w-[73.75rem] px-4";
/* Same boxed mono chip as the Effect Days page ("Next stop", pass tags). */
const chip =
	"border border-zinc-400 bg-white px-2 py-0.5 dark:border-zinc-600 dark:bg-zinc-950";

/* ── Schedule data ─────────────────────────────────────────────────────────
   One entry per slot, start time only: a slot runs until the next one starts,
   so durations never drift out of step with the times. `end` is only for the
   last slot of a day, which has nothing after it — a rough close that only
   bounds the "Now" marker and is never shown.

   kind:
   - session  — the content: a talk, a workshop block, a community activity
   - break    — coffee and lunch; set on a tinted row so the day's rhythm
                reads at a glance
   - logistics — doors, closing, venue changes; muted, untinted */

type Slot = {
	time: string;
	end?: string;
	kind: "session" | "break" | "logistics";
	title: string;
	/** Speaker or host — matched against SPEAKERS for portrait and company. */
	person?: string;
	/** Short secondary line under the title. */
	detail?: string;
	/** Breaks only: a small picture in the portrait slot. */
	emoji?: string;
	/** Lunch and coffee breaks: what's served, as a strip of drawings. */
	menu?: Dish[];
};

const SPEAKERS: { name: string; company?: string; photo?: string }[] = [
	{
		name: "Adam Rankin",
		company: "Warp",
		photo: "/assets/effect-days/adam-rankin.png",
	},
	{
		name: "Rhys Sullivan",
		company: "Executor",
		photo: "/assets/effect-days/rhys-sullivan.png",
	},
	{
		name: "Julia Ortiz",
		company: "silklang.org",
		photo: "/assets/effect-days/julia.png",
	},
	{
		name: "Michael Arnaldi",
		company: "Effectful Technologies",
		photo: "/assets/effect-days/mike-race.png",
	},
	{
		name: "John A. De Goes",
		company: "Ziverge",
		photo: "/assets/effect-days/john-degoes.png",
	},
	{
		name: "Maximilian Schwarzmüller",
		company: "Academind",
		photo: "/assets/effect-days/maximilian.png",
	},
	{
		name: "Leonie Gräßel",
		company: "Novelcrafter",
		photo: "/assets/effect-days/leonie.jpg",
	},
	{
		name: "Joel Hooks",
		company: "Rat Stack",
		photo: "/assets/effect-days/joel-hooks.jpg",
	},
	{
		name: "Sam Goodwin",
		company: "Alchemy",
		photo: "/assets/effect-days/sam-goodwin.png",
	},
	{
		name: "Devin Jameson",
		company: "Effectful Technologies",
		photo: "/assets/effect-days/devin-jameson.jpg",
	},
	{
		name: "Kyle Mistele",
		company: "Factory",
		photo: "/assets/effect-days/kyle-mistele.png",
	},
	{
		name: "Julius Marminge",
		company: "T3 Code",
		photo: "/assets/effect-days/julius-marminge.jpeg",
	},
	{
		name: "Maxwell Brown",
		company: "Effectful Technologies",
		photo: "/assets/images/maxwell_brown.png",
	},
	{
		name: "Eric Clemmons",
		company: "Cloudflare",
		photo: "/assets/effect-days/eric-clemmons.jpg",
	},
];

/* Company marks for the Company column, flattened to one white ink like the
   sponsor wall, so no brand's own colour outshouts the rest. Heights are set
   by eye so wordmarks, stacked lockups and short marks read at one optical
   size. A company without a mark here falls back to its name. */
const COMPANY_LOGOS: Record<
	string,
	{
		src: string;
		className: string;
		/** Main-tier sponsor of the event: tagged under the mark. */
		mainSponsor?: boolean;
	}
> = {
	"silklang.org": { src: "/assets/effect-days/silk.svg", className: "h-6" },
	Novelcrafter: {
		src: "/assets/effect-days/novelcrafter.svg",
		className: "h-5.5",
	},
	Warp: {
		src: "/assets/effect-days/warp.svg",
		className: "h-5",
		mainSponsor: true,
	},
	Executor: { src: "/assets/effect-days/executor-mono.png", className: "h-5" },
	Foldkit: { src: "/assets/ecosystem/foldkit-logo.svg", className: "h-5" },
	Anomaly: { src: "/assets/effect-days/anomaly.svg", className: "h-8" },
	"Rat Stack": { src: "/assets/effect-days/ratstack.svg", className: "h-3.5" },
	Factory: { src: "/assets/effect-days/factory.svg", className: "h-3.5" },
	Ziverge: {
		src: "/assets/effect-days/ziverge.svg",
		className: "h-3.5",
		mainSponsor: true,
	},
	Cloudflare: { src: "/assets/effect-days/cloudflare.svg", className: "h-8" },
	Alchemy: { src: "/assets/effect-days/alchemy.svg", className: "h-5" },
	Academind: { src: "/assets/effect-days/academind.svg", className: "h-10" },
	"T3 Code": { src: "/assets/test-logos/T3.svg", className: "h-4" },
	"Effectful Technologies": {
		src: "/assets/effect-days/Effectful-white.svg",
		/* The hexagon fills the file's full height but the wordmark only
		   the middle half, so it needs a taller box than the one-line marks
		   for its lettering to read at their size. */
		className: "h-6.5",
		mainSponsor: true,
	},
};

/** The boxed mono chip, as on the pass cards, for the event's main sponsors. */
function MainSponsorTag({ company }: { company: string }) {
	if (!COMPANY_LOGOS[company]?.mainSponsor) return null;
	/* A step under the pass-card chip: it sits beside a logo, so it has to
	   stay a footnote to the mark, not a second one. */
	return (
		<span className="border border-zinc-700 px-1.5 py-px font-mono text-[0.625rem] leading-4 font-medium tracking-wider whitespace-nowrap text-zinc-400 uppercase">
			Main sponsor
		</span>
	);
}

/** A company's mark, or its name where there is no mark. */
function CompanyMark({ company, small }: { company: string; small?: boolean }) {
	const logo = COMPANY_LOGOS[company];
	if (!logo) {
		return (
			<span
				className={small ? "text-sm text-zinc-300" : "text-base text-zinc-300"}
			>
				{company}
			</span>
		);
	}
	return (
		<img
			src={getAssetPath(logo.src)}
			alt={company}
			/* On phones the mark sits under the name at three quarters size —
			   zoom rather than scale, so its footprint shrinks with it and a
			   sponsor tag fits beside it. */
			className={`w-auto max-w-[9rem] object-contain object-left brightness-0 invert ${logo.className}`}
			style={small ? { zoom: 0.75 } : undefined}
		/>
	);
}

const findPerson = (name: string) => SPEAKERS.find((s) => s.name === name);

/* The venue's three buffet menus, one per day in order. Each dish worth
   picturing has a small drawing, in the same style as the lunch plate; the
   name is its hover label and accessible text. Water and coffee come with
   every buffet and aren't shown, and neither is the trofie with pumpkin,
   served every day: the pasta plate leads the strip for it.
   The pork bites are served with sage cannellini, so day three shows both. */
type Dish = { src: string; name: string };
const food = (file: string) => `/assets/effect-days/food/${file}.svg`;
const dish = {
	/* There's only one pasta emoji, and it's spaghetti, so the trofie is a
	   drawn plate of pasta like the rest. */
	pasta: {
		src: "/assets/effect-days/penne.svg",
		name: "Fresh trofie with pumpkin, sage & Parmigiano",
	},
	salad: { src: food("salad"), name: "Radicchio, apple & balsamic salad" },
	quiche: { src: food("quiche"), name: "Quiche Lorraine" },
	girella: {
		src: food("girella"),
		name: "Fresh pasta roll with roast ham, cheese fondue & thyme béchamel",
	},
	pork: { src: food("pork"), name: "Cinta senese pork bites" },
	beans: { src: food("beans"), name: "Cannellini beans with sage" },
	bread: { src: food("bread"), name: "Artisan bread" },
	dessert: { src: food("dessert"), name: "Dessert of the day" },
	wine: { src: food("wine"), name: "Tuscan red & white wines" },
} satisfies Record<string, Dish>;
const MENUS: Dish[][] = [
	[dish.pasta, dish.salad, dish.quiche, dish.bread, dish.dessert, dish.wine],
	[
		dish.pasta,
		dish.salad,
		dish.quiche,
		dish.girella,
		dish.bread,
		dish.dessert,
		dish.wine,
	],
	[dish.pasta, dish.pork, dish.beans, dish.bread, dish.dessert, dish.wine],
];

/* The venue's two coffee-break menus, assumed morning and afternoon. Coffee
   leads each strip; tea, water and the pineapple nectar aren't pictured.
   The two pizzettas (puff pastry, then bread) share one drawing. */
const coffeeDish = {
	coffee: {
		src: food("coffee"),
		name: "Lavazza espresso, cappuccino & tea",
	},
	croissant: { src: food("croissant"), name: "Mini butter croissants" },
	chocolateMuffin: {
		src: food("muffin-chocolate"),
		name: "Mini chocolate muffins",
	},
	vanillaMuffin: { src: food("muffin-vanilla"), name: "Mini vanilla muffins" },
	cookies: {
		src: food("cookies"),
		name: "Artisan biscuits — butter, cocoa, coconut",
	},
	pizzetta: {
		src: food("pizzetta"),
		name: "Pizzetta with tomato & mozzarella",
	},
	sfogliatine: { src: food("sfogliatine"), name: "Savoury puff pastries" },
	juice: { src: food("juice"), name: "Orange & pineapple nectar" },
	plumcake: { src: food("plumcake"), name: "Yogurt & cocoa plum cake" },
	brownie: { src: food("brownie"), name: "Dark chocolate brownie" },
	frolla: { src: food("frolla"), name: "Shortbread tea biscuits" },
} satisfies Record<string, Dish>;
const COFFEE_MENUS = {
	morning: [
		coffeeDish.coffee,
		coffeeDish.croissant,
		coffeeDish.chocolateMuffin,
		coffeeDish.cookies,
		coffeeDish.pizzetta,
		coffeeDish.sfogliatine,
		coffeeDish.juice,
	],
	afternoon: [
		coffeeDish.coffee,
		coffeeDish.plumcake,
		coffeeDish.brownie,
		coffeeDish.frolla,
		coffeeDish.vanillaMuffin,
		coffeeDish.pizzetta,
		coffeeDish.juice,
	],
} satisfies Record<string, Dish[]>;

/** Every day opens on the same row; only the time changes. */
const doorsOpen = (time: string): Slot => ({
	time,
	kind: "logistics",
	title: "Doors open",
	detail: "Check-in & breakfast",
	emoji: "🥐",
});

type Day = {
	id: string;
	/** Tab label. */
	label: string;
	weekday: string;
	date: string;
	/** ISO date in Livorno, used to light up "today" and "now". */
	iso: string;
	title: string;
	/** Program not decided yet: show a placeholder instead of the table.
	    The draft slots stay in the data for when it's confirmed. */
	comingSoon?: boolean;
	slots: Slot[];
};

const DAYS: Day[] = [
	{
		id: "workshop",
		label: "Workshop Day",
		weekday: "Wed",
		date: "Dec 9",
		iso: "2026-12-09",
		title: "Workshop Day",
		slots: [
			doorsOpen("08:30"),
			{
				time: "09:30",
				kind: "session",
				title: "Workshop",
				person: "John A. De Goes",
				detail: "Morning session 1",
			},
			{
				time: "11:00",
				kind: "break",
				title: "Coffee break",
				menu: COFFEE_MENUS.morning,
			},
			{
				time: "11:30",
				kind: "session",
				title: "Workshop",
				person: "John A. De Goes",
				detail: "Morning session 2",
			},
			{
				time: "12:45",
				kind: "break",
				title: "Lunch",
				menu: MENUS[0],
			},
			{
				time: "14:15",
				kind: "session",
				title: "Workshop",
				person: "Maxwell Brown",
				detail: "Afternoon session 1",
			},
			{
				time: "15:45",
				kind: "break",
				title: "Coffee break",
				menu: COFFEE_MENUS.afternoon,
			},
			{
				time: "16:15",
				kind: "session",
				title: "Workshop",
				person: "Maxwell Brown",
				detail: "Afternoon session 2",
			},
			{ time: "17:30", end: "18:00", kind: "logistics", title: "Closing" },
		],
	},
	{
		id: "conference",
		label: "Conference Day",
		weekday: "Thu",
		date: "Dec 10",
		iso: "2026-12-10",
		title: "Conference Day",
		slots: [
			doorsOpen("08:00"),
			{
				time: "09:00",
				kind: "session",
				title: "Your Next Million Users Will Ask Their Agent First",
				person: "Joel Hooks",
			},
			{
				time: "09:30",
				kind: "session",
				title: "Building Resilient Software for Unpredictable Users",
				person: "Leonie Gräßel",
			},
			{
				time: "10:00",
				kind: "session",
				title: "Scaling Warp on Effect",
				person: "Adam Rankin",
			},
			{
				time: "10:30",
				kind: "session",
				title: "Building an Apps Framework on Effect",
				person: "Rhys Sullivan",
			},
			{
				time: "11:00",
				kind: "break",
				title: "Coffee break",
				menu: COFFEE_MENUS.morning,
			},
			{
				time: "11:30",
				kind: "session",
				title: "Frontend for Agents & Humans",
				person: "Devin Jameson",
			},
			{
				time: "12:00",
				kind: "session",
				title: "Stop Teaching Your Team Effect",
				person: "Kyle Mistele",
			},
			{
				time: "12:30",
				kind: "session",
				title: "Introducing Shem: Principled Agents & Beyond",
				person: "John A. De Goes",
			},
			{
				time: "13:00",
				kind: "break",
				title: "Lunch",
				menu: MENUS[1],
			},
			{
				time: "14:30",
				kind: "session",
				title: "Effect at Cloudflare",
				person: "Eric Clemmons",
			},
			{
				time: "15:00",
				kind: "session",
				title: "The Effectful Constructor",
				person: "Sam Goodwin",
			},
			{
				time: "15:30",
				kind: "session",
				title: "How We Built With CA(F)E: Shipping Fast Without Losing Sleep",
				person: "Maximilian Schwarzmüller",
			},
			{
				time: "16:00",
				kind: "break",
				title: "Coffee break",
				menu: COFFEE_MENUS.afternoon,
			},
			{
				time: "16:30",
				kind: "session",
				title: "Code Is Cheap, Attention Isn’t",
				person: "Julius Marminge",
			},
			{
				time: "17:00",
				kind: "session",
				title: "What Remains When AI Changes Everything?",
				person: "Julia Ortiz",
			},
			{
				time: "17:30",
				kind: "session",
				title: "Closing remarks",
				person: "Michael Arnaldi",
			},
			{
				time: "18:30",
				kind: "logistics",
				title: "Empty the venue for the afterparty",
			},
			{
				time: "19:30",
				end: "23:00",
				kind: "break",
				title: "Afterparty",
				detail: "Drinks & socialising",
				emoji: "🎉",
			},
		],
	},
	{
		id: "community",
		label: "Community Day",
		weekday: "Fri",
		date: "Dec 11",
		iso: "2026-12-11",
		title: "Community Day",
		comingSoon: true,
		slots: [
			doorsOpen("09:00"),
			{ time: "09:45", kind: "session", title: "Project showcase" },
			{
				time: "11:00",
				kind: "break",
				title: "Coffee break",
				menu: COFFEE_MENUS.morning,
			},
			{
				time: "11:30",
				kind: "session",
				title: "Unconference table discussions",
			},
			{
				time: "13:00",
				kind: "break",
				title: "Lunch",
				menu: MENUS[2],
			},
			{ time: "14:30", kind: "session", title: "Table takeaways" },
			{
				time: "15:45",
				kind: "break",
				title: "Coffee break",
				menu: COFFEE_MENUS.afternoon,
			},
			{
				time: "16:15",
				kind: "session",
				title: "Open discussion & networking",
			},
			{ time: "16:45", end: "17:30", kind: "session", title: "Wrap-up" },
		],
	},
];

/* ── Time helpers ──────────────────────────────────────────────────────── */

const toMinutes = (time: string) => {
	const [h, m] = time.split(":").map(Number);
	return h * 60 + m;
};

/** Where each slot ends: the next one's start, or its own `end`. */
const slotEnd = (slots: Slot[], index: number) =>
	slots[index + 1]?.time ?? slots[index].end ?? slots[index].time;

/** Current date and time in Livorno, whatever the visitor's own zone. */
function livornoNow() {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Rome",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).formatToParts(new Date());
	const get = (type: string) => parts.find((p) => p.type === type)?.value;
	return {
		iso: `${get("year")}-${get("month")}-${get("day")}`,
		minutes: Number(get("hour")) * 60 + Number(get("minute")),
	};
}

/** Ticks once a minute, so "now" follows the day along. */
function useLivornoNow() {
	const [now, setNow] = useState<ReturnType<typeof livornoNow> | null>(null);
	useEffect(() => {
		setNow(livornoNow());
		const timer = window.setInterval(() => setNow(livornoNow()), 60_000);
		return () => window.clearInterval(timer);
	}, []);
	return now;
}

/* ── Pieces ────────────────────────────────────────────────────────────── */

/* Portraits and break pictures share one square, so they line up down the
   table: 48px from md up, 40px on phones — present, but a step behind the
   talk title. */
const media = "h-10 w-10 shrink-0 md:h-12 md:w-12";

/** Small square portrait, in its original colour. */
function Avatar({ name }: { name: string }) {
	const person = findPerson(name);
	if (!person?.photo) {
		const initials = name
			.split(" ")
			.map((part) => part[0])
			.join("")
			.slice(0, 2);
		return (
			<span
				className={`${media} flex items-center justify-center border border-dashed border-zinc-600 font-mono text-[0.625rem] font-medium tracking-wider text-zinc-300`}
			>
				{initials}
			</span>
		);
	}
	return (
		<img
			src={getAssetPath(person.photo)}
			alt=""
			className={`${media} object-cover`}
		/>
	);
}

/** A break's picture, in a quiet tile the size of a portrait. */
function BreakPicture({ emoji }: { emoji: string }) {
	return (
		<span
			aria-hidden="true"
			className={`${media} flex items-center justify-center bg-zinc-800 text-xl leading-none md:text-2xl`}
		>
			{emoji}
		</span>
	);
}

/* The table's columns. From md up, on days with speakers:
   start · session · speaker · company. The talk title leads — it
   is what people choose a slot by — in the widest column and the boldest
   type; the speaker follows in a quieter weight. Rows without a speaker
   (breaks, doors) run their title across the session, speaker and company
   columns. A day without any speakers
   (Community) is start · session.
   Phones: start · one stacked cell. */
const columns = {
	people:
		"grid-cols-[4.5rem_1fr] md:grid-cols-[6rem_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.9fr)]",
	plain: "grid-cols-[4.5rem_1fr] md:grid-cols-[6rem_minmax(0,1fr)]",
};
const rowBase =
	"relative grid items-center gap-4 px-4 sm:px-6 md:gap-x-8 lg:gap-x-12";

/** Column labels, md up — the Notion source's header row. */
function HeaderRow({ hasPeople }: { hasPeople: boolean }) {
	return (
		<li
			aria-hidden="true"
			className={`${rowBase} ${hasPeople ? columns.people : columns.plain} hidden border-b border-zinc-800 bg-zinc-900 py-3 md:grid`}
		>
			<span className={text.micro}>Start</span>
			<span className={text.micro}>Session</span>
			{hasPeople && <span className={text.micro}>Speaker</span>}
			{hasPeople && <span className={text.micro}>Company</span>}
		</li>
	);
}

/** A day whose program isn't decided: the table's empty frame, rows sketched
 *  in as placeholders and fading out, with a small note on top. */
const GHOST_ROWS = [
	{ time: "09:00", widths: ["w-28", "w-0"] },
	{ time: "09:45", widths: ["w-56", "w-36"] },
	{ time: "11:00", widths: ["w-24", "w-0"] },
	{ time: "11:30", widths: ["w-64", "w-28"] },
	{ time: "13:00", widths: ["w-20", "w-0"] },
];

function ComingSoon({ onShowDay }: { onShowDay: (id: string) => void }) {
	return (
		<div className="relative border-t border-zinc-800 lg:border-x">
			<ol aria-hidden="true">
				<HeaderRow hasPeople={false} />
				{GHOST_ROWS.map((row) => (
					<li
						key={row.time}
						className={`${rowBase} ${columns.plain} border-b border-zinc-800 py-6 md:py-8`}
					>
						<span className="font-mono text-sm text-zinc-700">{row.time}</span>
						<span className="flex flex-col gap-2.5">
							<span
								className={`h-2.5 max-w-full bg-zinc-800 ${row.widths[0]}`}
							/>
							{row.widths[1] !== "w-0" && (
								<span
									className={`h-2 max-w-full bg-zinc-800/60 ${row.widths[1]}`}
								/>
							)}
						</span>
					</li>
				))}
			</ol>
			{/* Fade the sketch out toward the bottom, then the note on top. */}
			<div className="absolute inset-0 bg-gradient-to-b from-zinc-950/30 via-zinc-950/70 to-zinc-950" />
			<div className="absolute inset-0 flex items-center justify-center px-4">
				<div className="flex max-w-sm flex-col items-center border border-zinc-800 bg-zinc-950 px-6 py-7 text-center sm:px-8">
					<span className="flex h-10 w-10 items-center justify-center border border-zinc-800 bg-zinc-900 text-zinc-300">
						<Icon name="calendar-clock" className="text-lg" />
					</span>
					<p className={`${text.cardTitle} mt-4`}>Schedule coming soon</p>
					<button
						type="button"
						onClick={() => onShowDay("conference")}
						className="mt-5 cursor-pointer font-mono text-xs font-medium tracking-wider text-zinc-300 uppercase transition-colors hover:text-white"
					>
						See Conference Day →
					</button>
				</div>
			</div>
		</div>
	);
}

/** A row's title and its note underneath. A talk title (`lead`) is set a
 *  size up from the rest, so it outranks the speaker beside it. */
function Title({
	slot,
	lead,
	pickKey,
}: {
	slot: Slot;
	lead?: boolean;
	/** Breaks: which of the menu's pictures to show (day and time). */
	pickKey?: string;
}) {
	if (slot.menu) {
		return <CompactMenu slot={slot} menu={slot.menu} pickKey={pickKey ?? ""} />;
	}
	const muted = slot.kind !== "session";
	return (
		<div className="flex min-w-0 items-center gap-3">
			{slot.emoji && <BreakPicture emoji={slot.emoji} />}
			<div className="min-w-0">
				<p
					className={
						muted
							? "text-base text-zinc-300"
							: lead
								? text.cardTitle
								: text.smallHeading
					}
				>
					{slot.title}
				</p>
				{slot.detail && (
					<p className="mt-0.5 text-sm text-zinc-400">{slot.detail}</p>
				)}
			</div>
		</div>
	);
}

/* Which three pictures each break shows. Every menu is dealt out
   like a shuffled deck: a menu's first break takes the first three
   dishes of its shuffle, its next row the next three, and so on, wrapping
   round — so breaks with the same menu (the morning coffee on all three
   days) show different dishes, and no dish shows twice in a
   day. Fixed shuffles, so server and client render the same. */
const COMPACT_PICKS = (() => {
	const shuffle = (menu: Dish[], seed: number) => {
		const order = menu.map((_, index) => index);
		for (let i = order.length - 1; i > 0; i--) {
			seed = (seed * 1103515245 + 12345) % 2147483648;
			const j = seed % (i + 1);
			[order[i], order[j]] = [order[j], order[i]];
		}
		return order;
	};
	const dealt = new Map<Dish[], number>();
	const picks = new Map<string, Dish[]>();
	const shownEver = new Set<string>();
	for (const day of DAYS) {
		/* A dish shown once today (coffee, juice) is skipped later today. */
		const shownToday = new Set<string>();
		for (const slot of day.slots) {
			const menu = slot.menu;
			if (!menu) continue;
			const deck = shuffle(menu, menu.length * 7 + 3);
			const cursor = dealt.get(menu) ?? 0;
			/* First pass also skips anything another day already showed (the
			   lunches share bread and dessert); a second pass fills any gap. */
			const hand: number[] = [];
			for (const avoidOtherDays of [true, false]) {
				for (let k = 0; hand.length < 3 && k < deck.length; k++) {
					const index = deck[(cursor + k) % deck.length];
					const { name } = menu[index];
					if (hand.includes(index) || shownToday.has(name)) continue;
					if (avoidOtherDays && shownEver.has(name)) continue;
					hand.push(index);
				}
			}
			dealt.set(menu, cursor + 3);
			hand.sort((x, y) => x - y);
			for (const index of hand) {
				shownToday.add(menu[index].name);
				shownEver.add(menu[index].name);
			}
			picks.set(
				`${day.id}-${slot.time}`,
				hand.map((index) => menu[index]),
			);
		}
	}
	/* Editorial swap: Conference and Community Day trade lunch pictures. */
	const conferenceLunch = picks.get("conference-13:00");
	const communityLunch = picks.get("community-13:00");
	if (conferenceLunch && communityLunch) {
		picks.set("conference-13:00", communityLunch);
		picks.set("community-13:00", conferenceLunch);
	}
	return picks;
})();

/** A break: its name, then three small pictures — enough to say what's served without taking over a
 *  row that sits between single sessions. */
function CompactMenu({
	slot,
	menu,
	pickKey,
}: {
	slot: Slot;
	menu: Dish[];
	pickKey: string;
}) {
	const picks = COMPACT_PICKS.get(pickKey) ?? menu.slice(0, 3);
	return (
		<div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
			<p className="text-base text-zinc-300">{slot.title}</p>
			<ul aria-label="On the menu" className="flex items-center gap-1.5">
				{picks.map((item) => (
					<li key={item.name} title={item.name}>
						<img
							src={getAssetPath(item.src)}
							alt={item.name}
							className="h-4 w-auto md:h-5"
						/>
					</li>
				))}
			</ul>
		</div>
	);
}

function SlotRow({
	slot,
	isNow,
	hasPeople,
	dayId,
}: {
	slot: Slot;
	isNow: boolean;
	/** The day has speakers: show the speaker and company columns. */
	hasPeople: boolean;
	/** Keys which pictures a break shows. */
	dayId: string;
}) {
	const company = slot.person ? findPerson(slot.person)?.company : undefined;
	const muted = slot.kind !== "session";

	return (
		<li
			className={`${rowBase} ${hasPeople ? columns.people : columns.plain} border-b border-zinc-800 py-4 ${
				slot.kind === "break" || isNow ? "bg-zinc-900" : ""
			} ${
				/* Every session — talks, workshop blocks, community activities —
				   gets room to breathe on desktop: 128px at least, so a two-line
				   title never crowds its rules. Breaks get a little extra padding
				   but stay well under that — they're pauses. */
				slot.kind === "session"
					? "md:min-h-32"
					: slot.kind === "break"
						? "md:py-6"
						: ""
			}`}
		>
			{/* "Now" — a white rule on the row's leading edge */}
			{isNow && <span className="absolute inset-y-0 left-0 w-0.5 bg-white" />}

			<div className="flex flex-wrap items-center gap-2 self-start pt-0.5 md:self-center md:pt-0">
				<time
					className={`font-mono text-sm tabular-nums ${
						muted ? "text-zinc-400" : "text-white"
					}`}
				>
					{slot.time}
				</time>
				{isNow && <span className={`${text.micro} ${chip}`}>Now</span>}
			</div>

			{/* Phones — one stacked cell: the title leads, the speaker with their
			    company (or the workshop block) under it. */}
			<div className="min-w-0 md:hidden">
				{slot.person ? (
					<div className="flex items-start gap-3">
						<Avatar name={slot.person} />
						<div className="min-w-0">
							<p className={text.smallHeading}>{slot.title}</p>
							<p className="mt-1 text-sm text-zinc-300">
								{slot.person}
								{slot.detail && (
									<span className="font-normal text-zinc-400">
										{" "}
										· {slot.detail}
									</span>
								)}
							</p>
							{company && (
								<div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
									<CompanyMark company={company} small />
									<MainSponsorTag company={company} />
								</div>
							)}
						</div>
					</div>
				) : (
					<Title slot={slot} pickKey={`${dayId}-${slot.time}`} />
				)}
			</div>

			{/* md up */}
			{slot.person ? (
				<>
					<div className="hidden min-w-0 md:block">
						<Title slot={slot} lead />
					</div>
					<div className="hidden min-w-0 items-center gap-3 md:flex">
						<Avatar name={slot.person} />
						<span className="text-base text-zinc-200">{slot.person}</span>
					</div>
					<div className="hidden min-w-0 items-center md:flex">
						{company && (
							<div className="flex items-center gap-3">
								<CompanyMark company={company} />
								<MainSponsorTag company={company} />
							</div>
						)}
					</div>
				</>
			) : (
				<div
					className={`hidden min-w-0 md:block ${hasPeople ? "md:col-span-3" : ""}`}
				>
					<Title slot={slot} pickKey={`${dayId}-${slot.time}`} />
				</div>
			)}
		</li>
	);
}

/* ── Page ──────────────────────────────────────────────────────────────── */

const dayFromHash = () =>
	typeof window === "undefined"
		? undefined
		: DAYS.find((d) => `#${d.id}` === window.location.hash)?.id;

export function EffectDaysSchedulePage() {
	const now = useLivornoNow();
	const [activeId, setActiveId] = useState(DAYS[0].id);

	/* Opening the page: a #day link wins; during the event, today's tab;
	   otherwise day one. */
	useEffect(() => {
		const today = DAYS.find((d) => d.iso === livornoNow().iso)?.id;
		const initial = dayFromHash() ?? today;
		if (initial) setActiveId(initial);
		const onHash = () => {
			const id = dayFromHash();
			if (id) setActiveId(id);
		};
		window.addEventListener("hashchange", onHash);
		return () => window.removeEventListener("hashchange", onHash);
	}, []);

	const select = (id: string) => {
		setActiveId(id);
		window.history.replaceState(null, "", `#${id}`);
	};

	const day = DAYS.find((d) => d.id === activeId) ?? DAYS[0];
	const isToday = now?.iso === day.iso;
	const hasPeople = day.slots.some((slot) => slot.person);
	const weekdayLong = {
		Wed: "Wednesday",
		Thu: "Thursday",
		Fri: "Friday",
	}[day.weekday];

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
			<a
				href="#main-content"
				className="absolute -left-[9999px] z-999 rounded-br-lg bg-zinc-800 px-6 py-4 font-semibold text-white no-underline focus:top-0 focus:left-0"
			>
				Skip to main content
			</a>

			<EffectDaysNavigation activePath="/effect-days/schedule" />
			<GridOverlay />

			{/* Container edge lines, as on the other Effect Days pages */}
			<div className="pointer-events-none absolute top-0 right-0 bottom-0 left-0 z-0 hidden lg:block">
				<div className="relative mx-auto h-full w-full max-w-[73.75rem]">
					<div className="absolute top-0 bottom-0 left-0 w-px bg-zinc-800" />
					<div className="absolute top-0 right-0 bottom-0 w-px bg-zinc-800" />
				</div>
			</div>

			<main id="main-content" className="relative z-10 w-full pt-16">
				{/* Hero — compact: this page is a tool, not a pitch */}
				<section className="pt-16 pb-12 md:pt-24 md:pb-16">
					<div className={container}>
						<Link
							href={getAssetPath("/effect-days")}
							variant="subtle"
							className="inline-flex items-center gap-1.5 font-medium"
						>
							<Icon name="arrow-left" className="text-xs" />
							Back to Effect Days
						</Link>
						<h1 className={`${text.pageTitleSub} mt-6`}>
							Effect Days 2026 schedule
						</h1>
						<p className={text.subtitle}>
							December 9–11 at Palazzo Pancaldi in Livorno. All times are local
							(CET).
						</p>
					</div>
				</section>

				{/* Day switcher — sticky under the navbar so the other days stay
				    one tap away while scrolling a long day */}
				<div className="sticky top-16 z-40 border-y border-zinc-800 bg-zinc-950/90 backdrop-blur-sm">
					<div className={container}>
						<div
							role="tablist"
							aria-label="Event day"
							className="flex gap-4 sm:gap-10"
						>
							{DAYS.map((d) => {
								const active = d.id === day.id;
								return (
									<button
										key={d.id}
										type="button"
										role="tab"
										id={`tab-${d.id}`}
										aria-selected={active}
										aria-controls="schedule-panel"
										onClick={() => select(d.id)}
										className={`relative flex flex-1 cursor-pointer flex-col items-start gap-0.5 py-3.5 text-left font-mono text-sm tracking-wider uppercase transition-colors sm:flex-none sm:flex-row sm:items-baseline sm:gap-2 ${
											active ? "text-white" : "text-zinc-400 hover:text-white"
										}`}
									>
										{/* Phones break before "Day", so all three tabs stack the same way
										    instead of one fitting on a line and the others wrapping. */}
										<span className="font-medium">
											{d.label.replace(/ Day$/, "")}
											<br className="sm:hidden" />
											<span className="hidden sm:inline"> </span>
											Day
										</span>
										<span className="text-sm text-zinc-400">
											{d.weekday} {d.date.replace("Dec ", "")}
										</span>
										{active && (
											<span className="absolute right-0 -bottom-px left-0 h-0.5 bg-white" />
										)}
									</button>
								);
							})}
						</div>
					</div>
				</div>

				<section
					id="schedule-panel"
					role="tabpanel"
					aria-labelledby={`tab-${day.id}`}
					className="pt-12 pb-16 md:pt-16 md:pb-24"
				>
					<div className={container}>
						<div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
							<h2 className={text.sectionTitle}>{day.title}</h2>
							<p className="font-mono text-sm font-medium tracking-wider text-zinc-400 uppercase">
								{weekdayLong}, {day.date.replace("Dec", "December")}, 2026
								{isToday && " · Today"}
							</p>
						</div>

						{day.comingSoon ? (
							<ComingSoon onShowDay={select} />
						) : (
							<ol className="border-t border-zinc-800 lg:border-x">
								<HeaderRow hasPeople={hasPeople} />
								{day.slots.map((slot, index) => {
									const start = toMinutes(slot.time);
									const end = toMinutes(slotEnd(day.slots, index));
									const isNow =
										isToday &&
										now !== null &&
										now.minutes >= start &&
										now.minutes < end;
									return (
										<SlotRow
											key={slot.time}
											slot={slot}
											isNow={isNow}
											hasPeople={hasPeople}
											dayId={day.id}
										/>
									);
								})}
							</ol>
						)}
					</div>
				</section>

				<div className="border-t border-zinc-800" />
				<EnjoyEffectDaysCTA />
			</main>

			<Footer activePath="/events" hideCommunityBorder />
		</div>
	);
}
