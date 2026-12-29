import type { ReactNode } from "react";
import type { BlogPost } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { storyTitle } from "./blogIndex";
import "./blog-story.css";

export function Byline({
	post,
	compact = false,
	children,
}: {
	post: BlogPost;
	compact?: boolean;
	children?: ReactNode;
}) {
	return (
		<div className={compact ? "es-byline es-compact" : "es-byline"}>
			{post.authors.map((author) => (
				<a
					href={author.url}
					title={author.title}
					key={author.name}
					target="_blank"
					rel="noopener noreferrer"
				>
					{author.avatar && (
						<img
							src={getAssetPath(author.avatar)}
							width="32"
							height="32"
							alt=""
						/>
					)}
					{author.name}
				</a>
			))}
			<span className="es-date">
				<time
					dateTime={new Date(`${post.date} UTC`).toISOString().slice(0, 10)}
				>
					{post.date}
				</time>
				{post.readingTime && <span>{post.readingTime}</span>}
			</span>
			{children}
		</div>
	);
}

export function StoryIntro({
	post,
	href,
	children,
}: {
	post: BlogPost;
	href?: string;
	children?: ReactNode;
}) {
	const title = post.card?.title ?? storyTitle(post);
	return (
		<div className="es-intro">
			{href ? (
				<h2>
					<a className="eb-card-link" href={href}>
						{title}
					</a>
				</h2>
			) : (
				<h1>{title}</h1>
			)}
			<p>{post.card?.description ?? post.excerpt}</p>
			<Byline post={post}>{children}</Byline>
		</div>
	);
}
