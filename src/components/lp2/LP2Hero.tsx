import { PageIntro, Action } from "../landing/MarketingPage";
export function LP2Hero() {
	return (
		<PageIntro
			label="TypeScript in production"
			title="Why Effect?"
			description="Effect gives your team typed errors, dependency injection, structured concurrency, and observability in one library."
			art="layers"
		>
			<Action href="https://effect.website/docs/getting-started/introduction">
				Get started
			</Action>
			<Action secondary href="https://effect.website/docs">
				Read the docs
			</Action>
		</PageIntro>
	);
}
