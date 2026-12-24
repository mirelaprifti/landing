import { type ReactNode, useEffect, useState } from "react";
import { Link } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";
import { ThemeToggleButton } from "../ui/ThemeToggle";
import { NavMenu, type NavMenuItem } from "./NavMenu";

const RESOURCES_MENU: NavMenuItem[] = [
	{
		label: "Blog",
		description: "Releases and notes from the team",
		href: getAssetPath("/blog"),
		match: "/blog",
	},
	{
		label: "Module of the Week",
		description: "One lesser-known module at a time",
		href: getAssetPath("/module-of-the-week"),
		match: "/module-of-the-week",
	},
	{
		label: "Workshops",
		description: "Recorded sessions on YouTube",
		href: "https://www.youtube.com/playlist?list=PLDf3uQLaK2B9vHzUNyvOSvoMv61LW7792",
		external: true,
	},
];

const COMMUNITY_MENU: NavMenuItem[] = [
	{
		label: "Community hub",
		description: "Meetups, talks and events",
		href: getAssetPath("/community-hub"),
		match: "/community-hub",
	},
	{
		label: "Jobs",
		description: "Open roles using Effect",
		href: getAssetPath("/effect-jobs"),
		match: "/effect-jobs",
	},
	{
		label: "Adoption partner",
		description: "Get help adopting Effect",
		href: getAssetPath("/adoption-partners/ziverge"),
		match: "/adoption-partners",
	},
	{
		label: "Merch",
		description: "Effect-branded merchandise",
		href: getAssetPath("/merch"),
		match: "/merch",
	},
];

const MOBILE_GROUPS = [
	{ title: "Resources", items: RESOURCES_MENU },
	{ title: "Community", items: COMMUNITY_MENU },
];

interface NavigationProps {
	themeable?: boolean;
	transparent?: boolean;
	activePath?: string;
	/** Shift the fixed navbar down to make room for a site-wide banner above it. */
	belowBanner?: boolean;
	wide?: boolean;
	/** Use the compact icon+kbd search button even when `wide` (which defaults to the full search pill). */
	compactSearch?: boolean;
	/** Docs-only: the version menu, rendered just left of the docs search it scopes. */
	versionMenu?: ReactNode;
}

function useShortcutHint() {
	// SSR renders the Mac hint; corrected on mount for other platforms.
	const [hint, setHint] = useState("\u2318K");
	useEffect(() => {
		const isMac = /Mac|iPhone|iPad/i.test(
			navigator.platform || navigator.userAgent,
		);
		if (!isMac) setHint("Ctrl K");
	}, []);
	return hint;
}

