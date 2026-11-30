import { type Layout, WhatsNewSection } from "./WhatsNewSection";

/** Design study: the What's new section, current split vs. focused. */
const LAYOUTS: { layout: Layout; label: string; note: string }[] = [
	{
		layout: "split",
		label: "A · Split (current)",
		note: "In Effect | Around Effect, everything at once.",
	},
	{
		layout: "carousel",
		label: "D · Carousel",
		note: "One story at a time with room and a picture; picks say what they are.",
	},
	{
		layout: "roomy",
		label: "C · Roomy",
		note: "A real section title, the launch on its own row, room for everything.",
	},
	{
		layout: "focus",
		label: "B · Focused",
		note: "One lead with proof, then one quiet row of three.",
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
