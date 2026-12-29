import { getAssetPath } from "@/utils/assetPath";
import { Icon } from "../ui/Icon";
import { Navigation } from "./Navigation";

/**
 * Design review of the PR 1702 playground, written for its designer.
 * Before images come from the preview build; after images from
 * /play-revision (PlaygroundRevisionPage.tsx, changes tagged R1–R12).
 * Text classes are copied verbatim from TypographyStyleguidePage.
 */

const text = {
	pageTitleSub:
		"leading-[1.1] text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl dark:text-white",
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

const IMG = getAssetPath("/assets/play-review");
const PREVIEW_URL =
	"https://effectwebsite-websiteworker-pr-1702-drurjucqf5han4fi.matechs.workers.dev/scratchpad";

type Shot = { src: string; alt: string };

type Finding = {
	n: number;
	title: string;
	problem: string;
	fix: string;
	before?: Shot[];
	after: Shot[];
	/** Phone findings lay their shots out as a row of screens. */
	phone?: boolean;
	link?: { href: string; label: string };
};

const shot = (name: string, alt: string): Shot => ({
	src: `${IMG}/${name}.png`,
	alt,
});

const FINDINGS: {
	id: string;
	eyebrow: string;
	title: string;
	intro: string;
	items: Finding[];
}[] = [
	{
		id: "fix-before-merge",
		eyebrow: "// Priority 1",
		title: "Fix before merge",
		intro:
			"These four change what someone can do on the page, or leave them guessing.",
		items: [
			{
				n: 1,
				title: "The phone layout doesn't work",
				problem:
					"At 390px the file tree takes half the width and leaves a few characters of code per line. The toolbar runs off the right edge: Reset is cut in half and Share is gone. Terminal lines break in the middle of words.",
				fix: "Below md, show one panel at a time. The editor gets the full width. Files move into a dropdown on the filename. Code, Terminal, Traces and Problems become one tab strip. Reset moves into a “…” menu, Share keeps an icon button, and terminal lines wrap at spaces.",
				phone: true,
				before: [shot("before-phone", "Preview build at 390px wide")],
				after: [
					shot("after-phone", "Revision at 390px: full-width editor"),
					shot("after-phone-files", "Revision: file picker open"),
					shot("after-phone-terminal", "Revision: Terminal view"),
				],
			},
			{
				n: 2,
				title: "The box icon is a status light dressed as a button",
				problem:
					"Its accessible name is “Language server: Ready”, but it sits in the toolbar at the same size and outline as Reset and Share, with a green dot nobody can decode. It invites a click that does nothing useful.",
				fix: "Move status into a slim bar under the output panel: a dot and “Ready”, turning amber with “Installing dependencies…” or “Running”. The same bar carries the problem count, the cursor position and the exact effect version, which also confirms what the version switch just did.",
				before: [shot("before-toolbar", "Preview toolbar with the box icon")],
				after: [
					shot("after-toolbar", "Revision toolbar without the box icon"),
					shot("after-status", "Revision status bar reading Ready"),
				],
			},
			{
				n: 3,
				title: "Two orange marks, and neither says what it means",
				problem:
					"main.ts has an orange dot on its tab and an orange “1” in the tree. The dot reads as “unsaved”, but the playground saves and re-runs on its own. The “1” has no label, so it could be an error, a warning or a change count.",
				fix: "Drop the unsaved dot. Keep one count in the tree, styled as a warning, and explain it in three places: a squiggle on the line, a message on hover, and a Problems tab in the output panel.",
				before: [shot("before-tree", "Preview: dot on the tab, 1 in the tree")],
				after: [
					shot("after-tree", "Revision: one warning count in the tree"),
					shot("after-problems", "Revision: the Problems tab"),
				],
			},
			{
				n: 4,
				title: "“Reset” and “Restart” sound alike and look different",
				problem:
					"Reset throws away your code. Restart runs the program again. The names are easy to confuse, and the two buttons use unrelated styles: one large and outlined, one small and borderless.",
				fix: "Rename them “Reset code” and “Re-run”. Reset code keeps the outlined toolbar style and its confirm dialog. Re-run is a ghost button in the output bar, next to the collapse toggle.",
				before: [
					shot("before-toolbar", "Preview: Reset in the toolbar"),
					shot("before-panelright", "Preview: Restart in the output bar"),
				],
				after: [
					shot("after-toolbar", "Revision: Reset code in the toolbar"),
					shot("after-panelright", "Revision: Re-run in the output bar"),
				],
			},
		],
	},
	{
		id: "should-fix",
		eyebrow: "// Priority 2",
		title: "Should fix",
		intro:
			"Consistency with the rest of the site. Each one is small; together they decide whether the playground feels native.",
		items: [
			{
				n: 5,
				title: "Use the site's code colours",
				problem:
					"The editor brings its own pink, teal and yellow scheme. Every other code surface on the site (docs, API reference, landing examples) uses the GitHub light and dark scheme, so code changes colour the moment you click Play.",
				fix: "Map the editor's highlighter to the site's tok-* tokens in globals.css. Light mode then comes for free, with the same colours as the docs.",
				before: [shot("before-code", "Preview: custom syntax colours")],
				after: [shot("after-code", "Revision: the site's GitHub scheme")],
			},
			{
				n: 6,
				title: "The terminal is louder than the code",
				problem:
					"Each log line mixes four colours and sets the message in bold cyan, so the output panel outweighs the editor. The last line uses a different timestamp format from every line above it.",
				fix: "Regular weight throughout, colour only on the log level, and dim timestamps in one format. Set the exit line apart with a hairline and a small success icon.",
				before: [shot("before-terminal", "Preview terminal")],
				after: [shot("after-terminal", "Revision terminal")],
			},
			{
				n: 7,
				title: "A lighter toolbar",
				problem:
					"The version switch, Reset and Share are taller than the file tab beside them, and v4 is shown without the (rc) qualifier the rest of the site uses.",
				fix: "Bring every toolbar control to 28px, the height VersionSwitch is built for, with a hairline between the switch and the actions. Keep the two-option switch (the team chose it for the playground) and label it “v4 (rc)”, shortened to “v4” on phones.",
				before: [shot("before-toolbar", "Preview toolbar")],
				after: [shot("after-toolbar", "Revision toolbar")],
			},
			{
				n: 8,
				title: "One underline, and inactive tabs you can read",
				problem:
					"Active tabs use a blue underline, the only blue on the page. Inactive tabs like Traces are dim enough to look disabled.",
				fix: "Use a 2px underline in the text colour, as the site nav and docs tabs do. Lift inactive tabs to zinc-400 on dark and zinc-500 on light.",
				before: [shot("before-paneltabs", "Preview output tabs")],
				after: [shot("after-paneltabs", "Revision output tabs")],
			},
			{
				n: 9,
				title: "Every file has the same icon",
				problem:
					"TypeScript, JSON and YAML files share one blue glyph, so the icon carries no information.",
				fix: "Tell types apart by shape: a code file for TypeScript, braces for JSON, a lock for the lockfile. Keep the icons monochrome, so the selected row and the warning count are the only accents in the tree.",
				before: [shot("before-tree", "Preview file tree")],
				after: [shot("after-tree", "Revision file tree")],
			},
			{
				n: 10,
				title: "One name, marked in the nav",
				problem:
					"The URL and the browser tab say “Scratchpad”, the nav says “Play”, and Play isn't highlighted while you're on the page.",
				fix: "Pick one name. “Play” is shorter and already in the nav, so serve the page at /play and mark it as the current page.",
				before: [shot("before-nav", "Preview nav, Play not marked")],
				after: [shot("after-nav", "Revision nav, Play marked current")],
			},
		],
	},
	{
		id: "polish",
		eyebrow: "// Priority 3",
		title: "Polish",
		intro: "Worth doing once the above is in.",
		items: [
			{
				n: 11,
				title: "Long lines stop at the edge with no sign they continue",
				problem: "Line 9 is cut off at the panel edge and looks complete.",
				fix: "Fade the last 48px of the editor and let it scroll sideways. Better still, keep the sample within the dprint line width; the revision flags line 9 as a warning for exactly that reason.",
				before: [shot("before-longline", "Preview: line 9 cut at the edge")],
				after: [
					shot("after-longline", "Revision: fade and squiggle on line 9"),
				],
			},
			{
				n: 12,
				title: "A loading state shaped like the layout",
				problem:
					"Before the editor arrives, the page shows “Loading Scratchpad…” as plain text, then the full layout appears at once.",
				fix: "Render the chrome straight away with placeholder bars where the tree, code and output will be, and report progress in the status bar. Nothing moves when the real content arrives.",
				after: [shot("after-loading", "Revision loading state")],
				link: {
					href: getAssetPath("/play-revision?state=loading"),
					label: "Open the loading state",
				},
			},
		],
	},
];

const KEEP = [
	{
		title: "It sits inside the site",
		body: "Same nav, zinc surfaces and hairlines. It doesn't read as an editor dropped onto the page.",
	},
	{
		title: "Three clear zones",
		body: "Files, editor and output, with dividers that line up across all three.",
	},
	{
		title: "It runs on its own",
		body: "“Watching for file changes” means there's no Run button to find.",
	},
	{
		title: "A two-option version switch",
		body: "Both versions visible, one click to switch: the pattern the team settled on for the playground.",
	},
	{
		title: "Solid editor basics",
		body: "Code folding, a current-line highlight and quiet new-file and new-folder actions.",
	},
];

function Shots({
	label,
	shots,
	phone,
}: {
	label: string;
	shots: Shot[];
	phone?: boolean;
}) {
	return (
		<figure className="flex min-w-0 flex-col gap-2">
			<figcaption className={text.micro}>{label}</figcaption>
			<div className={phone ? "grid grid-cols-3 gap-3" : "flex flex-col gap-3"}>
				{shots.map((s) => (
					<img
						key={s.src + s.alt}
						src={s.src}
						alt={s.alt}
						loading="lazy"
						className="block h-auto w-full rounded-md border border-zinc-200 bg-zinc-950 dark:border-zinc-800"
					/>
				))}
			</div>
		</figure>
	);
}

function FindingRow({ f }: { f: Finding }) {
	return (
		<article
			id={`r${f.n}`}
			className="grid scroll-mt-24 gap-6 border-t border-zinc-200 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 dark:border-zinc-800"
		>
			<div className="min-w-0">
				<p className="font-mono text-sm font-medium text-zinc-400 tabular-nums dark:text-zinc-500">
					R{f.n}
				</p>
				<h3 className={`mt-2 ${text.cardTitle}`}>{f.title}</h3>
				<dl className="mt-4 flex flex-col gap-4">
					<div>
						<dt className={text.micro}>Problem</dt>
						<dd className={text.cardBody}>{f.problem}</dd>
					</div>
					<div>
						<dt className={text.micro}>Recommendation</dt>
						<dd className={text.cardBody}>{f.fix}</dd>
					</div>
				</dl>
				{f.link && (
					<a
						href={f.link.href}
						className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 transition-colors hover:text-zinc-600 dark:text-white dark:hover:text-zinc-300"
					>
						{f.link.label}
						<Icon name="arrow-right" className="text-xs" />
					</a>
				)}
			</div>
			{f.phone ? (
				<div className="grid min-w-0 grid-cols-4 gap-3">
					<div className="col-span-1">
						<Shots label="Before" shots={f.before ?? []} />
					</div>
					<div className="col-span-3">
						<Shots label="After" shots={f.after} phone />
					</div>
				</div>
			) : (
				<div
					className={`grid min-w-0 gap-4 ${f.before ? "sm:grid-cols-2" : ""}`}
				>
					{f.before && <Shots label="Before" shots={f.before} />}
					<Shots label="After" shots={f.after} />
				</div>
			)}
		</article>
	);
}

export function PlaygroundReviewPage() {
	return (
		<div className="min-h-screen bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-white">
			<Navigation activePath="/play" />
			<main className="mx-auto max-w-6xl px-4 pt-32 pb-24 md:px-8 md:pt-40">
				{/* ---------- header */}
				<header className="max-w-3xl">
					<p className={text.eyebrow}>{"// Design review"}</p>
					<h1 className={text.pageTitleSub}>Playground, PR 1702</h1>
					<p className={text.subtitle}>
						The new playground is a real step up. It reads as part of the site,
						not a code editor bolted onto it. These notes cover what to keep,
						four things to fix before merge, and smaller consistency work. Every
						finding pairs the preview build with a working revision.
					</p>
					<div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
						<a
							href={getAssetPath("/play-revision")}
							className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
						>
							Open the revision
							<Icon name="arrow-right" className="text-xs" />
						</a>
						<a
							href={PREVIEW_URL}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
						>
							Preview build
							<Icon name="arrow-up-right" className="text-xs" />
						</a>
					</div>
					<p className={`mt-8 ${text.micro}`}>
						Reviewed 26 Nov 2026 · 1440 × 900 and 390 × 844 · dark theme
					</p>
				</header>

				{/* ---------- summary index */}
				<nav
					aria-label="Findings"
					className="mt-16 grid gap-px overflow-hidden rounded-md border border-zinc-200 bg-zinc-200 md:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-800"
				>
					{FINDINGS.map((g) => (
						<div key={g.id} className="bg-white p-6 dark:bg-zinc-950">
							<p className={text.micro}>{g.title}</p>
							<ol className="mt-4 flex flex-col gap-2">
								{g.items.map((f) => (
									<li key={f.n}>
										<a
											href={`#r${f.n}`}
											className="group flex gap-3 text-sm text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
										>
											<span className="w-7 shrink-0 font-mono text-xs leading-5 text-zinc-400 tabular-nums dark:text-zinc-500">
												R{f.n}
											</span>
											<span>{f.title}</span>
										</a>
									</li>
								))}
							</ol>
						</div>
					))}
				</nav>

				{/* ---------- keep */}
				<section className="mt-24">
					<p className={text.eyebrow}>{"// Keep"}</p>
					<h2 className={text.sectionTitle}>What's working</h2>
					<div className="mt-12 grid gap-px overflow-hidden rounded-md border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-800">
						{KEEP.map((k) => (
							<div key={k.title} className="bg-white p-6 dark:bg-zinc-950">
								<h3 className={text.smallHeading}>{k.title}</h3>
								<p className={text.cardBody}>{k.body}</p>
							</div>
						))}
					</div>
				</section>

				{/* ---------- findings */}
				{FINDINGS.map((g) => (
					<section key={g.id} id={g.id} className="mt-24">
						<p className={text.eyebrow}>{g.eyebrow}</p>
						<h2 className={text.sectionTitle}>{g.title}</h2>
						<p className={`${text.body} mt-4 max-w-2xl`}>{g.intro}</p>
						<div className="mt-12">
							{g.items.map((f) => (
								<FindingRow key={f.n} f={f} />
							))}
						</div>
					</section>
				))}

				{/* ---------- correction */}
				<section className="mt-16 max-w-3xl border-t border-zinc-200 pt-10 dark:border-zinc-800">
					<h2 className={text.cardTitle}>
						Why the version switch differs from the docs
					</h2>
					<p className={`${text.body} mt-2`}>
						The docs use a quiet “v4 ▾” menu because there v3 is an archive. In
						the playground both versions are live targets that rebuild the
						sandbox, so both stay one click away. The two-option switch is right
						here; only its height and label change (R7).
					</p>
				</section>
			</main>
		</div>
	);
}
