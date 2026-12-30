import type { EffectVersion } from "../ui/VersionSwitch";

export const defaultVersion: EffectVersion = "v4";
export const playgroundPackages: Record<EffectVersion, string> = {
	v4: "4.2.3",
	v3: "3.19.0",
};

export function sharedVersion(value: string | null): EffectVersion {
	return value === "v3" || value === "v4" ? value : defaultVersion;
}
