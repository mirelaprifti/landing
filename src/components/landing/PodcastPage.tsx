import { MarketingPage, PageIntro } from "./MarketingPage";
import { getAssetPath } from "../../utils/assetPath";

interface Episode {
	number: number;
	title: string;
	slug: string;
	guest: string;
	company: string;
	companyLogo?: string;
	description: string;
	date: string;
	duration: string;
	youtubeId: string;
	thumbnailUrl: string;
}

const EPISODES: Episode[] = [
	{
		number: 7,
		title: "Reliable Payroll Systems in TypeScript with Effect",
		slug: "reliable-payroll-systems-warp",
		guest: "Adam Rankin",
		company: "Warp",
		description:
			"In this episode, Johannes Schickling talks with Adam Rankin, CTO at Warp, about using Effect to bring structure and composability to a growing TypeScript codebase, enabling a small, fast-moving team to stay productive while shipping reliable payment & payroll...",
		date: "Dec 16, 2025",
		duration: "59:54",
		youtubeId: "zxCR6rG4snY",
		thumbnailUrl: "https://img.youtube.com/vi/zxCR6rG4snY/hqdefault.jpg",
	},
	{
		number: 6,
		title: "Inside OpenRouter's Tech Stack and Use of Effect",
		slug: "scaling-ai-openrouter",
		guest: "Louis Vichy",
		company: "OpenRouter",
		description:
			"Louis Vichy, co-founder of OpenRouter, joins Johannes Schickling and Michael Arnaldi to talk about OpenRouter's TypeScript stack, internal tooling powered by Effect, and the engineering challenges of scaling an AI platform processing trillions of tokens weekly.",
		date: "Nov 11, 2025",
		duration: "86:11",
		youtubeId: "AVJIqQi11lM",
		thumbnailUrl: "https://img.youtube.com/vi/AVJIqQi11lM/hqdefault.jpg",
	},
	{
		number: 5,
		title: "Event-Driven Systems in FinTech. How Spiko Leverages Effect",
		slug: "event-driven-systems-spiko",
		guest: "Samuel Briole",
		company: "Spiko",
		description:
			"This podcast episode features Samuel Briole, CTO of Spiko, a Paris-based FinTech startup building infrastructure for issuing regulated financial products on public blockchains, specifically risk-free products. Spiko utilizes the Effect extensively from...",
		date: "Sep 15, 2025",
		duration: "58:03",
		youtubeId: "lFOHVZnJLew",
		thumbnailUrl: "https://img.youtube.com/vi/lFOHVZnJLew/hqdefault.jpg",
	},
	{
		number: 4,
		title: "From Skeptic to Advocate, Scaling Effect at Vercel",
		slug: "scaling-effect-vercel",
		guest: "Dillon Mulroy",
		company: "Vercel",
		description:
			"In this episode of Cause & Effect, Johannes Schickling is joined by Dillon Mulroy, Domains Lead at Vercel, who shares his personal journey with Effect and how Vercel gradually adopted it across their Domains platform. Dillon explains why Effect feels like...",
		date: "Aug 4, 2025",
		duration: "53:53",
		youtubeId: "rPKohHGPqCY",
		thumbnailUrl: "https://img.youtube.com/vi/rPKohHGPqCY/hqdefault.jpg",
	},
	{
		number: 3,
		title: "Scaling Voice AI at MasterClass with Effect & TypeScript",
		slug: "scaling-voice-ai-masterclass",
		guest: "David Golightly",
		company: "MasterClass",
		description:
			"In this episode Johannes Schickling had a conversation with David Golightly, Staff Engineer at MasterClass, to explore how his team built Cortex – a real-time voice AI orchestration layer that powers personalized conversations with celebrity instructors li...",
		date: "Jun 24, 2025",
		duration: "69:26",
		youtubeId: "x2bUuOZ-htU",
		thumbnailUrl: "https://img.youtube.com/vi/x2bUuOZ-htU/hqdefault.jpg",
	},
	{
		number: 2,
		title: "Scaling AI for Customer Support at Markprompt with Effect",
		slug: "scaling-ai-customer-support-markprompt",
		guest: "Michael Fester",
		company: "Markprompt",
		description:
			"Join us as we talk with Michael Fester from Markprompt about scaling AI-powered customer support with Effect, building reliable and high-performance infrastructure, and enhancing developer productivity in a fast-evolving AI landscape.",
		date: "Mar 7, 2025",
		duration: "52:51",
		youtubeId: "8lz9-0y58Jc",
		thumbnailUrl: "https://img.youtube.com/vi/8lz9-0y58Jc/hqdefault.jpg",
	},
	{
		number: 1,
		title: "Adopting Effect at Zendesk with Attila Večerek",
		slug: "adopting-effect-zendesk",
		guest: "Attila Večerek",
		company: "Zendesk",
		description:
			"In this inaugural episode, Johannes Schickling speaks with Attila Večerek, Tech Lead and Staff Engineer at Zendesk, about their journey adopting Effect incrementally within a large-scale, diverse codebase environment.",
		date: "Nov 26, 2024",
		duration: "80:31",
		youtubeId: "rNAqPHBQFEQ",
		thumbnailUrl: "https://img.youtube.com/vi/rNAqPHBQFEQ/hqdefault.jpg",
	},
];

