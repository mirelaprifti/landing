import { Check, X } from "lucide-react";
import { getAssetPath } from "@/utils/assetPath";
import { Snippet } from "./Explorer";

export const principles = [
	[
		"One clear starting point",
		"Give the most important task the largest heading and strongest action. Place proof nearby. Move secondary choices lower.",
	],
	[
		"Structure before decoration",
		"Align adjacent sections and group related items with spacing. Use a single rule between rows. Reserve panels for objects people can inspect or act on.",
	],
	[
		"Show the mechanism",
		"Use a small working example, real output, or a labeled diagram to explain an abstraction. Label simulations and keep technical claims verifiable.",
	],
	[
		"Keep context intact",
		"Carry the headline and byline into the article. Preserve search and sorting in the URL. Return focus to the control that opened a dialog.",
	],
];
export const writing = [
	[
		"Hero",
		"Unlock limitless possibilities",
		"Retry a failed request without losing the original error.",
	],
	["Action", "Click here", "Read the migration guide"],
	[
		"Validation",
		"Invalid input",
		"Enter an email address such as name@example.com.",
	],
	[
		"Empty results",
		"No data",
		"No articles match this topic. Clear the filters to see all articles.",
	],
	[
		"Error",
		"Something went wrong",
		"Couldn’t load the examples. Your changes are still here. Try again.",
	],
	["Confirmation", "Operation successful", "Link copied"],
];
export const access = [
	[
		"Text and controls",
		"Use 4.5∶1 for normal text and 3∶1 for large text and essential interface boundaries. Keep decorative rules separate from interactive outlines. Pair a status color with words or a symbol.",
	],
	[
		"Focus and navigation",
		"Keep a visible skip link on focus. Use one h1 and named landmarks. Keep focus in a modal. Escape closes it and focus returns to its opener. Use a 2px focus ring with a 3px offset, inset when clipped.",
	],
	[
		"Keyboard and touch",
		"Prefer 44px targets for primary controls. For compact controls, allow at least 24×24 CSS pixels or sufficient separation. Avoid hover-only actions. Test the order after stacking columns.",
	],
	[
		"Reading and media",
		"Provide alt text for meaningful images, empty alt for decoration, captions for speech and a text equivalent for diagrams. Test at 200% zoom and at 320 CSS pixels. Allow scrolling within genuine two-dimensional examples.",
	],
	[
		"Forms and announcements",
		"Use a visible label and link help or errors with aria-describedby. Focus the first invalid field. Reserve a polite status region for results. Confirm with a screen reader on the target device.",
	],
];
export const workflow = [
	[
		"Propose",
		"Show the task and the existing component that comes closest. Explain which requirement it misses. Keep a single-use treatment local.",
	],
	[
		"Build",
		"Extend a shared component when multiple pages need the behavior. Add a token for a reusable role, define both themes, and include responsive and failure states.",
	],
	[
		"Review",
		"Ask a designer and an engineer to compare the changed page and an unaffected sibling. Include screenshots, keyboard results, and remaining manual checks. Name an owner for any exception.",
	],
	[
		"Release",
		"Record affected surfaces, replacement, owner and migration steps. Ship guidance, examples and tests with the implementation. Keep the old API available during migration and remove it after checking remaining uses.",
	],
];
export function Rows({ items }: { items: readonly (readonly string[])[] }) {
	return (
		<dl className="ds-rules">
			{items.map(([name, detail]) => (
				<div key={name}>
					<dt>{name}</dt>
					<dd>{detail}</dd>
				</div>
			))}
		</dl>
	);
}
export function Comparisons() {
	return (
		<div className="ds-comparisons">
			{["Action hierarchy", "Article metadata", "Column alignment"].map(
				(title, i) => (
					<div key={title}>
						<h3>{title}</h3>
						<div className="ds-pair">
							{[true, false].map((good) => (
								<figure key={String(good)}>
									<div className="ds-picture" aria-hidden="true">
										{i === 0 ? (
											<>
												<b>Explore Effect</b>
												<div className="ds-row">
													<span className="ds-faux">Start here</span>
													<span className={good ? "" : "ds-faux"}>
														Read docs
													</span>
												</div>
											</>
										) : i === 1 ? (
											<>
												{!good && <small>Nov 27, 2026</small>}
												<b>Introducing Effect UI</b>
												<small>Devin Jameson {good && " · Nov 27, 2026"}</small>
											</>
										) : (
											<div className="ds-lines">
												{["Support", "FAQ"].map((t, j) => (
													<div
														key={t}
														style={{
															gridTemplateColumns:
																good || j ? "2fr 3fr" : "1fr 1fr",
														}}
													>
														<span>{t}</span>
														<i />
													</div>
												))}
											</div>
										)}
									</div>
									<figcaption>
										{good ? (
											<Check size={16} aria-hidden="true" />
										) : (
											<X size={16} aria-hidden="true" />
										)}
										<span>
											<strong>{good ? "Do" : "Avoid"}</strong>{" "}
											{
												[
													good
														? "Give one action priority and let the next link read quietly."
														: "Two equally strong calls to action compete for attention.",
													good
														? "Keep date and author together below the headline."
														: "A date above the headline splits the metadata across two rows.",
													good
														? "Align the start and end of related content."
														: "Changing widths makes the reader find the column again.",
												][i]
											}
										</span>
									</figcaption>
								</figure>
							))}
						</div>
					</div>
				),
			)}
		</div>
	);
}

export function Writing() {
	return (
		<>
			<p>
				Use sentence case and direct verbs. Keep API names, package names,
				commands, and brand capitalization exact. State the outcome before the
				implementation detail. Explain how to recover from an error and what
				happens to the reader’s work.
			</p>
			<dl className="ds-writing">
				{writing.map(([label, old, current]) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>
							<del>{old}</del>
							<span>{current}</span>
						</dd>
					</div>
				))}
			</dl>
			<p>
				Use short English month names in blog bylines and a machine-readable ISO
				date. Write “1 result” and “2 results”. Show the timezone for live
				events. Allow for longer translations and avoid fixed-height text boxes.
			</p>
		</>
	);
}

export function AgentGuide() {
	return (
		<>
			<p>
				Download the{" "}
				<a href={getAssetPath("/styleguide/AGENTS.md")} download="AGENTS.md">
					agent instructions
				</a>{" "}
				and merge the relevant section into the original project’s guidance.
				Preserve any existing project instructions and commands.
			</p>
			<Snippet language="Prompt">{`Read DESIGN.md and the project instructions. Name the nearest
existing page, the components you will reuse, and any gaps.
Build the change using the host framework and shared tokens.
Preserve routing, metadata, keyboard behavior and deep links.
Compare both themes and narrow layouts with a sibling page.
Report test results, visual exceptions and unverified checks.`}</Snippet>
		</>
	);
}
