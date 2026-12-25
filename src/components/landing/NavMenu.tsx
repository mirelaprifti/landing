import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { sponsorEffect } from "@/data/partners";
import { getAssetPath } from "@/utils/assetPath";

export type Destination = {
	label: string;
	href: string;
	match?: string;
	keywords?: string;
};

export const primary: Destination[] = [
	{ label: "Docs", href: "/docs/onboarding", match: "/docs" },
	{ label: "Playground", href: "/play" },
	{ label: "Blog", href: "/blog" },
	{ label: "Enterprise", href: "/enterprise" },
];

export const groups: { label: string; links: Destination[] }[] = [
	{
		label: "Resources",
		links: [
			{ label: "What’s new", href: "/#whats-new" },
			{ label: "Module of the Week", href: "/module-of-the-week" },
			{
				label: "Workshops",
				href: "https://www.youtube.com/playlist?list=PLDf3uQLaK2B9vHzUNyvOSvoMv61LW7792",
			},
			{
				label: "Adoption partner",
				href: "/adoption-partners/ziverge",
				match: "/adoption-partners",
			},
		],
	},
	{
		label: "Community",
		links: [
			{ label: "Community hub", href: "/community-hub" },
			{ label: "Effect Days", href: "/effect-days" },
			{ label: "Jobs", href: "/effect-jobs" },
			{ label: "Merch", href: "/merch" },
			sponsorEffect,
		],
	},
];

function isCurrent(link: Destination, path: string) {
	const match = link.match ?? link.href;
	return path === match || path.startsWith(`${match}/`);
}

export function NavLinks({
	links,
	path,
	onFollow,
}: {
	links: Destination[];
	path: string;
	onFollow?: () => void;
}) {
	return links.map((link) => {
		const external = link.href.startsWith("https://");
		return (
			<a
				key={link.href}
				href={external ? link.href : getAssetPath(link.href)}
				target={external ? "_blank" : undefined}
				rel={external ? "noopener noreferrer" : undefined}
				onClick={onFollow}
				aria-current={isCurrent(link, path) ? "page" : undefined}
			>
				{link.label}
				{external && (
					<>
						<ArrowUpRight size={14} aria-hidden="true" />
						<span className="sr-only">(opens in a new tab)</span>
					</>
				)}
			</a>
		);
	});
}

export function NavMenu({ path }: { path: string }) {
	const [open, setOpen] = useState<string | null>(null);
	const root = useRef<HTMLDivElement>(null);
	const closeTimer = useRef<number>(undefined);
	const prefix = useId();
	const openedByHover = useRef(false);
	const cancelClose = () => window.clearTimeout(closeTimer.current);

	useEffect(() => {
		if (!open) return;
		function outside(e: PointerEvent) {
			if (!root.current?.contains(e.target as Node)) setOpen(null);
		}
		function onEscape(e: KeyboardEvent) {
			if (e.key !== "Escape") return;
			const trigger = root.current?.querySelector<HTMLButtonElement>(
				'[aria-expanded="true"]',
			);
			if (root.current?.contains(document.activeElement)) trigger?.focus();
			setOpen(null);
		}
		document.addEventListener("pointerdown", outside);
		document.addEventListener("keydown", onEscape);
		return () => {
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("keydown", onEscape);
			window.clearTimeout(closeTimer.current);
		};
	}, [open]);

	return (
		<div className="ef-nav-links" ref={root}>
			<NavLinks links={primary} path={path} onFollow={() => setOpen(null)} />
			{groups.map(({ label, links }) => {
				const expanded = open === label;
				const id = `${prefix}-${label}`;
				return (
					// biome-ignore lint/a11y/noStaticElementInteractions: The button handles activation. Hover extends over the whole panel.
					<div
						className="ef-nav-group"
						key={label}
						onFocus={cancelClose}
						onPointerEnter={(e) => {
							if (e.pointerType !== "mouse") return;
							cancelClose();
							openedByHover.current = true;
							setOpen(label);
						}}
						onPointerLeave={(e) => {
							if (e.pointerType !== "mouse") return;
							cancelClose();
							closeTimer.current = window.setTimeout(() => setOpen(null), 140);
						}}
						onBlur={(e) => {
							if (!e.currentTarget.contains(e.relatedTarget))
								setOpen((current) => (current === label ? null : current));
						}}
					>
						<button
							type="button"
							aria-controls={expanded ? id : undefined}
							aria-expanded={expanded}
							data-current={
								links.some((item) => isCurrent(item, path)) || undefined
							}
							onClick={(e) => {
								cancelClose();
								// Keep the panel open for the first click after a mouse hover.
								const hovered = e.detail > 0 && openedByHover.current;
								openedByHover.current = false;
								setOpen(expanded && !hovered ? null : label);
							}}
						>
							{label}
							<ChevronDown
								className="ef-nav-chevron"
								size={14}
								aria-hidden="true"
							/>
						</button>
						{expanded && (
							<div className="ef-nav-panel" id={id}>
								<NavLinks
									links={links}
									path={path}
									onFollow={() => setOpen(null)}
								/>
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
}
