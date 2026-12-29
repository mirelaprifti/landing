import { Button } from "@/components/ui";
import { getAssetPath } from "../../utils/assetPath";

export function EnjoyEffectDaysCTA() {
	return (
		<section className="px-4 py-20 text-center">
			<h2 className="text-2xl font-bold md:text-3xl">More from Effect Days</h2>
			<Button
				className="mt-6"
				href={getAssetPath("/effect-days#past-editions")}
			>
				Explore past editions
			</Button>
		</section>
	);
}
