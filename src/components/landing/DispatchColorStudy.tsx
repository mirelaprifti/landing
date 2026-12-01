import { type Layout, WhatsNewSection } from "./WhatsNewSection";

/** Design study: the What's new section, current split vs. focused. */
// Narrowed to the carousel; the split, roomy and focused layouts are
// still in WhatsNewSection if they're needed again
const LAYOUTS: { layout: Layout; label: string; note: string }[] = [
	{
		layout: "carousel",
		label: "D · Carousel",
		note: "One story at a time with room and a picture; picks say what they are.",
	},
];

export function DispatchColorStudy() {
	return (
		<div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white">
			{LAYOUTS.map(({ layout, label, note }) => (
				<div
					key={layout}
					id={layout}
					className="border-b border-zinc-200 dark:border-zinc-800"
				>
					<div className="mx-auto max-w-[73.75rem] px-4 pt-12">
						<p className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase">
							{label}
						</p>
						<p className="mt-1 text-sm text-zinc-500">{note}</p>
					</div>
					<WhatsNewSection tone="bold" layout={layout} />
				</div>
			))}
		</div>
	);
}
