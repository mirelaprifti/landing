import type { APIRoute, GetStaticPaths } from "astro";
import guide from "../../../DESIGN.md?raw";
import tokens from "../../styles/effect-tokens.css?raw";

export const getStaticPaths: GetStaticPaths = () => [
	{ params: { file: "DESIGN.md" }, props: { source: guide } },
	{ params: { file: "effect-tokens.css" }, props: { source: tokens } },
];

export const GET: APIRoute = ({ params, props }) =>
	new Response(props.source, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Content-Disposition": `attachment; filename="${params.file}"`,
		},
	});
