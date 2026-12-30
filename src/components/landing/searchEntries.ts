export type SearchEntry = {
	label: string;
	href: string;
	section: string;
	keywords?: string;
};

export function searchEntries(
	entries: readonly SearchEntry[],
	query: string,
	docs: boolean,
) {
	const term = query
		.trim()
		.toLowerCase()
		.replaceAll("'", "’")
		.replace(/^di$/, "dependency injection");
	const terms = term.split(/\s+/);
	const rank = (entry: SearchEntry) => {
		const label = entry.label.toLowerCase();
		if (label === term) return 0;
		if (label.startsWith(term)) return 1;
		if (entry.keywords?.toLowerCase().includes(term)) return 2;
		return 3;
	};
	return entries
		.filter((item) => {
			if (docs && item.section === "Blog") return false;
			const text =
				`${item.label} ${item.section} ${item.keywords ?? ""}`.toLowerCase();
			return terms.every((word) => text.includes(word));
		})
		.sort((a, b) => rank(a) - rank(b))
		.slice(0, 8);
}
