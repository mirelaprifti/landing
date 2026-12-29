import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface SegmentedControlProps<T extends string | number> {
	value: T;
	onChange: (value: T) => void;
	options: ReadonlyArray<T>;
	className?: string;
	disabled?: boolean;
	backgroundClassName?: string;
	buttonClassName?: string;
}

export function SegmentedControl<T extends string | number>({
	backgroundClassName = "bg-blue-600",
	buttonClassName = "",
	className = "",
	disabled = false,
	onChange,
	options,
	value,
}: SegmentedControlProps<T>) {
	const reduced = useReducedMotion();
	const containerRef = useRef<HTMLDivElement>(null);
	const buttonRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
	const [indicatorStyle, setIndicatorStyle] = useState({
		left: 0,
		width: 0,
	});

	// Update indicator position when value changes
	useEffect(() => {
		const activeButton = buttonRefs.current.get(value);
		const container = containerRef.current;

		if (!activeButton || !container) return;
		const measure = () => {
			const containerRect = container.getBoundingClientRect();
			const buttonRect = activeButton.getBoundingClientRect();

			const left = buttonRect.left - containerRect.left;
			const width = buttonRect.width;

			setIndicatorStyle((prev) =>
				prev.left === left && prev.width === width ? prev : { left, width },
			);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(container);
		for (const option of options) {
			const button = buttonRefs.current.get(option);
			if (button) observer.observe(button);
		}
		return () => observer.disconnect();
	}, [value, options]);

	// Set button ref
	const setButtonRef = (option: T) => (el: HTMLButtonElement | null) => {
		if (el) {
			buttonRefs.current.set(option, el);
		} else {
			buttonRefs.current.delete(option);
		}
	};

	return (
		<div
			ref={containerRef}
			className={`relative flex items-center bg-zinc-900 rounded-lg p-1 border border-zinc-700 ${className}`}
		>
			{options.map((option) => (
				<button
					type="button"
					key={option}
					ref={setButtonRef(option)}
					onClick={() => !disabled && onChange(option)}
					disabled={disabled}
					aria-pressed={option === value}
					className={`
            relative z-10 px-3 py-1.5 text-sm font-mono rounded-md transition-colors duration-200 flex-1 text-center cursor-pointer
            ${
							value === option
								? "text-white font-medium"
								: "text-neutral-400 hover:text-neutral-300"
						}
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
            ${buttonClassName}
          `}
				>
					{option}
				</button>
			))}
			<motion.div
				className={`absolute top-1 bottom-1 rounded-md shadow-md ${backgroundClassName}`}
				initial={false}
				animate={{
					left: indicatorStyle.left,
					width: indicatorStyle.width,
				}}
				transition={
					reduced
						? { duration: 0 }
						: {
								type: "spring",
								visualDuration: 0.3,
								bounce: 0.0,
							}
				}
				style={{ zIndex: 0 }}
			/>
		</div>
	);
}
