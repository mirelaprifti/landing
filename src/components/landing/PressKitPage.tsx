import { MarketingPage, PageIntro } from "./MarketingPage";
import { Icon } from "@/components/ui/Icon";
import { getAssetPath } from "../../utils/assetPath";

const COMBINATION_MARK = {
	name: "Combination mark",
	description: "The primary way we show the Effect brand.",
	files: {
		svg: {
			black: "effect-logo/Combination mark/SVG/effect-logo-black.svg",
			white: "effect-logo/Combination mark/SVG/effect-logo-white.svg",
		},
		png: {
			black: "effect-logo/Combination mark/PNG/effect-logo-black.png",
			white: "effect-logo/Combination mark/PNG/effect-logo-white.png",
		},
	},
};

const LOGO_SYMBOL = {
	name: "Logo symbol",
	description: "Used when there is not enough space for the combination mark.",
	files: {
		svg: {
			black: "effect-logo/Logo symbol/SVG/effect-logomark-black.svg",
			white: "effect-logo/Logo symbol/SVG/effect-logomark-white.svg",
		},
		png: {
			black: "effect-logo/Logo symbol/PNG/effect-logomark-black.png",
			white: "effect-logo/Logo symbol/PNG/effect-logomark-white.png",
		},
	},
};

function DownloadLink({ href, label }: { href: string; label: string }) {
	const handleDownload = () => {
		const link = document.createElement("a");
		link.href = href;
		link.download = href.split("/").pop() || label;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	return (
		<button
			type="button"
			onClick={handleDownload}
			className="cursor-pointer text-sm text-zinc-900 underline transition-colors hover:no-underline dark:text-white"
		>
			{label}
		</button>
	);
}

export function PressKitPage() {
	return (
		<MarketingPage path="/brand-assets">
			<PageIntro
				label="Brand assets"
				title="Effect logo guidelines"
				description="Download the official Effect marks for presentations, articles, and other media."
				art="mark"
			></PageIntro>
			{/* Logos Section - Two columns */}
			<section className="py-8">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<div className="pt-4">
						<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
							{/* Combination Mark */}
							<div>
								<h2 className="leading-tighter mb-4 font-mono text-sm tracking-wide text-zinc-600 uppercase dark:text-zinc-400">
									{COMBINATION_MARK.name}
								</h2>

								{/* Logo Preview */}
								<div className="mb-2 flex items-center justify-start py-6">
									<img
										src={getAssetPath(
											`/assets/${COMBINATION_MARK.files.svg.black}`,
										)}
										alt="Effect combination mark"
										className="h-14 w-auto dark:invert"
									/>
								</div>

								<p className="mb-4 text-base text-zinc-600 dark:text-zinc-400">
									{COMBINATION_MARK.description}
								</p>

								{/* Download Links */}
								<div className="flex items-center gap-2">
									<Icon
										name="download"
										className="text-base text-zinc-600 dark:text-zinc-400"
									/>
									<span className="text-sm text-zinc-600 dark:text-zinc-400">
										Download:
									</span>
									<DownloadLink
										href={getAssetPath(
											`/assets/${COMBINATION_MARK.files.png.black}`,
										)}
										label="PNG"
									/>
									<DownloadLink
										href={getAssetPath(
											`/assets/${COMBINATION_MARK.files.svg.black}`,
										)}
										label="SVG"
									/>
								</div>
							</div>

							{/* Logo Symbol */}
							<div>
								<h2 className="leading-tighter mb-4 font-mono text-sm tracking-wide text-zinc-600 uppercase dark:text-zinc-400">
									{LOGO_SYMBOL.name}
								</h2>

								{/* Logo Preview */}
								<div className="mb-2 flex items-center justify-start py-6">
									<img
										src={getAssetPath(`/assets/${LOGO_SYMBOL.files.svg.black}`)}
										alt="Effect logo symbol"
										className="h-14 w-auto dark:invert"
									/>
								</div>

								<p className="mb-4 text-base text-zinc-600 dark:text-zinc-400">
									{LOGO_SYMBOL.description}
								</p>

								{/* Download Links */}
								<div className="flex items-center gap-2">
									<Icon
										name="download"
										className="text-base text-zinc-600 dark:text-zinc-400"
									/>
									<span className="text-sm text-zinc-600 dark:text-zinc-400">
										Download:
									</span>
									<DownloadLink
										href={getAssetPath(
											`/assets/${LOGO_SYMBOL.files.png.black}`,
										)}
										label="PNG"
									/>
									<DownloadLink
										href={getAssetPath(
											`/assets/${LOGO_SYMBOL.files.svg.black}`,
										)}
										label="SVG"
									/>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Ground Rules Section */}
			<section className="pt-12">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<div className="pt-4">
						<h2 className="leading-tighter mb-8 font-mono text-sm tracking-wide text-zinc-600 uppercase dark:text-zinc-400">
							Ground rules
						</h2>

						{/* Do's - 3 column grid */}
						<div className="mb-24 grid grid-cols-1 gap-4 md:grid-cols-3">
							{/* Use white on dark */}
							<div className="flex flex-col gap-3">
								<div className="flex h-52 items-center justify-center border border-zinc-300/75 bg-zinc-950 dark:border-zinc-700/75">
									<img
										src={getAssetPath(`/assets/${LOGO_SYMBOL.files.svg.white}`)}
										alt="White logo on dark"
										className="h-24 w-auto"
									/>
								</div>
								<span className="text-base text-zinc-600 dark:text-zinc-400">
									Use the white logo on a dark background.
								</span>
							</div>

							{/* Use black on light */}
							<div className="flex flex-col gap-3">
								<div className="flex h-52 items-center justify-center border border-zinc-300 bg-white">
									<img
										src={getAssetPath(`/assets/${LOGO_SYMBOL.files.svg.black}`)}
										alt="Black logo on light"
										className="h-24 w-auto"
									/>
								</div>
								<span className="text-base text-zinc-600 dark:text-zinc-400">
									Use the black logo on a light background.
								</span>
							</div>

							{/* Can use on image */}
							<div className="flex flex-col gap-3">
								<div
									className="relative flex h-52 items-center justify-center overflow-hidden border border-zinc-200 dark:border-zinc-800"
									style={{
										background:
											"linear-gradient(135deg, rgba(59, 130, 246, 0.25) 0%, rgba(99, 102, 241, 0.35) 100%)",
									}}
								>
									{/* Abstract shapes */}
									<div
										className="absolute -top-8 -right-8 h-32 w-32 rounded-full opacity-30"
										style={{
											background:
												"radial-gradient(circle, rgba(139, 92, 246, 0.6) 0%, transparent 70%)",
										}}
									/>
									<div
										className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full opacity-25"
										style={{
											background:
												"radial-gradient(circle, rgba(59, 130, 246, 0.7) 0%, transparent 70%)",
										}}
									/>
									<div
										className="absolute top-1/2 left-1/4 h-24 w-24 rounded-full opacity-20"
										style={{
											background:
												"radial-gradient(circle, rgba(16, 185, 129, 0.6) 0%, transparent 70%)",
										}}
									/>
									<img
										src={getAssetPath(`/assets/${LOGO_SYMBOL.files.svg.white}`)}
										alt="Logo on image"
										className="relative z-10 h-24 w-auto"
									/>
								</div>
								<span className="text-base leading-tight text-zinc-600 dark:text-zinc-400">
									Use a gradient or image background, as long as the logo is
									clearly visible and legible.
								</span>
							</div>
						</div>

						{/* Don'ts - 2x2 grid */}
						<div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-6 md:gap-y-16">
							{/* Don't change colors */}
							<div className="flex flex-col gap-3">
								<div className="flex h-52 items-center justify-center gap-16 border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Black logo correct"
											className="h-20 w-auto"
										/>
										<Icon
											name="circle-check"
											className="absolute -right-4 -bottom-4 text-lg text-green-500"
										/>
									</div>
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Colored logo wrong"
											className="h-20 w-auto"
											style={{
												filter:
													"brightness(0) saturate(100%) invert(45%) sepia(95%) saturate(1000%) hue-rotate(220deg)",
											}}
										/>
										<Icon
											name="circle-x"
											className="absolute -right-4 -bottom-4 text-lg text-red-500"
										/>
									</div>
								</div>
								<span className="text-base text-zinc-600 dark:text-zinc-400">
									Do not make the logo any color other than black or white.
								</span>
							</div>

							{/* Don't stretch */}
							<div className="mb-4 flex flex-col gap-3">
								<div className="flex h-52 items-center justify-center gap-20 border border-zinc-200 bg-zinc-950 dark:border-zinc-800 px-8">
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Normal logo"
											className="h-20 w-auto"
										/>
										<Icon
											name="circle-check"
											className="absolute -right-4 -bottom-4 text-lg text-green-500"
										/>
									</div>
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Stretched logo wrong"
											className="h-20 w-auto"
											style={{ transform: "scaleX(1.4)" }}
										/>
										<Icon
											name="circle-x"
											className="absolute -right-4 -bottom-4 text-lg text-red-500"
										/>
									</div>
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Squished logo wrong"
											className="h-20 w-auto"
											style={{ transform: "scaleY(1.4)" }}
										/>
										<Icon
											name="circle-x"
											className="absolute -right-4 -bottom-4 text-lg text-red-500"
										/>
									</div>
								</div>
								<span className="text-base text-zinc-600 dark:text-zinc-400">
									Do not shrink or stretch the logo. Be sure to maintain the
									proportions.
								</span>
							</div>

							{/* Don't add shadows */}
							<div className="flex flex-col gap-3">
								<div className="flex h-52 items-center justify-center gap-16 border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Normal logo"
											className="h-20 w-auto"
										/>
										<Icon
											name="circle-check"
											className="absolute -right-4 -bottom-4 text-lg text-green-500"
										/>
									</div>
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Shadow logo wrong"
											className="h-20 w-auto"
											style={{
												filter: "drop-shadow(4px 4px 8px rgba(0,0,0,0.4))",
											}}
										/>
										<Icon
											name="circle-x"
											className="absolute -right-4 -bottom-4 text-lg text-red-500"
										/>
									</div>
								</div>
								<span className="text-base text-zinc-600 dark:text-zinc-400">
									Do not place drop shadows.
								</span>
							</div>

							{/* Don't rotate */}
							<div className="flex flex-col gap-3">
								<div className="flex h-52 items-center justify-center gap-16 border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Normal logo"
											className="h-20 w-auto"
										/>
										<Icon
											name="circle-check"
											className="absolute -right-4 -bottom-4 text-lg text-green-500"
										/>
									</div>
									<div className="relative">
										<img
											src={getAssetPath(
												`/assets/${LOGO_SYMBOL.files.svg.white}`,
											)}
											alt="Rotated logo wrong"
											className="h-20 w-auto"
											style={{ transform: "rotate(15deg)" }}
										/>
										<Icon
											name="circle-x"
											className="absolute -right-4 -bottom-4 text-lg text-red-500"
										/>
									</div>
								</div>
								<span className="text-base text-zinc-600 dark:text-zinc-400">
									Do not rotate the logo.
								</span>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Clear Space & Minimum Size Section */}
			<section className="border-b border-zinc-200 pb-12 dark:border-zinc-800">
				<div className="mx-auto w-full max-w-[73.75rem] px-4">
					<div className="py-16">
						<div className="grid grid-cols-1 gap-8 md:grid-cols-2">
							{/* Clear Space */}
							<div>
								<h2 className="leading-tighter mb-8 font-mono text-sm tracking-wide text-zinc-600 uppercase dark:text-zinc-400">
									Clear space
								</h2>
								<div className="flex flex-col gap-3">
									<div className="flex h-52 items-center justify-center gap-12 border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
										{/* Logo symbol with padding visualization */}
										<div
											className="relative p-4"
											style={{
												backgroundImage: `repeating-linear-gradient(
                            45deg,
                            transparent,
                            transparent 3px,
                            rgba(113, 113, 122, 0.15) 3px,
                            rgba(113, 113, 122, 0.15) 3.5px
                          )`,
												backgroundColor: "rgba(113, 113, 122, 0.15)",
											}}
										>
											<div className="bg-zinc-900/30">
												<img
													src={getAssetPath(
														`/assets/${LOGO_SYMBOL.files.svg.white}`,
													)}
													alt="Logo symbol with clear space"
													className="h-10 w-auto"
												/>
											</div>
										</div>
										{/* Combination mark with padding visualization */}
										<div
											className="relative p-5"
											style={{
												backgroundImage: `repeating-linear-gradient(
                            45deg,
                            transparent,
                            transparent 3px,
                            rgba(113, 113, 122, 0.15) 4px,
                            rgba(113, 113, 122, 0.15) 4px
                          )`,
												backgroundColor: "rgba(113, 113, 122, 0.15)",
											}}
										>
											<div className="bg-zinc-900/30">
												<img
													src={getAssetPath(
														`/assets/${COMBINATION_MARK.files.svg.white}`,
													)}
													alt="Combination mark with clear space"
													className="h-10 w-auto"
												/>
											</div>
										</div>
									</div>
									<span className="text-base text-zinc-600 dark:text-zinc-400">
										Maintain clear space of at least 50% of the logo height on
										all sides.
									</span>
								</div>
							</div>

							{/* Minimum Size */}
							<div>
								<h2 className="leading-tighter mb-8 font-mono text-sm tracking-wide text-zinc-600 uppercase dark:text-zinc-400">
									Minimum size
								</h2>
								<div className="flex flex-col gap-3">
									<div className="flex h-52 items-center justify-center gap-16 border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
										{/* Logo symbol minimum */}
										<div className="flex flex-col items-center gap-2 py-4">
											<img
												src={getAssetPath(
													`/assets/${LOGO_SYMBOL.files.svg.white}`,
												)}
												alt="Logo symbol minimum size"
												className="h-6 w-auto"
											/>
											<span className="mb-[-1] font-mono text-xs text-zinc-400">
												24px height
											</span>
										</div>
										{/* Combination mark minimum */}
										<div className="flex flex-col items-center gap-2">
											<img
												src={getAssetPath(
													`/assets/${COMBINATION_MARK.files.svg.white}`,
												)}
												alt="Combination mark minimum size"
												className="h-6 w-auto"
											/>
											<span className="mb-[-1] font-mono text-xs text-zinc-400">
												24px height
											</span>
										</div>
									</div>
									<span className="text-base text-zinc-600 dark:text-zinc-400">
										To ensure legibility, never scale the logo below the minimum
										size above.
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</MarketingPage>
	);
}