function EpisodeCard({ episode }: { episode: Episode }) {
	return (
		<a
			href={getAssetPath(`/podcast/episodes/${episode.slug}`)}
			className="ef-panel group flex flex-col overflow-hidden"
		>
			{/* Thumbnail */}
			<div className="relative aspect-video w-full flex-shrink-0 overflow-hidden ">
				<img
					src={episode.thumbnailUrl}
					alt={episode.guest}
					className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
				/>
			</div>

			{/* Episode content */}
			<div className="flex flex-1 flex-col p-5">
				<p className="mb-2 font-mono text-sm font-medium tracking-wider text-zinc-600 dark:text-zinc-400 uppercase transition-colors duration-300 group-hover:text-zinc-700 dark:group-hover:text-zinc-300">
					Episode #{episode.number.toString().padStart(2, "0")}
				</p>
				<h2 className="text-lg font-semibold text-zinc-900 dark:text-white md:text-xl">
					{episode.title}
				</h2>
				<p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 md:text-base">
					{episode.description}
				</p>
				<div className="mt-auto pt-5 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 transition-colors duration-300 group-hover:text-zinc-600 dark:group-hover:text-zinc-400">
					<span>{episode.date}</span>
					<span>·</span>
					<span>{episode.duration}</span>
				</div>
			</div>
		</a>
	);
}

export function PodcastPage() {
	return (
		<MarketingPage path="/podcast">
			<PageIntro
				label="Podcast archive"
				title="Cause & Effect"
				description="Conversations with engineers about the software they build with Effect."
				art="signal"
			></PageIntro>
			<nav className="ef-jumps" aria-label="Listen on">
				<div className="ef-width">
					<a
						href="https://podcasts.apple.com/us/podcast/cause-effect/id1781879869"
						target="_blank"
						rel="noopener noreferrer"
					>
						Apple Podcasts
					</a>
					<a
						href="https://open.spotify.com/show/4QTFiem4o0G9V2vXtv8vMU"
						target="_blank"
						rel="noopener noreferrer"
					>
						Spotify
					</a>
					<a
						href="https://youtube.com/playlist?list=PLDf3uQLaK2B_jaZ5Fy7IPNq0FIViV_CQl"
						target="_blank"
						rel="noopener noreferrer"
					>
						YouTube
					</a>
					<a
						href="https://effect.website/podcast/rss.xml"
						target="_blank"
						rel="noopener noreferrer"
					>
						RSS
					</a>
				</div>
			</nav>
			<section
				aria-label="Episodes"
				className="ef-width grid gap-5 py-12 md:grid-cols-2 lg:grid-cols-3"
			>
				{EPISODES.map((episode) => (
					<EpisodeCard key={episode.number} episode={episode} />
				))}
			</section>
		</MarketingPage>
	);
}
