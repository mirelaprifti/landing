import { taskSounds } from "@/sounds/TaskSounds";

interface VolumeToggleProps {
	isMuted: boolean;
	onToggle: () => void;
	previewOnly?: boolean;
}

export function VolumeToggle({
	isMuted,
	onToggle,
	previewOnly = false,
}: VolumeToggleProps) {
	const handleToggle = async () => {
		if (previewOnly) return onToggle();
		// If currently muted and about to unmute, play success sound
		if (isMuted) {
			// First toggle to unmute
			onToggle();
			// Immediately update TaskSounds muted state to prevent race condition
			taskSounds.setMuted(false);
			// Then play the success sound (since sound is now enabled)
			await taskSounds.playSuccess();
		} else {
			// Toggle to mute and immediately update TaskSounds
			onToggle();
			taskSounds.setMuted(true);
		}
	};
	return (
		<button
			type="button"
			onClick={handleToggle}
			className="flex items-center gap-3 cursor-pointer group"
			aria-pressed={!isMuted}
		>
			<span className="text-base font-mono font-bold text-neutral-300 select-none uppercase tracking-wide">
				Sound {isMuted ? "off" : "on"}
			</span>
			{/* iOS-style toggle switch */}
			<div
				className="relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-200 motion-reduce:transition-none"
				style={{
					backgroundColor: isMuted ? "rgb(82, 82, 82)" : "#22c55e", // neutral-600 when off, green-500 when on
				}}
			>
				<span
					className="inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-200 motion-reduce:transition-none ease-in-out shadow-sm"
					style={{
						transform: isMuted ? "translateX(3px)" : "translateX(21px)",
					}}
				/>
			</div>
		</button>
	);
}
