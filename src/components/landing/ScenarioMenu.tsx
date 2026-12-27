import {
	Check,
	ChevronDown,
	MailCheck,
	MailWarning,
	UsersRound,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Invite } from "../../lib/invite/contract";

type Scenario = Invite["scenario"];
const scenarios = {
	outage: { label: "Email outage", icon: MailWarning },
	full: { label: "Workspace full", icon: UsersRound },
	normal: { label: "No issues", icon: MailCheck },
} satisfies Record<Scenario, { label: string; icon: typeof MailCheck }>;
const options = Object.keys(scenarios) as Scenario[];

export function ScenarioMenu({
	value,
	disabled,
	onChange,
}: {
	value: Scenario;
	disabled: boolean;
	onChange: (value: Scenario) => void;
}) {
	const id = useId();
	const [open, setOpen] = useState(false);
	const trigger = useRef<HTMLButtonElement>(null);
	const menu = useRef<HTMLDivElement>(null);
	const quiet = useReducedMotion();
	const { label, icon: Icon } = scenarios[value];

	function dismiss() {
		setOpen(false);
		trigger.current?.focus({ preventScroll: true });
	}

	useLayoutEffect(() => {
		const button = trigger.current;
		const panel = menu.current;
		if (!open || !button || !panel) return;
		function outside(event: Event) {
			const target = event.target as Node;
			if (!button?.contains(target) && !panel?.contains(target)) setOpen(false);
		}
		const place = () => {
			const rect = button.getBoundingClientRect();
			const below = window.innerHeight - rect.bottom - 12;
			const above = rect.top - 76;
			const up = below < panel.scrollHeight + 2 && above > below;
			panel.toggleAttribute("data-above", up);
			panel.style.maxHeight = `${Math.max(0, up ? above : below)}px`;
		};
		place();
		panel
			.querySelector<HTMLButtonElement>('[aria-checked="true"]')
			?.focus({ preventScroll: true });
		window.addEventListener("resize", place);
		document.addEventListener("pointerdown", outside);
		document.addEventListener("focusin", outside);
		return () => {
			window.removeEventListener("resize", place);
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("focusin", outside);
		};
	}, [open]);

	return (
		<div className="ef-scenario">
			<span className="ef-scenario-label">Scenario</span>
			<div className="ef-scenario-picker">
				<button
					type="button"
					className="ef-scenario-trigger"
					ref={trigger}
					disabled={disabled}
					aria-label={`Scenario, ${label}`}
					aria-haspopup="menu"
					aria-controls={open ? id : undefined}
					aria-expanded={open}
					onClick={() => setOpen(!open)}
					onKeyDown={(event) => {
						if (event.key === "ArrowDown" || event.key === "ArrowUp") {
							event.preventDefault();
							setOpen(true);
						}
					}}
				>
					<Icon
						className="ef-scenario-symbol"
						size={15}
						strokeWidth={1.7}
						aria-hidden="true"
					/>
					{label}
					<ChevronDown
						className="ef-scenario-chevron"
						size={14}
						aria-hidden="true"
					/>
				</button>
				{open && (
					<motion.div
						id={id}
						ref={menu}
						role="menu"
						aria-label="Scenario"
						className="ef-scenario-options"
						initial={quiet ? false : { opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.14, ease: "easeOut" }}
					>
						{options.map((key, index) => {
							const { label, icon: OptionIcon } = scenarios[key];
							return (
								<button
									key={key}
									type="button"
									className="ef-scenario-option"
									role="menuitemradio"
									aria-checked={key === value}
									tabIndex={-1}
									onClick={() => {
										dismiss();
										if (key !== value) onChange(key);
									}}
									onKeyDown={(event) => {
										if (event.key === "Tab") {
											setOpen(false);
											return;
										}
										if (event.key === "Escape") {
											event.preventDefault();
											dismiss();
											return;
										}
										const next = {
											ArrowDown: index + 1,
											ArrowUp: index - 1,
											Home: 0,
											End: -1,
										}[event.key];
										if (next === undefined) return;
										event.preventDefault();
										const buttons = menu.current?.querySelectorAll("button");
										buttons?.[(next + options.length) % options.length].focus({
											preventScroll: true,
										});
									}}
								>
									<OptionIcon
										className="ef-scenario-symbol"
										size={16}
										strokeWidth={1.7}
										aria-hidden="true"
									/>
									{label}
									{key === value && (
										<Check
											className="ef-scenario-check"
											size={15}
											aria-hidden="true"
										/>
									)}
								</button>
							);
						})}
					</motion.div>
				)}
			</div>
		</div>
	);
}
