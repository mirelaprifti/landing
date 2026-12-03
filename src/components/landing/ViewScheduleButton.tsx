import { Button } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { getAssetPath } from "../../utils/assetPath";

/**
 * The Effect Days ticket CTA now that tickets are gone: every slot that used
 * to say "Sold out" points at the schedule instead. One component, so the
 * navbar, hero, ticket cards and closing CTA can't drift apart.
 */
export function ViewScheduleButton({
	size = "lg",
	className,
}: {
	size?: "sm" | "lg";
	className?: string;
}) {
	return (
		<Button
			href={getAssetPath("/effect-days/schedule")}
			variant="primary"
			size={size}
			className={cn("whitespace-nowrap", className)}
		>
			{/* Leads with the icon, as the ticket icon led "Sold out" in this slot. */}
			<Icon
				name="calendar-clock"
				className={size === "sm" ? "text-base" : "text-lg"}
				aria-hidden="true"
			/>
			View schedule
		</Button>
	);
}
