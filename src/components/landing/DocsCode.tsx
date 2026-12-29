import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { scrollableCode } from "../../utils/scrollableCode";

const TS_KEYWORDS = new Set([
	"import",
	"from",
	"export",
	"const",
	"let",
	"var",
	"function",
	"return",
	"if",
	"else",
	"throw",
	"new",
	"type",
	"interface",
	"extends",
	"async",
	"await",
	"yield",
]);

const TOKEN_PATTERN =
	/(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)\b/gm;

/** Minimal TS highlighter emitting the GitHub color scheme via the tok-*
 *  classes (globals.css), so docs snippets match the Shiki github-light/dark
 *  rendering used on the API pages. */
export function highlightTs(code: string): React.ReactNode[] {
	const out: React.ReactNode[] = [];
	let last = 0;
	let key = 0;
	for (const m of code.matchAll(TOKEN_PATTERN)) {
		const index = m.index ?? 0;
		if (index > last) out.push(code.slice(last, index));
		const [full, comment, str, num, word] = m;
		if (comment) {
			out.push(
				<span key={key++} className="tok-comment">
					{comment}
				</span>,
			);
		} else if (str) {
			out.push(
				<span key={key++} className="tok-string">
					{str}
				</span>,
			);
		} else if (num) {
			out.push(
				<span key={key++} className="tok-constant">
					{num}
				</span>,
			);
		} else if (word && TS_KEYWORDS.has(word)) {
			out.push(
				<span key={key++} className="tok-keyword">
					{word}
				</span>,
			);
		} else {
			out.push(full);
		}
		last = index + full.length;
	}
	if (last < code.length) out.push(code.slice(last));
	return out;
}

export function CodeBlock({
	children,
	plain = false,
	filename = "TypeScript",
}: {
	children: string;
	plain?: boolean;
	filename?: string;
}) {
	const [feedback, setFeedback] = useState("");
	useEffect(() => {
		if (!feedback) return;
		const timer = window.setTimeout(() => setFeedback(""), 2200);
		return () => window.clearTimeout(timer);
	}, [feedback]);

	async function copy() {
		try {
			await navigator.clipboard.writeText(children);
			setFeedback("Copied");
		} catch {
			setFeedback("Copy failed");
		}
	}
	return (
		<div className="ed-code">
			{!plain && (
				<div className="ed-code-bar">
					<span>{filename}</span>
					<button type="button" onClick={copy} aria-label="Copy code">
						{feedback === "Copied" ? <Check size={14} /> : <Copy size={14} />}
						<span aria-live="polite">{feedback || "Copy"}</span>
					</button>
				</div>
			)}
			<pre
				ref={scrollableCode}
				title={`${filename} code`}
				className="focus-visible:outline-offset-[-3px]"
			>
				<code className={plain ? undefined : "tok-fg"}>
					{plain ? children : highlightTs(children)}
				</code>
			</pre>
		</div>
	);
}
