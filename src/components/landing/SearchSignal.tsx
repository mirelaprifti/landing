import { Check, CircleX, Database, FileCode2, FileText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { findCode, findDocs, query } from "./searchExample";
import type { SearchFrame } from "./searchRun";

const initialDocs = findDocs(query);
const initialCode = findCode(query);
const settle = [0.37, 0, 0.22, 1] as const;

function Results({
	items,
	code = false,
}: {
	items: readonly string[];
	code?: boolean;
}) {
	const Icon = code ? FileCode2 : FileText;
	return (
		<ul className="ef-results">
			{items.map((item) => {
				const index = item.toLowerCase().indexOf(query);
				return (
					<li key={item}>
						<Icon size={16} aria-hidden="true" />
						<span>
							{item.slice(0, index)}
							<mark>{item.slice(index, index + query.length)}</mark>
							{item.slice(index + query.length)}
						</span>
					</li>
				);
			})}
		</ul>
	);
}

// Each row comes from a code call. The wait uses the delay selected by Effect's schedule.
function Attempts({ frame }: { frame: SearchFrame }) {
	const reduced = useReducedMotion();
	return (
		<ol className="ef-attempts" aria-label="Code search attempts">
			{Array.from({ length: frame.attempts }, (_, index) => {
				const label = index ? `Retry ${index}` : "First attempt";
				const delay = frame.delays[index];
				const current = index === frame.attempts - 1;
				const running =
					current && (frame.stage === "search" || frame.stage === "retry");
				const waiting = current && frame.stage === "backoff";
				return (
					<motion.li
						key={label}
						initial={reduced ? false : { opacity: 0, y: 3 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.25, ease: settle }}
					>
						{running ? (
							<span className="ef-progress" aria-hidden="true" />
						) : (
							<CircleX size={15} aria-hidden="true" />
						)}
						<span>
							{label}
							{running ? "…" : " failed"}
						</span>
						{delay && (
							<span className="ef-wait">
								<span aria-hidden="true" className="ef-wait-track">
									<motion.i
										initial={reduced ? false : { scaleX: 0 }}
										animate={{ scaleX: 1 }}
										transition={{
											duration: reduced || !waiting ? 0 : delay / 1000,
											ease: "linear",
										}}
									/>
								</span>
								{delay / 1000}s wait
							</span>
						)}
					</motion.li>
				);
			})}
		</ol>
	);
}

export function SearchSignal({ frame }: { frame?: SearchFrame }) {
	const reduced = useReducedMotion();
	const pending = frame && frame.stage !== "complete";
	const cached = frame?.spans.some((span) => span.name === "cache");
	const attempts = frame && pending && frame.offline && frame.attempts > 0;
	return (
		<div className="ef-search-panes">
			<section aria-label="Documentation results">
				<header>
					<h3>Documentation</h3>
					<span>
						{pending && !frame.documents ? (
							"Searching…"
						) : (
							<>
								<Check size={15} aria-hidden="true" />
								Live
							</>
						)}
					</span>
				</header>
				<Results items={frame?.documents ?? initialDocs} />
			</section>
			<section aria-label="Code results">
				<header>
					<h3>Code</h3>
					<span>
						{cached ? (
							<>
								<Database size={14} aria-hidden="true" />
								From cache
							</>
						) : pending && frame.delays.length ? (
							"Offline"
						) : pending ? (
							"Searching…"
						) : (
							<>
								<Check size={15} aria-hidden="true" />
								Live
							</>
						)}
					</span>
				</header>
				{attempts ? (
					<Attempts frame={frame} />
				) : (
					<motion.div
						key={cached ? "cached" : "live"}
						initial={reduced || !cached ? false : { opacity: 0, y: 3 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.36, ease: settle }}
					>
						<Results items={frame?.matches ?? initialCode} code />
					</motion.div>
				)}
			</section>
		</div>
	);
}

export function searchStatus(frame?: SearchFrame) {
	if (!frame)
		return `${initialDocs.length + initialCode.length} results from two live services.`;
	const { stage, documents, matches, delays, spans } = frame;
	if (stage === "complete") {
		const count = (documents?.length ?? 0) + (matches?.length ?? 0);
		return spans.some((span) => span.name === "cache")
			? `${count} results returned, including ${matches?.length} files from cache.`
			: `Code search is back. All ${count} results are live.`;
	}
	if (stage === "cache")
		return "Code search is still down. Checking the cache…";
	if (stage === "backoff")
		return `Docs are ready. Retrying code search in ${delays[delays.length - 1] / 1000}s.`;
	if (stage === "retry")
		return "Retrying code search. Docs were fetched just once.";
	return frame.offline
		? "Running both searches with code search offline…"
		: "Searching both services again…";
}
