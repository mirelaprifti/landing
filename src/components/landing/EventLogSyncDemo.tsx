import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

/**
 * The "Syncing two devices" illustration from Module of the Week: EventLog
 * (effect.website/blog/module-of-the-week/event-log), rebuilt for the
 * homepage. Step walks Local → Relay → Synced; the toggle shows what the
 * server sees on the wire. Entries sort by their UUID v7 ids, so the phone's
 * regex-engine lands between the laptop's two entries.
 */

type Entry = {
	id: string;
	name: string;
	from: "laptop" | "phone";
	bytes: string;
};

const ENTRIES: Entry[] = [
	{ id: "0193a1", name: "readme-typo", from: "laptop", bytes: "8a4f..e2" },
	{ id: "0193a4", name: "regex-engine", from: "phone", bytes: "c12e..09" },
	{ id: "0193a8", name: "NerdSniped", from: "laptop", bytes: "3b9d..7a" },
];

const STAGES = ["Local", "Relay", "Synced"] as const;

const DEVICE = {
	laptop: "bg-sky-400/10 text-sky-600 dark:text-sky-400",
	phone: "bg-amber-400/10 text-amber-700 dark:text-amber-400",
};

const LABEL =
	"font-mono text-[0.625rem] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400";
const BUTTON =
	"border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 disabled:cursor-default";

function Row({
	children,
	className,
}: {
	children: React.ReactNode;
	className: string;
}) {
	return (
		<motion.li
			layout
			initial={{ opacity: 0, y: -4 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0 }}
			transition={{ duration: 0.25 }}
			className={`truncate px-1.5 py-1.5 font-mono text-[0.625rem] font-semibold ${className}`}
		>
			{children}
		</motion.li>
	);
}

function Panel({
	label,
	active,
	dashed,
	children,
}: {
	label: string;
	active?: boolean;
	dashed?: boolean;
	children: React.ReactNode;
}) {
	return (
		<div
			className={`flex min-h-36 min-w-0 flex-col border p-2 transition-colors ${
				active
					? "border-teal-500/60"
					: dashed
						? "border-dashed border-zinc-300 dark:border-zinc-700"
						: "border-zinc-200 dark:border-zinc-800"
			}`}
		>
			<span className={`truncate ${LABEL}`}>{label}</span>
			{children}
		</div>
	);
}

export function EventLogSyncDemo() {
	const [stage, setStage] = useState(0);
	const [encrypted, setEncrypted] = useState(true);

	const device = (who: Entry["from"]) =>
		ENTRIES.filter((e) => stage === 2 || e.from === who);

	return (
		<div className="flex flex-1 flex-col justify-center gap-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<ol className="flex gap-1">
					{STAGES.map((s, i) => (
						<li
							key={s}
							className={`border px-2 py-0.5 font-mono text-[0.6875rem] ${
								i === stage
									? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
									: "border-zinc-200 text-zinc-500 dark:border-zinc-800"
							}`}
						>
							{i + 1} {s}
						</li>
					))}
				</ol>
				<div className="flex border border-zinc-200 dark:border-zinc-800">
					{[true, false].map((on) => (
						<button
							key={String(on)}
							type="button"
							aria-pressed={encrypted === on}
							onClick={() => setEncrypted(on)}
							className={`px-2 py-0.5 font-mono text-[0.6875rem] transition-colors ${
								encrypted === on
									? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
									: "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
							}`}
						>
							{on ? "Encrypted" : "Unencrypted"}
						</button>
					))}
				</div>
			</div>

			<div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
				<Panel label="Laptop (decrypted)">
					<ul className="mt-2 space-y-1.5">
						<AnimatePresence initial={false}>
							{device("laptop").map((e) => (
								<Row key={e.id} className={DEVICE[e.from]}>
									{e.id} · {e.name}
								</Row>
							))}
						</AnimatePresence>
					</ul>
				</Panel>

				<Panel
					label={encrypted ? "Server (opaque bytes)" : "Server (plaintext)"}
					active={stage > 0}
					dashed={stage === 0}
				>
					{stage === 0 ? (
						<span className="m-auto font-mono text-[0.625rem] text-zinc-500 italic">
							offline
						</span>
					) : (
						<ul className="mt-2 space-y-1.5">
							<AnimatePresence initial={false}>
								{ENTRIES.map((e) => (
									<Row
										key={e.id}
										className={
											encrypted
												? "border border-dashed border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
												: DEVICE[e.from]
										}
									>
										{e.id} · {encrypted ? `🔒 ${e.bytes}` : e.name}
									</Row>
								))}
							</AnimatePresence>
						</ul>
					)}
				</Panel>

				<Panel label="Phone (decrypted)">
					<ul className="mt-2 space-y-1.5">
						<AnimatePresence initial={false}>
							{device("phone").map((e) => (
								<Row key={e.id} className={DEVICE[e.from]}>
									{e.id} · {e.name}
								</Row>
							))}
						</AnimatePresence>
					</ul>
				</Panel>
			</div>

			<div className="flex justify-center gap-2">
				<button
					type="button"
					disabled={stage === STAGES.length - 1}
					onClick={() => setStage((s) => Math.min(s + 1, STAGES.length - 1))}
					className={`${BUTTON} border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-700 disabled:border-zinc-300 disabled:bg-zinc-300 dark:border-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200 dark:disabled:border-zinc-600 dark:disabled:bg-zinc-600`}
				>
					Step
				</button>
				<button
					type="button"
					disabled={stage === 0}
					onClick={() => setStage(0)}
					className={`${BUTTON} border-zinc-300 text-zinc-900 hover:bg-zinc-100 disabled:text-zinc-400 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-900 dark:disabled:text-zinc-600`}
				>
					Reset
				</button>
			</div>
		</div>
	);
}
