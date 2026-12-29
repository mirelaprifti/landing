import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";

export const editions = [
	{
		year: 2026,
		city: "Livorno, Italy",
		dates: "Dec 9–11",
		image: "pancaldi-exterior.avif",
		description:
			"Effect Days returned to Palazzo Pancaldi in Livorno with support from our main sponsors, Effectful, Ziverge, and Warp.",
		href: getAssetPath("/effect-days/schedule"),
		action: "View schedule",
	},
	{
		year: 2025,
		city: "Livorno, Italy",
		dates: "Mar 19–21",
		image: "ed-25-3.png",
		description:
			"The first Italian edition brought 19 talks and two workshops to Livorno, with a focus on running Effect in production.",
		href: "https://www.youtube.com/playlist?list=PLDf3uQLaK2B9vHzUNyvOSvoMv61LW7792",
		action: "Watch recordings",
	},
	{
		year: 2024,
		city: "Vienna, Austria",
		dates: "Feb 22–24",
		image: "ed-24-2.png",
		description:
			"The Effect community met in Vienna for the very first Effect Days, with 15 talks and two hands-on workshops.",
		href: "https://www.youtube.com/playlist?list=PLDf3uQLaK2B_XZ8k3gD8R1k4-LBz8JmHP",
		action: "Watch recordings",
	},
];

export function EffectDaysEditions() {
	return (
		<div className="mt-10 grid gap-6 md:grid-cols-3 md:gap-4">
			{editions.map(
				({ year, city, dates, image, description, href, action }) => (
					<a
						key={year}
						href={href}
						className="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
					>
						<div className="relative aspect-video overflow-hidden">
							{/* The 2024 photo already has the hero's blue tint. */}
							<div
								className={
									year === 2024
										? "h-full brightness-110"
										: "h-full bg-[#aabaff] brightness-[1.54]"
								}
							>
								<img
									src={getAssetPath(`/assets/effect-days/${image}`)}
									alt=""
									loading="lazy"
									className={`h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 ${year === 2024 ? "" : "mix-blend-multiply grayscale"}`}
								/>
							</div>
							<div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-zinc-950/85 to-transparent" />
							<h3 className="absolute bottom-4 left-5 text-xl font-semibold text-white">
								Effect Days {year}
							</h3>
						</div>
						<div className="flex flex-1 flex-col p-5">
							<p className="font-mono text-[0.75rem] font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-300">
								{city} · {dates}
							</p>
							<p className="mt-4 mb-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
								{description}
							</p>
							<span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-white">
								{action}
								<Icon
									name={
										href.startsWith("https") ? "arrow-up-right" : "arrow-right"
									}
								/>
							</span>
						</div>
					</a>
				),
			)}
		</div>
	);
}
