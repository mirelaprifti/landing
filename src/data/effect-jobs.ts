export type Job = {
	id: string;
	company: string;
	role: string;
	location?: string;
	type?: string;
	url: string;
	note?: string;
	/** Local asset path or a logo from the Effect website repository. */
	logo?: string;
	logoMono?: boolean;
	/** Set the logo on a white tile — for wordmarks that need a backing to read. */
	logoBg?: boolean;
	/** Free-form pay range, e.g. "$150K – $200K" or "€80K – €120K" */
	payRange?: string;
	/** 1–2 sentence summary of the JOB POSTING — what the role entails day-to-day. Not a company blurb. */
	description?: string;
};

export type LogoCompany = {
	name: string;
	logo: string;
	url?: string;
	/** Optional height override as a CSS length (e.g. "16px"). Defaults to 20px. */
	h?: string;
	/** Force the logo to render as white via CSS filter (useful for colored raster logos). */
	invert?: boolean;
};

export const SUBMIT_URLS = {
	postJob:
		"https://github.com/effect-ts/website/issues/new?template=post-a-job.yml",
	addDeveloper:
		"https://github.com/mirelaprifti/effect-jobs/issues/new?template=add-yourself.yaml",
	discord: "https://discord.gg/effect-ts",
	repo: "https://github.com/mirelaprifti/effect-jobs",
};

/** Offline snapshot. Matching listings also use the local artwork and summaries. */
export const JOBS: Job[] = [
	{
		id: "lamatic",
		company: "Lamatic",
		role: "Senior Platform Engineer - Runtime & Infrastructure",
		location: "Remote",
		url: "https://lamatic.ai/company/career#role-senior-platform-engineer",
		logo: "/assets/effect-jobs-logos/lamatic.svg",
		description:
			"Build the edge runtime, container platform, and data layer for Lamatic workflows.",
	},
	{
		id: "aware",
		company: "Aware",
		role: "Effect Engineer",
		location: "Brussels, Belgium · Hybrid",
		type: "Freelance",
		url: "https://discord.com/channels/795981131316985866/796153351372275743/1568638533328044186",
		note: "Posted on Discord #job-board",
		logo: "/assets/effect-jobs-logos/aware.png",
	},
	{
		id: "freckle-io",
		company: "Freckle.io",
		role: "Platform Engineer",
		location: "San Francisco · Relocation required",
		url: "https://discord.com/channels/795981131316985866/796153351372275743/1565422706885787740",
		note: "Posted on Discord #job-board",
		logo: "/assets/effect-jobs-logos/freckle-icon.png",
		description:
			"Platform engineering on a workflow and orchestration engine around GTM.",
	},
	{
		id: "warp",
		company: "Warp",
		logoMono: true,
		role: "Effect Engineers",
		location: "NYC",
		url: "https://x.com/wyatt_sg/status/2109865876514324939",
		note: "Posted on X",
		logo: "/assets/effect-jobs-logos/warp-icon.svg",
		description: "Help build out a platform for other engineers to build with.",
	},
	{
		id: "evalucar",
		company: "Evalucar",
		role: "Hands-on Tech Lead",
		location: "Remote · France preferred",
		url: "https://discord.com/channels/795981131316985866/796153351372275743/1541849283391787109",
		note: "Posted on Discord #job-board",
		logo: "/assets/effect-jobs-logos/evalucar.svg",
		description: "Be the one bringing Effect into production.",
	},
	{
		id: "springbird",
		company: "Springbird",
		role: "Software Engineer",
		location: "Remote · US preferred",
		url: "https://discord.com/channels/795981131316985866/796153351372275743/1542265726218403861",
		note: "Posted on Discord #job-board",
		logo: "/assets/effect-jobs-logos/springbird.svg",
		description:
			"Own real pieces of the early-career and employee experience space.",
	},
	{
		id: "superwall",
		company: "Superwall",
		role: "Support Engineer",
		location: "Remote · US timezone preferred",
		url: "https://x.com/Superwall/status/2086887014146982143",
		note: "Posted on X",
		logo: "/assets/effect-jobs-logos/sw-icon.png",
		payRange: "$130K/Yr",
	},
	{
		id: "medblocks",
		company: "Medblocks",
		role: "Full Stack Developer",
		location: "Arekere Gate, Bangalore, India",
		url: "https://medblocks.com/jobs/full-stack-developer",
		logo: "/assets/effect-jobs-logos/medblocks_logo.jpeg",
	},
	{
		id: "datapizza",
		company: "Datapizza",
		role: "Software Engineer",
		location: "Milan, Italy",
		url: "https://discord.com/channels/795981131316985866/796153351372275743/1529802533521064062",
		note: "Posted on Discord #job-board",
		logo: "/assets/effect-jobs-logos/datapizza-favicon.svg",
		description: "Join the first AI Deployment company in Italy.",
	},
	{
		id: "openrouter",
		company: "OpenRouter",
		role: "Effect Engineers",
		location: "New York, USA",
		url: "https://x.com/louis_g_v/status/2067841625418588233",
		note: "Posted on X",
		logo: "/assets/effect-jobs-logos/openrouter-favicon.svg",
		description:
			"Help build the unified interface for LLMs, processing trillions of tokens weekly.",
	},
	{
		id: "syntwin",
		company: "SynTwin",
		role: "Product Engineer",
		location: "Munich, Germany",
		url: "https://syntwin.ai/careers/product-engineer",
		logo: "/assets/effect-jobs-logos/syntwyn-logo.jpg",
		payRange: "€90K – €120K depending on seniority",
		description:
			"Build digital twins of top performers that run personalised 1:1 conversations at scale.",
	},
	{
		id: "phosphor",
		company: "PhosPhor",
		role: "Engineers with Effect experience",
		location: "Remote · NYC",
		url: "https://phosphor.co/",
		logo: "/assets/effect-jobs-logos/phosphor-icon.png",
		description:
			"Building non-dilutive growth engines for industrial and climate technology companies.",
	},
	{
		id: "tranched",
		company: "Tranched",
		role: "Full-stack Engineer — Web3",
		location: "Paris · London · Amsterdam",
		url: "https://tranched.fi/careers/fullstack-developer-web3",
		logo: "/assets/effect-jobs-logos/tranched.png",
		description:
			"Automating the structuring and management of complex securitisation transactions.",
	},
];

