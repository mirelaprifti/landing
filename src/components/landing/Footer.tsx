import { Link } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { sponsorEffect } from "@/data/partners";
import { getAssetPath } from "@/utils/assetPath";

interface FooterProps {
	/** Older page layouts still pass this flag. The footer no longer has column borders. */
	hideCommunityBorder?: boolean;
	activePath?: string;
}

interface FooterGroup {
	title: string;
	links: { label: string; href: string; match?: string[] }[];
}

const groups: FooterGroup[] = [
	{
		title: "Learn",
		links: [
			{ label: "Documentation", href: "/docs/introduction", match: ["/docs"] },
			{ label: "API reference", href: "/docs/api/v4" },
			{ label: "Module of the Week", href: "/module-of-the-week" },
			{
				label: "Workshops",
				href: "https://www.youtube.com/playlist?list=PLDf3uQLaK2B9vHzUNyvOSvoMv61LW7792",
			},
		],
	},
	{
		title: "Developer tools",
		links: [
			{ label: "Playground", href: "/play" },
			{
				label: "VS Code extension",
				href: "https://marketplace.visualstudio.com/items?itemName=effectful-tech.effect-vscode",
			},
			{
				label: "Effect LSP",
				href: "https://github.com/Effect-TS/language-service",
			},
			{
				label: "Linting rules",
				href: "https://github.com/Effect-TS/language-service#diagnostics",
			},
		],
	},
	{
		title: "Community",
		links: [
			{ label: "Community hub", href: "/community-hub" },
			{ label: "Effect Days", href: "/effect-days" },
			{ label: "Effect Jobs", href: "/effect-jobs" },
			{ label: "Merch", href: "/merch" },
			sponsorEffect,
		],
	},
	{
		title: "About Effect",
		links: [
			{ label: "What’s new", href: "/#whats-new" },
			{ label: "Blog", href: "/blog" },
			{ label: "Myths about Effect", href: "/myths" },
			{
				label: "Partners",
				href: "/partners",
				match: ["/partners", "/adoption-partners"],
			},
			{ label: "Logo guidelines", href: "/brand-assets" },
		],
	},
];

const socials = [
	{
		label: "GitHub",
		icon: "ri-github-fill",
		href: "https://github.com/Effect-TS",
	},
	{
		label: "Discord",
		icon: "ri-discord-fill",
		href: "https://discord.gg/effect-ts",
	},
	{ label: "X", icon: "ri-twitter-x-fill", href: "https://x.com/EffectTS_" },
	{
		label: "YouTube",
		icon: "ri-youtube-fill",
		href: "https://www.youtube.com/@EffectTS",
	},
	{
		label: "LinkedIn",
		icon: "ri-linkedin-fill",
		href: "https://www.linkedin.com/company/effect-ts",
	},
	{
		label: "Bluesky",
		icon: "ri-bluesky-fill",
		href: "https://bsky.app/profile/effect-ts.bsky.social",
	},
];

export function Footer({ activePath }: FooterProps = {}) {
	return (
		<footer className="ef-footer">
			<div className="ef-footer-inner">
				<div className="ef-footer-brand">
					<a href={getAssetPath("/")} aria-label="Go to Effect homepage">
						<img
							src={getAssetPath(
								"/assets/effect-logo/Combination mark/SVG/effect-logo-black.svg",
							)}
							alt="Effect"
							className="dark:invert"
							width="583"
							height="160"
						/>
					</a>
					<div className="ef-footer-socials">
						{socials.map(({ label, icon, href }) => (
							<Link
								key={href}
								href={href}
								variant="icon"
								aria-label={`Effect on ${label}`}
							>
								<i className={icon} aria-hidden="true" />
							</Link>
						))}
					</div>
				</div>

				<nav aria-label="Footer">
					{groups.map(({ title, links }) => (
						<div key={title}>
							<h3 className="ef-label">{title}</h3>
							<ul>
								{links.map(({ label, href, match = [href] }) => {
									const external = href.startsWith("https://");
									const active = match.some((path) =>
										activePath?.startsWith(path),
									);
									return (
										<li key={href}>
											<Link
												href={external ? href : getAssetPath(href)}
												variant="footer"
												aria-current={active ? "location" : undefined}
											>
												{label}
												{external && (
													<Icon name="arrow-up-right" aria-hidden="true" />
												)}
											</Link>
										</li>
									);
								})}
							</ul>
						</div>
					))}
				</nav>

				<div className="ef-footer-meta">
					<p>
						© {new Date().getFullYear()}{" "}
						<a href="https://effectful.co/">Effectful Technologies Inc.</a> All
						rights reserved.
					</p>
					<div>
						<span>MIT licensed</span>
						<a href="mailto:contact@effectful.co">Email us</a>
						<a
							href={getAssetPath("/privacy")}
							aria-current={activePath === "/privacy" ? "page" : undefined}
						>
							Privacy
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
