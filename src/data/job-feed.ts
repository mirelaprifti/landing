import { z } from "astro/zod";
import { JOBS, type Job } from "./effect-jobs";

// The same content collection that effect.website/effect-jobs renders.
const SOURCE =
	"https://raw.githubusercontent.com/Effect-TS/website/main/apps/web/src";
const listing = z.object({
	id: z.string().trim().min(1),
	addedOn: z.string().date(),
	company: z.string().trim().min(1),
	role: z.string().trim().min(1),
	url: z
		.string()
		.url()
		.regex(/^https?:\/\//i),
	location: z.string().optional(),
	type: z.string().optional(),
	note: z.string().optional(),
	payRange: z.string().optional(),
	logo: z.string().optional(),
	logoMono: z.boolean().optional(),
});

export function parseJobs(data: unknown): Job[] {
	const rows = z.array(listing).parse(data);
	if (new Set(rows.map((row) => row.id)).size !== rows.length) {
		throw new Error("Duplicate job ID");
	}

	// Replace the list wholesale so removed openings disappear, even on an empty board.
	return rows
		.sort(
			(a, b) =>
				b.addedOn.localeCompare(a.addedOn) ||
				a.company.localeCompare(b.company, "en") ||
				a.role.localeCompare(b.role, "en"),
		)
		.map(({ logo, addedOn: _, ...job }) => {
			const local = JOBS.find(
				(item) => item.id === job.id && item.company === job.company,
			);
			const remoteLogo =
				logo && /^[\w .-]+\.(svg|png|jpe?g|webp|avif|gif)$/i.test(logo)
					? `${SOURCE}/assets/company-logos/${encodeURIComponent(logo)}`
					: undefined;
			return {
				...job,
				logo: logo ? (local?.logo ?? remoteLogo) : undefined,
				logoBg: local?.logoBg,
				description:
					local?.url === job.url && local.role === job.role
						? local.description
						: undefined,
			};
		});
}

/** A failed refresh must never clear the last successfully rendered board. */
export async function fetchJobs(): Promise<Job[] | undefined> {
	try {
		const response = await fetch(`${SOURCE}/content/effect-jobs.json`, {
			signal: AbortSignal.timeout(10_000),
			credentials: "omit",
			referrerPolicy: "no-referrer",
		});
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		return parseJobs(await response.json());
	} catch (error) {
		console.warn(
			"Could not refresh Effect jobs. Keeping saved listings.",
			error,
		);
		return undefined;
	}
}
