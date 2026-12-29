import { LockKeyhole } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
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
	laptop: "bg-sky-100 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300",
	phone: "bg-amber-100 text-amber-900 dark:bg-amber-400/10 dark:text-amber-300",
};

const LABEL =
	"font-mono text-[0.625rem] font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400";
const BUTTON =
	"rounded-md border px-4 py-2 text-sm font-medium cursor-pointer transition-colors disabled:cursor-default";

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
			className={`rounded px-1.5 py-1.5 font-mono text-[0.625rem] font-semibold ${className}`}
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
			className={`ef-log-panel flex min-w-0 flex-col rounded-md border bg-zinc-50/50 p-2.5 transition-colors dark:bg-white/[0.02] ${
				active
					? "border-teal-500/60"
					: dashed
						? "border-dashed border-zinc-300 dark:border-zinc-700"
						: "border-zinc-200 dark:border-zinc-800"
			}`}
		>
			<span className={LABEL}>{label}</span>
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
		<MotionConfig reducedMotion="user">
			<figure
				className="ef-log flex flex-1 flex-col justify-center gap-3"
				aria-label="Syncing two devices"
			>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<ol aria-label="Steps" className="flex gap-1">
						{STAGES.map((s, i) => (
							<li key={s}>
								<button
									type="button"
									aria-label={`Go to step ${i + 1}: ${s}`}
									aria-current={i === stage ? "step" : undefined}
									onClick={() => setStage(i)}
									className={`cursor-pointer rounded-md border px-2 py-1 text-xs transition-colors ${
										i === stage
											? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
											: "border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
									}`}
								>
									<span className="mr-1 font-mono">{i + 1}</span>
									{s}
								</button>
							</li>
						))}
					</ol>
					<div
						className="flex rounded-md border border-zinc-200 p-0.5 dark:border-zinc-800"
						role="group"
						aria-label="Transport encryption"
					>
						{[true, false].map((on) => (
							<button
								key={String(on)}
								type="button"
								aria-pressed={encrypted === on}
								onClick={() => setEncrypted(on)}
								className={`cursor-pointer rounded px-2 py-1 text-xs transition-colors ${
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

				<div className="ef-log-panels grid gap-2">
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
											{e.id} ·{" "}
											{encrypted ? (
												<>
													<LockKeyhole
														className="inline"
														size={11}
														aria-hidden="true"
													/>{" "}
													{e.bytes}
												</>
											) : (
												e.name
											)}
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
			</figure>
		</MotionConfig>
	);
}
