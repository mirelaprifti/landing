import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages serves static files only. Dev and Vercel can stream the API.
const serveInvites = !import.meta.env.PROD || process.env.VERCEL === "1";

export default defineConfig({
	site: "https://mirelaprifti.github.io",
	base: import.meta.env.PROD ? "/landing" : "/",
	output: "static",
	integrations: [
		{
			name: "invite-demo",
			hooks: {
				"astro:config:setup"({ injectRoute }) {
					if (serveInvites) injectRoute({
						pattern: "/api/invite",
						entrypoint: "./src/lib/invite/endpoint.ts",
						prerender: false,
					});
				},
			},
		},
		react({
			include: ["**/react/*", "**/components/**/*", "**/examples/**/*"],
		}),
	],
	adapter: vercel(),
	image: {
		remotePatterns: [
			{ protocol: "https", hostname: "pbs.twimg.com" },
			{ protocol: "https", hostname: "i.pravatar.cc" },
			{ protocol: "https", hostname: "avatars.githubusercontent.com" },
			{ protocol: "https", hostname: "cdn.discordapp.com" },
		],
	},
	redirects: {
		"/events/effect-days": "/effect-days",
		"/events/effect-days/about-livorno": "/effect-days/about-livorno",
		"/events/effect-days/refund-policy": "/effect-days/refund-policy",
		"/effect-talks": "/community-hub",
		"/spread-the-effect": "/community-hub",
	},
	vite: {
		optimizeDeps: { exclude: ["@resvg/resvg-js"] },
		define: { "import.meta.env.INVITE_API": JSON.stringify(serveInvites) },
		plugins: [tailwindcss()],
		resolve: {
			alias: {
				"@": "/src",
			},
		},
		ssr: {
			noExternal: ["effect", "motion"],
		},
	},
});
