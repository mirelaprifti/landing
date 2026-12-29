import { BookOpen, Braces, Compass } from "lucide-react";
import { getAssetPath } from "@/utils/assetPath";
import type { EffectVersion } from "@/components/ui/VersionSwitch";

export type DocsSectionKey = "docs" | "guides" | "api";

export function DocsSectionSwitch({
	section,
	version,
}: {
	section: DocsSectionKey;
	version: EffectVersion;
}) {
	const sections = [
		{
			key: "docs",
			label: "Onboarding",
			href: "/docs/v4/onboarding",
			icon: Compass,
		},
		{
			key: "guides",
			label: "Guides",
			href: "/docs/introduction",
			icon: BookOpen,
		},
		{
			key: "api",
			label: "API reference",
			href: `/docs/api/${version}`,
			icon: Braces,
		},
	];
	return (
		<ul className="ed-sections" aria-label="Docs sections">
			{sections.map(({ key, label, href, icon: Glyph }) => (
				<li key={key}>
					<a
						href={getAssetPath(href)}
						aria-current={key === section ? "true" : undefined}
					>
						<Glyph size={17} strokeWidth={1.6} aria-hidden="true" />
						{label}
					</a>
				</li>
			))}
		</ul>
	);
}