export function Navigation({
	themeable = false,
	transparent = false,
	activePath,
	wide = false,
	belowBanner = false,
	compactSearch = false,
	versionMenu,
}: NavigationProps) {
	const shortcutHint = useShortcutHint();
	const showThemeToggle =
		themeable ||
		activePath === "/" ||
		["/blog", "/module-of-the-week", "/play", "/docs", "/styleguide"].some(
			(p) => activePath?.startsWith(p),
		);

	useEffect(() => {
		let isMenuAnimating = false;

		const menu = document.getElementById("mobile-menu");
		const backdrop = document.getElementById("mobile-menu-backdrop");
		const panel = document.getElementById("mobile-menu-panel");

		const toggleMobileMenu = () => {
			if (isMenuAnimating || !menu || !backdrop || !panel) return;

			const isHidden = menu?.classList.contains("hidden");

			if (isHidden) {
				menu.classList.remove("hidden");
				backdrop.classList.add("mobile-menu-backdrop-enter");
				panel.classList.add("mobile-menu-panel-enter");
				isMenuAnimating = true;
				setTimeout(() => {
					backdrop.classList.remove("mobile-menu-backdrop-enter");
					panel.classList.remove("mobile-menu-panel-enter");
					panel.style.transform = "translateX(0)";
					isMenuAnimating = false;
				}, 300);
			} else {
				panel.style.transform = "";
				backdrop.classList.add("mobile-menu-backdrop-exit");
				panel.classList.add("mobile-menu-panel-exit");
				isMenuAnimating = true;
				setTimeout(() => {
					menu.classList.add("hidden");
					backdrop.classList.remove("mobile-menu-backdrop-exit");
					panel.classList.remove("mobile-menu-panel-exit");
					panel.style.transform = "translateX(100%)";
					isMenuAnimating = false;
				}, 300);
			}
		};

		const mobileMenuButton = document.querySelector<HTMLButtonElement>(
			"button[data-menu-toggle]",
		);
		if (mobileMenuButton) {
			mobileMenuButton.addEventListener("click", toggleMobileMenu);
		}

		const handleEsc = (event: KeyboardEvent) => {
			if (
				event.key === "Escape" &&
				menu &&
				!menu.classList.contains("hidden")
			) {
				toggleMobileMenu();
			}
		};
		document.addEventListener("keydown", handleEsc);

		return () => {
			if (mobileMenuButton) {
				mobileMenuButton.removeEventListener("click", toggleMobileMenu);
			}
			document.removeEventListener("keydown", handleEsc);
		};
	}, []);

	return (
		<>
			<div
				data-site-nav
				className={`fixed ${belowBanner ? "top-10" : "top-0"} right-0 left-0 z-100 w-full backdrop-blur-sm ${transparent ? "" : "border-b border-zinc-200 bg-zinc-50/85 dark:border-zinc-800 dark:bg-zinc-950/85"}`}
			>
				<div className="w-full">
					{/* One header width site-wide (88rem) so the fixed chrome never
					    jumps between pages; page content keeps its own measure. */}
					<header className="relative mx-auto w-full max-w-[88rem] px-4">
						<nav className="flex h-16 items-center">
							{/* Named on the link, not the logo: only one of the two logo
							    images is visible per theme */}
							<a
								href={getAssetPath("/")}
								aria-label="Effect home"
								className="flex items-center"
							>
								<img
									src={getAssetPath(
										"/assets/effect-logo/Combination mark/SVG/effect-logo-black.svg",
									)}
									alt="Effect"
									className="h-[1.75rem] w-auto dark:hidden"
								/>
								<img
									src={getAssetPath("/assets/editorial/effect.svg")}
									alt=""
									aria-hidden="true"
									className="hidden h-[1.75rem] w-auto dark:block"
								/>
							</a>

							{/* Navigation links next to logo — ordered by visitor intent:
							    build (Docs, Play), follow along (Resources), take part
							    (Community). Effect Days sits last, top-level while the
							    conference is on. (Enterprise is hidden for now; the
							    /enterprise page itself is still live.) */}
							<div className="ml-6 hidden items-center gap-5 xl:flex">
								<Link
									href={getAssetPath("/docs/onboarding")}
									variant="nav"
									active={activePath?.startsWith("/docs")}
									className={
										transparent ? "text-white hover:text-white/80" : ""
									}
								>
									Docs
								</Link>
								<Link
									href={getAssetPath("/play")}
									variant="nav"
									active={activePath?.startsWith("/play")}
									className={
										transparent ? "text-white hover:text-white/80" : ""
									}
								>
									Play
								</Link>
								<a className="news-link" href={getAssetPath("/#whats-new")}>
									What’s new
								</a>
								<NavMenu
									label="Resources"
									items={RESOURCES_MENU}
									activePath={activePath}
									transparent={transparent}
								/>
								<NavMenu
									label="Community"
									items={COMMUNITY_MENU}
									activePath={activePath}
									transparent={transparent}
								/>
								<Link
									href={getAssetPath("/effect-days")}
									variant="nav"
									active={activePath?.startsWith("/effect-days")}
									className={
										transparent ? "text-white hover:text-white/80" : ""
									}
								>
									Effect Days
								</Link>
							</div>

							{/* Theme toggle + mobile menu button (below xl) */}
							<div className="ml-auto flex items-center gap-1 xl:hidden">
								{showThemeToggle && (
									<ThemeToggleButton
										className={`h-10 w-10 ${
											transparent
												? "text-white hover:text-white/80"
												: "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
										}`}
									/>
								)}
								<button
									type="button"
									className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white xl:hidden"
									data-menu-toggle=""
									aria-controls="mobile-menu"
									aria-label="Open navigation menu"
								>
									<Icon name="menu" className="text-xl" aria-hidden="true" />
								</button>
							</div>

							{/* Right side items (desktop) */}
							<div className="ml-auto hidden items-center gap-4.5 xl:flex">
								{versionMenu && <div className="-mr-2">{versionMenu}</div>}
								{wide && !compactSearch ? (
									<div
										className={`search-pill flex w-72 items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors focus-within:border-zinc-500 dark:focus-within:border-zinc-500 ${transparent ? "search-pill-inverted border-white/50 text-white" : "border-zinc-300 text-zinc-500 dark:border-zinc-600 dark:text-zinc-400"}`}
									>
										<Icon
											name="search"
											className="shrink-0 text-base font-medium"
											aria-hidden="true"
										/>
										<input
											type="search"
											aria-label="Search the docs"
											placeholder="Search the docs…"
											className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-zinc-500 dark:text-zinc-400 dark:placeholder:text-zinc-400 ${transparent ? "text-white placeholder:text-white/70" : "text-zinc-900 dark:text-white"}`}
										/>
										<kbd
											className={`shrink-0 text-[12px] ${transparent ? "text-white/80" : "text-zinc-500 dark:text-zinc-400/80"}`}
										>
											{shortcutHint}
										</kbd>
									</div>
								) : (
									<button
										type="button"
										aria-label="Open search"
										className={`flex items-center gap-2 rounded-md border px-2 py-1 text-sm transition-colors ${transparent ? "border-white/50 text-white hover:border-white hover:bg-zinc-800" : "border-zinc-300 text-zinc-500 hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-600 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-white"}`}
									>
										<Icon
											name="search"
											className="text-base font-medium"
											aria-hidden="true"
										/>
										<kbd
											className={`text-[12px] ${transparent ? "text-white/80" : "text-zinc-500 dark:text-zinc-400/80"}`}
										>
											{shortcutHint}
										</kbd>
									</button>
								)}

								<div
									className={`h-4.5 w-px ${transparent ? "bg-white/50" : "bg-zinc-200 dark:bg-zinc-700"}`}
								/>

								<div className="flex items-center gap-4">
									<Link
										href="https://github.com/Effect-TS/effect"
										variant="icon"
										aria-label="Visit Effect on GitHub"
										className={
											transparent ? "text-white hover:text-white/80" : ""
										}
									>
										<i className="ri-github-fill text-xl" aria-hidden="true" />
									</Link>
									<Link
										href="https://discord.gg/effect-ts"
										variant="icon"
										aria-label="Join Effect Discord server"
										className={
											transparent ? "text-white hover:text-white/80" : ""
										}
									>
										<i className="ri-discord-fill text-xl" aria-hidden="true" />
									</Link>
								</div>
								{showThemeToggle && (
									<>
										<div
											className={`h-4.5 w-px ${transparent ? "bg-white/50" : "bg-zinc-200 dark:bg-zinc-700"}`}
										/>
										<ThemeToggleButton
											className={
												transparent
													? "text-white hover:text-white/80"
													: "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
											}
										/>
									</>
								)}
							</div>
						</nav>
					</header>
				</div>
			</div>

			<div id="mobile-menu" className="fixed inset-0 z-[200] hidden">
				<button
					type="button"
					id="mobile-menu-backdrop"
					className="fixed inset-0 bg-zinc-800/10"
					onClick={() => {
						const menu = document.getElementById("mobile-menu");
						if (menu) menu.classList.add("hidden");
					}}
					aria-label="Close mobile menu"
				></button>
				<div
					id="mobile-menu-panel"
					className="fixed top-0 right-0 flex h-full w-full max-w-[64%] flex-col bg-white shadow-xl dark:bg-zinc-900"
					style={{ transform: "translateX(100%)" }}
				>
					<div className="flex flex-shrink-0 items-center justify-between border-b border-zinc-200 dark:border-zinc-800 py-3.5 pr-4 pl-8">
						<span className="text-sm font-medium text-zinc-900 dark:text-white">
							Menu
						</span>
						<button
							type="button"
							onClick={() => {
								const menu = document.getElementById("mobile-menu");
								if (menu) menu.classList.add("hidden");
							}}
							aria-label="Close navigation menu"
							className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
						>
							<Icon name="x" className="text-xl" aria-hidden="true" />
						</button>
					</div>
					<nav className="flex-1 overflow-y-auto px-6 py-6">
						{/* Primary navigation */}
						<a
							className="news-link block p-3"
							href={getAssetPath("/#whats-new")}
							onClick={() =>
								document.getElementById("mobile-menu")?.classList.add("hidden")
							}
						>
							What’s new
						</a>
						<div className="space-y-1">
							<a
								href={getAssetPath("/docs/onboarding")}
								className={`block rounded-md px-3 py-2.5 text-[15px] transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white ${activePath?.startsWith("/docs") ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white" : "text-zinc-700 dark:text-zinc-300"}`}
							>
								Docs
							</a>
							<a
								href={getAssetPath("/play")}
								className={`block rounded-md px-3 py-2.5 text-[15px] transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white ${activePath?.startsWith("/play") ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white" : "text-zinc-700 dark:text-zinc-300"}`}
							>
								Play
							</a>
							<a
								href={getAssetPath("/effect-days")}
								className={`block rounded-md px-3 py-2.5 text-[15px] transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white ${activePath?.startsWith("/effect-days") ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white" : "text-zinc-700 dark:text-zinc-300"}`}
							>
								Effect Days
							</a>
						</div>

						{/* Grouped sections (desktop dropdowns) */}
						{MOBILE_GROUPS.map((group) => (
							<div key={group.title} className="mt-6">
								{/* Real heading + labelled list so screen readers announce
								    "Resources, list, 4 items". 13px semibold zinc-400 matches
								    the site's nav group headers and clears 4.5:1 on zinc-900. */}
								<h2
									id={`mobile-nav-${group.title.toLowerCase()}`}
									className="px-3 pb-1 text-[13px] font-semibold text-zinc-600 dark:text-zinc-400"
								>
									{group.title}
								</h2>
								<ul
									aria-labelledby={`mobile-nav-${group.title.toLowerCase()}`}
									className="space-y-1"
								>
									{group.items.map((item) => (
										<li key={item.href}>
											<a
												href={item.href}
												{...(item.external
													? { target: "_blank", rel: "noopener noreferrer" }
													: {})}
												className={`flex items-center gap-1 rounded-md px-3 py-2.5 text-[15px] transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white ${item.match && activePath?.startsWith(item.match) ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white" : "text-zinc-700 dark:text-zinc-300"}`}
											>
												{item.label}
												{item.external && (
													<Icon
														name="arrow-up-right"
														className="text-sm text-zinc-500"
														aria-hidden="true"
													/>
												)}
												{item.external && (
													<span className="sr-only">(opens in a new tab)</span>
												)}
											</a>
										</li>
									))}
								</ul>
							</div>
						))}

						{/* Divider */}
						<div className="my-4 h-px bg-zinc-200 dark:bg-zinc-800" />

						{/* Secondary links */}
						<div className="space-y-1">
							<a
								href="https://github.com/Effect-TS/effect"
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
							>
								<i className="ri-github-fill text-lg" aria-hidden="true"></i>
								<span>GitHub</span>
							</a>
							<a
								href="https://discord.gg/effect-ts"
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
							>
								<i className="ri-discord-fill text-lg" aria-hidden="true"></i>
								<span>Discord</span>
							</a>
							<a
								href="https://twitter.com/EffectTS_"
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
							>
								<i className="ri-twitter-x-fill text-lg" aria-hidden="true"></i>
								<span>X / Twitter</span>
							</a>
						</div>

						{/* Search button */}
						<button
							type="button"
							aria-label="Open search"
							className="mt-6 flex w-full items-center gap-3 rounded-md border border-zinc-500 px-3 py-2.5 text-zinc-600 dark:text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-900 dark:hover:text-white"
						>
							<Icon name="search" className="text-lg" aria-hidden="true" />
							<span className="text-sm">Search</span>
							<kbd className="ml-auto text-xs text-zinc-600 dark:text-zinc-300">
								{shortcutHint}
							</kbd>
						</button>
					</nav>
				</div>
			</div>
		</>
	);
}
