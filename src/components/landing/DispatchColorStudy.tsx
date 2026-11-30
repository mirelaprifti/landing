import { type Tone, WhatsNewSection } from "./WhatsNewSection";

/** Design study: the What's new section at four levels of color. */
const TONES: { tone: Tone; label: string; note: string }[] = [
	{ tone: "mono", label: "A · Mono", note: "Today: black and white." },
	{
		tone: "keyed",
		label: "B · Keyed",
		note: "Each kind in its blog-tag hue: labels, markers, syntax.",
	},
	{
		tone: "glow",
		label: "C · Glow",
		note: "Keyed, plus a soft wash of each block's hue.",
	},
	{
		tone: "bold",
		label: "D · Bold",
		note: "Saturated lead, colored chips and date tiles, dark editor.",
	},
];

export function DispatchColorStudy() {
	return (
		<div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white">
			{TONES.map(({ tone, label, note }) => (
				<div
					key={tone}
					id={tone}
					className="border-b border-zinc-200 dark:border-zinc-800"
				>
					<div className="mx-auto max-w-[73.75rem] px-4 pt-12">
						<p className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase">
							{label}
						</p>
						<p className="mt-1 text-sm text-zinc-500">{note}</p>
					</div>
					<WhatsNewSection tone={tone} />
				</div>
			))}
		</div>
	);
}
