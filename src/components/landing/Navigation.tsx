import { Menu, Search, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ThemeToggleButton } from "@/components/ui/ThemeToggle";
import { getAssetPath } from "@/utils/assetPath";
import { groups, NavLinks, NavMenu, primary } from "./NavMenu";
import { NavSearch } from "./NavSearch";
import "./navigation.css";

interface NavigationProps {
	skipToMain?: boolean;
	themeable?: boolean;
	transparent?: boolean;
	activePath?: string;
	belowBanner?: boolean;
	wide?: boolean;
	compactSearch?: boolean;
	versionMenu?: ReactNode;
}

const socials = [
	{
		label: "GitHub",
		icon: "ri-github-fill",
		href: "https://github.com/Effect-TS/effect",
	},
	{
		label: "Discord",
		icon: "ri-discord-fill",
		href: "https://discord.gg/effect-ts",
	},
	{ label: "X", icon: "ri-twitter-x-fill", href: "https://x.com/EffectTS_" },
];

function SocialLinks({ mobile = false }: { mobile?: boolean }) {
	return (
		<div className="ef-nav-social">
			{socials.slice(0, mobile ? 3 : 2).map(({ label, icon, href }) => (
				<a key={label} href={href} target="_blank" rel="noopener noreferrer">
					<i className={icon} aria-hidden="true" />
					<span className="sr-only">Effect on {label}</span>
				</a>
			))}
		</div>
	);
}

export function Navigation({
	skipToMain = false,
	themeable = false,
	transparent = false,
	activePath = "/",
	wide = false,
	belowBanner = false,
	compactSearch = false,
	versionMenu,
}: NavigationProps) {
	const mobile = useRef<HTMLDialogElement>(null);
	const search = useRef<HTMLDialogElement>(null);
	const [shortcut, setShortcut] = useState("⌘K");
	const showTheme =
		themeable ||
		activePath === "/" ||
		["/blog", "/module-of-the-week", "/play", "/docs", "/styleguide"].some(
			(p) => activePath.startsWith(p),
		);

	useEffect(() => {
		if (!/Mac|iPhone|iPad/i.test(navigator.userAgent)) setShortcut("Ctrl K");
		const desktop = window.matchMedia(
			wide ? "(min-width: 64rem)" : "(min-width: 45rem)",
		);
		function closeMobile() {
			if (desktop.matches) mobile.current?.close();
		}
		function onKey(e: KeyboardEvent) {
			if (
				!(e.ctrlKey || e.metaKey) ||
				e.altKey ||
				e.shiftKey ||
				e.key.toLowerCase() !== "k"
			)
				return;
			if (
				document.querySelector("dialog[open]") &&
				!mobile.current?.open &&
				!search.current?.open
			)
				return;
			e.preventDefault();
			mobile.current?.close();
			search.current?.showModal();
		}
		desktop.addEventListener("change", closeMobile);
		document.addEventListener("keydown", onKey);
		return () => {
			desktop.removeEventListener("change", closeMobile);
			document.removeEventListener("keydown", onKey);
		};
	}, [wide]);

	const docsSearch = wide && !compactSearch;
	return (
		<>
			<header
				data-site-nav
				className="ef-nav"
				data-wide={wide || undefined}
				data-transparent={transparent || undefined}
				data-banner={belowBanner || undefined}
			>
				{skipToMain && (
					<a href="#main-content" className="ef-nav-skip">
						Skip to main content
					</a>
				)}
				<nav className="ef-nav-inner" aria-label="Main">
					<a
						className="ef-nav-brand"
						href={getAssetPath("/")}
						aria-label="Effect home"
					>
						<img
							src={getAssetPath(
								"/assets/effect-logo/Combination mark/SVG/effect-logo-black.svg",
							)}
							alt="Effect"
							className="dark:hidden"
						/>
						<img
							src={getAssetPath("/assets/editorial/effect.svg")}
							alt=""
							aria-hidden="true"
							className="hidden dark:block"
						/>
					</a>
					<NavMenu path={activePath} />
					<div className="ef-nav-tools">
						{versionMenu}
						<button
							type="button"
							className="ef-nav-search"
							aria-haspopup="dialog"
							aria-keyshortcuts="Meta+k Control+k"
							onClick={() => search.current?.showModal()}
						>
							<Search size={17} aria-hidden="true" />
							<span className="sr-only">
								{docsSearch ? "Search the docs" : "Open search"}
							</span>
							{docsSearch && <span aria-hidden="true">Search the docs…</span>}
							<kbd>{shortcut}</kbd>
						</button>
						<SocialLinks />
						{showTheme && <ThemeToggleButton className="ef-nav-theme" />}
						<button
							type="button"
							className="ef-nav-toggle"
							aria-label="Open navigation menu"
							aria-haspopup="dialog"
							aria-controls="mobile-menu"
							onClick={() => mobile.current?.showModal()}
						>
							<Menu size={21} aria-hidden="true" />
						</button>
					</div>
				</nav>
			</header>
			<dialog
				id="mobile-menu"
				ref={mobile}
				aria-label="Navigation menu"
				className="ef-nav-sheet"
				onPointerDown={(e) => {
					if (e.target === e.currentTarget) e.currentTarget.close();
				}}
			>
				<nav aria-label="Mobile">
					<div className="ef-nav-sheet-head">
						<span>Menu</span>
						<button
							type="button"
							aria-label="Close navigation menu"
							onClick={() => mobile.current?.close()}
						>
							<X size={21} aria-hidden="true" />
						</button>
					</div>
					<div className="ef-nav-sheet-primary">
						<NavLinks
							links={primary}
							path={activePath}
							onFollow={() => mobile.current?.close()}
						/>
					</div>
					<div className="ef-nav-sheet-groups">
						{groups.map(({ label, links }) => (
							<div key={label}>
								<h2>{label}</h2>
								<NavLinks
									links={links}
									path={activePath}
									onFollow={() => mobile.current?.close()}
								/>
							</div>
						))}
					</div>
					<SocialLinks mobile />
				</nav>
			</dialog>
			<NavSearch dialog={search} docs={wide} />
		</>
	);
}
