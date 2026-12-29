import type { APIRoute, GetStaticPaths } from "astro";
import { cards, type Card } from "../../og/cards";
import { generateOgImage } from "../../og/og-image";

export const getStaticPaths: GetStaticPaths = () =>
	Array.from(cards, ([slug, card]) => ({ params: { slug }, props: { card } }));

export const GET: APIRoute = ({ props }) =>
	new Response(generateOgImage(props.card as Card), {
		headers: {
			"Content-Type": "image/png",
			"Cache-Control": import.meta.env.DEV
				? "no-store"
				: "public, max-age=3600",
		},
	});
