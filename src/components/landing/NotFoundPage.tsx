import { MarketingPage, Action, PageIntro } from "./MarketingPage";
export function NotFoundPage() {
	return (
		<MarketingPage path="/404">
			<PageIntro
				label="Error 404"
				title="Page not found"
				description="The page you’re looking for may have moved."
				art="mark"
			>
				<Action href="/">Back home</Action>
				<Action secondary href="https://effect.website/docs/">
					Read the docs
				</Action>
			</PageIntro>
		</MarketingPage>
	);
}
