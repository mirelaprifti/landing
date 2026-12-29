import { Icon } from "@/components/ui/Icon";
const PAIN_POINTS = [
	{
		problem: "Try-catch blocks everywhere",
		description:
			"Your error handling is scattered across the codebase. Runtime crashes happen in production because errors slip through untracked.",
		solution: "Typed Errors",
		solutionDescription:
			"Every possible error is tracked in the type system. The compiler tells you what can fail and forces you to handle it.",
		icon: "circle-alert" as const,
	},
	{
		problem: "Dependency injection chaos",
		description:
			"Passing dependencies through constructors, using global singletons, or wrestling with DI frameworks that require decorators and reflection.",
		solution: "Built-in DI",
		solutionDescription:
			"Services are declared as types and provided at the edge. No decorators, no reflection, no magic — just types.",
		icon: "plug" as const,
	},
	{
		problem: "Promise nightmares",
		description:
			"Race conditions, unhandled rejections, and no way to cancel operations. Debugging async code feels like guessing.",
		solution: "Structured Concurrency",
		solutionDescription:
			"Fibers with automatic cleanup, cancellation propagation, and proper resource management. Async code that actually makes sense.",
		icon: "git-branch" as const,
	},
	{
		problem: "Untestable code",
		description:
			"Mocking requires patching modules, tests are brittle, and integration tests are slow because everything is tightly coupled.",
		solution: "Testable by Design",
		solutionDescription:
			"Swap implementations at test time without mocking libraries. Your code is naturally decoupled and easy to test.",
		icon: "flask" as const,
	},
	{
		problem: "Zero observability",
		description:
			"When production breaks, you're grepping logs hoping to find something useful. No tracing, no metrics, no context.",
		solution: "Built-in Tracing",
		solutionDescription:
			"OpenTelemetry-compatible tracing out of the box. See exactly what happened, with full context, without adding instrumentation code.",
		icon: "chart-line" as const,
	},
];

export function PainPointsSection() {
	return (
		<section className="relative w-full py-16 md:py-16">
			<div className="mx-auto w-full max-w-[73.75rem] px-4">
				{/* Header */}
				<div className="mb-10">
					<p className="mb-3 font-mono text-sm font-semibold tracking-wider text-zinc-600 dark:text-zinc-400 uppercase">
						Common Problems Effect Solves
					</p>
					<h2 className="leading-tighter max-w-2xl text-2xl font-semibold text-zinc-900 dark:text-white md:text-3xl">
						You've felt these pains. Here's how Effect fixes them.
					</h2>
				</div>

				{/* Pain points grid */}
				<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{PAIN_POINTS.map((item, index) => (
						<div
							key={index}
							className="group relative flex flex-col rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/30 p-6 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900/50"
						>
							{/* Icon */}
							<div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-zinc-100 dark:bg-zinc-800/50">
								<Icon
									name={item.icon}
									className="text-xl text-zinc-600 dark:text-zinc-400"
								/>
							</div>

							{/* Problem */}
							<h3 className="mb-2 text-base font-semibold text-red-400/80">
								{item.problem}
							</h3>
							<p className="mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
								{item.description}
							</p>

							{/* Divider */}
							<div className="my-4 h-px w-full bg-zinc-200 dark:bg-zinc-800" />

							{/* Solution */}
							<h4 className="mb-2 text-base font-semibold text-zinc-900 dark:text-white/80">
								{item.solution}
							</h4>
							<p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
								{item.solutionDescription}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
