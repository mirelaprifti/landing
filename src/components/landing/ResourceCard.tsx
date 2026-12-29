import { Icon } from "@/components/ui/Icon";
import type { CommunityItem } from "../../data/resources";
import { Button } from "../ui";
export function ResourceCard({ item }: { item: CommunityItem }) {
	return (
		<a
			href={item.url}
			target="_blank"
			rel="noopener noreferrer"
			className="ef-panel group flex min-w-0 flex-col p-5"
		>
			{/* Tags */}
			{item.tags && item.tags.length > 0 && (
				<div className="relative mb-4 flex flex-wrap gap-2">
					{item.tags.slice(0, 3).map((tag) => (
						<span
							key={tag}
							className="font-mono text-xs font-medium uppercase leading-relaxed text-zinc-600 dark:text-zinc-400"
						>
							{tag}
						</span>
					))}
				</div>
			)}

			{/* Title */}
			<h3 className="relative text-lg font-semibold text-zinc-900 dark:text-white leading-snug">
				{item.title}
				<Icon
					name="arrow-up-right"
					className="ml-1 text-xs text-zinc-600 dark:text-zinc-400 transition-all duration-300 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
					aria-hidden="true"
				/>
			</h3>

			{/* Description */}
			<p className="relative mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
				{item.description}
			</p>

			{/* Footer */}
			<div className="relative mt-auto pt-5">
				<span className="text-xs text-zinc-600 dark:text-zinc-400">
					{item.author}
				</span>
			</div>
		</a>
	);
}

export function ShareResource() {
	return (
		<section className="flex flex-wrap items-center justify-between gap-5 border-t border-[var(--rule)] py-12">
			<div>
				<h2 className="text-2xl">Built something with Effect?</h2>
				<p className="mt-2 text-[var(--secondary)]">
					Share a{" "}
					<a
						className="underline underline-offset-4"
						href="https://discord.com/channels/795981131316985866/1072147395632185354"
						target="_blank"
						rel="noopener noreferrer"
					>
						project
					</a>{" "}
					or{" "}
					<a
						className="underline underline-offset-4"
						href="https://discord.com/channels/795981131316985866/1134767195239485440"
						target="_blank"
						rel="noopener noreferrer"
					>
						tutorial
					</a>{" "}
					with the community.
				</p>
			</div>
			<Button href="https://discord.gg/effect-ts">
				<i className="ri-discord-fill" aria-hidden="true" />
				Join Discord
			</Button>
		</section>
	);
}