/**
 * Companies that have posted Effect jobs — current openings and past hires.
 * Drop logos into `public/assets/jobs-logos/` and add an entry here.
 */
export const LOGO_COMPANIES: LogoCompany[] = [
	{
		name: "MasterClass",
		logo: "/assets/quotes-logos/masterclass-noM.svg",
		h: "16px",
	},
	{
		name: "Vercel",
		logo: "/assets/quotes-logos/vercel-logotype-dark.svg",
	},
	{
		name: "Spiko",
		logo: "/assets/quotes-logos/spiko-logo.svg",
	},
	{
		name: "Rogo",
		logo: "/assets/effect-jobs-logos/rogo-wordmark.svg",
		url: "https://rogo.com/",
	},
	{
		name: "Embedded Insurance",
		logo: "/assets/effect-jobs-logos/embedded-insurance-logo.svg",
	},
	{
		name: "Inato",
		logo: "/assets/effect-jobs-logos/inato.png",
	},
	{
		name: "Interfere",
		logo: "/assets/effect-jobs-logos/intefere-white.svg",
		h: "16px",
	},
	{
		name: "Manage Space",
		logo: "/assets/effect-jobs-logos/manage-space.svg",
		h: "10px",
	},
	{
		name: "Platonic Systems",
		logo: "/assets/effect-jobs-logos/platonic-systems.svg",
		h: "16px",
	},
	{
		name: "Precurion",
		logo: "/assets/effect-jobs-logos/precurion.png",
		h: "16px",
	},
	{
		name: "Globe Commerce",
		logo: "/assets/effect-jobs-logos/globe-commerce.png",
	},
	{
		name: "Warp",
		logo: "/assets/effect-jobs-logos/warp.svg",
	},
	{
		name: "Samsung Food",
		logo: "/assets/effect-jobs-logos/samsung-food.svg",
		h: "16px",
	},
	{
		name: "Tenzir",
		logo: "/assets/effect-jobs-logos/tenzir.svg",
		h: "16px",
	},
	{
		name: "Acemate",
		logo: "/assets/effect-jobs-logos/acemate.png",
		h: "16px",
		invert: true,
	},
	{
		name: "Wander",
		logo: "/assets/effect-jobs-logos/wander.svg",
	},
	{
		name: "Introw",
		logo: "/assets/effect-jobs-logos/introw.svg",
		h: "16px",
	},
	{
		name: "Magentus",
		logo: "/assets/effect-jobs-logos/magentus 1.svg",
		h: "16px",
	},
];
