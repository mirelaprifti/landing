import { useCallback, useEffect, useRef, useState } from "react";

interface TweetEmbedProps {
	tweetId: string;
	label: string;
}

declare global {
	interface Window {
		twttr?: {
			widgets: {
				createTweet: (
					id: string,
					el: HTMLElement,
					options?: Record<string, unknown>,
				) => Promise<HTMLElement | undefined>;
			};
			events: {
				bind: (event: string, callback: () => void) => void;
			};
		};
	}
}

function renderTweet(
	tweetId: string,
	container: HTMLElement,
): Promise<HTMLElement | undefined> | undefined {
	return window.twttr?.widgets.createTweet(tweetId, container, {
		theme: document.documentElement.classList.contains("dark")
			? "dark"
			: "light",
		dnt: true,
		align: "center",
	});
}

export function TweetEmbed({ tweetId, label }: TweetEmbedProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [loaded, setLoaded] = useState(false);

	const embedTweet = useCallback(async () => {
		const container = containerRef.current;
		if (!container) return;

		// Wait for twttr to be available
		if (!window.twttr?.widgets) {
			// Load script if needed
			if (!document.querySelector('script[src*="platform.twitter.com"]')) {
				const script = document.createElement("script");
				script.src = "https://platform.twitter.com/widgets.js";
				script.async = true;
				document.head.appendChild(script);
			}

			// Poll for twttr to become available
			await new Promise<void>((resolve, reject) => {
				let attempts = 0;
				const interval = setInterval(() => {
					if (window.twttr?.widgets) {
						clearInterval(interval);
						resolve();
					} else if (attempts > 50) {
						clearInterval(interval);
						reject(new Error("Twitter widgets failed to load"));
					}
					attempts++;
				}, 200);
			});
		}

		// Clear container before rendering
		container.innerHTML = "";

		const el = await renderTweet(tweetId, container);

		if (containerRef.current === container) setLoaded(Boolean(el));
	}, [tweetId]);

	useEffect(() => {
		const render = () => {
			setLoaded(false);
			// Keep the direct link usable while X loads or if the widget is blocked.
			embedTweet().catch(() => setLoaded(false));
		};
		render();
		const observer = new MutationObserver(render);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});
		return () => observer.disconnect();
	}, [embedTweet]);

	return (
		<div className="not-prose my-8">
			{!loaded && (
				<a
					href={`https://x.com/i/status/${tweetId}`}
					target="_blank"
					rel="noopener noreferrer"
					className="ef-panel flex items-center gap-2 px-4 py-3 text-sm"
				>
					<i className="ri-twitter-x-line" aria-hidden="true" />
					{label}
				</a>
			)}
			<div
				ref={containerRef}
				className={
					loaded
						? "flex justify-center"
						: "invisible flex h-0 justify-center overflow-hidden"
				}
			/>
		</div>
	);
}
