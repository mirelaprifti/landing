import { getAssetPath } from "@/utils/assetPath"
import { HeroCommandPanel } from "./HeroCommandPanel"

const HERO_LOGOS: {
  name: string
  src: string
  h: string
  invert?: boolean
  /** Optical nudge in px — positive = down. Compensates for wordmarks that sit visually higher than their bounding box. */
  nudgeY?: number
}[] = [
  {
    name: "Cloudflare",
    src: "/assets/test-logos/Cloudflare_logo_horizontal_wht 1.png",
    h: "22px"
  },
  { name: "X", src: "/assets/test-logos/x-logo.svg", h: "20px", nudgeY: 2 },
  // Order: widest-recognized names first, Replit in the center slot; wide/
  // narrow pairs mirror around it, and on phones the first line wraps to
  // Cloudflare · X · Replit.
  {
    name: "Replit",
    src: "/assets/test-logos/replit - darkmode.svg",
    // The artboard includes the "p" descender: baseline sits ~5px above
    // the image bottom, so drop it onto the row's shared baseline.
    h: "20px",
    nudgeY: 4.7
  },
  {
    name: "T3 Chat",
    src: "/assets/test-logos/T3.svg",
    h: "16px"
  },
  // Wide icon+wordmark bookends the row, matching Cloudflare's weight.
  {
    name: "Atlassian",
    src: "/assets/test-logos/atlassian.svg",
    h: "15px"
  }
]

// The film's outer curves end at x = ±482 on a 1080 × 900 stage.
// Continue their horizontal tangents into the surrounding page.
function HeroLines() {
  const joinOpacity = 0.28
  return (
    <svg className="ef-lines" viewBox="-540 -450 1080 900" aria-hidden="true">
      <defs>
        <linearGradient id="ef-wing" gradientUnits="userSpaceOnUse" x1="482" x2="4120">
          <stop stopColor="currentColor" stopOpacity={joinOpacity} />
          <stop offset=".12" stopColor="currentColor" stopOpacity=".14" />
          <stop offset=".35" stopColor="currentColor" stopOpacity=".095" />
          <stop offset=".68" stopColor="currentColor" stopOpacity=".045" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ef-copy-wave" gradientUnits="userSpaceOnUse" x1="-1974" x2="-482">
          <stop stopColor="currentColor" stopOpacity=".19" />
          <stop offset=".13" stopColor="currentColor" stopOpacity=".065" />
          <stop offset=".36" stopColor="currentColor" stopOpacity=".105" />
          <stop offset=".65" stopColor="currentColor" stopOpacity=".125" />
          <stop offset="1" stopColor="currentColor" stopOpacity={joinOpacity} />
        </linearGradient>
        <linearGradient
          id="ef-rise"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1="-205"
          y2="-1350"
        >
          <stop stopColor="currentColor" stopOpacity={joinOpacity} />
          <stop offset=".47" stopColor="currentColor" stopOpacity=".085" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        {/* Five dot intervals between adjacent film anchors, on a fixed grid. */}
        <pattern id="ef-wave-dots" x="-5.2" y="-5.2" width="10.4" height="10.4" patternUnits="userSpaceOnUse">
          <circle cx="5.2" cy="5.2" r="2.35" fill="white" />
        </pattern>
        <mask id="ef-wave-screen" maskUnits="userSpaceOnUse" x="-5620" y="-1350" width="9750" height="1900">
          <rect x="-5620" y="-1350" width="9750" height="1900" fill="url(#ef-wave-dots)" />
        </mask>
      </defs>
      <g opacity=".18">
        <g id="ef-wave-paths">
          {Array.from({ length: 9 }, (_, i) => {
            const n = i - 4
            const y = n * 52
            // Match the film at ±482. The left tail meets the copy at -1974
            // on desktop and folds back to -482 in the stacked layout.
            const group = Math.floor(i / 3) - 1
            const lane = (i % 3) - 1
            type Section = "left-wing" | "copy-wave" | "wing"
            const curve = (section: Section) => {
              const left = section === "left-wing"
              const wave = (phase: number) => {
                const t = phase + (section === "wing" ? 0 : 0.85)
                // Keep path strings identical across server and browser math libraries.
                const drift = Number(Math.sin(t + n * 0.24).toFixed(6))
                const sway = Number(Math.cos(t + n * 0.18).toFixed(6))
                if (section === "copy-wave") {
                  const crest = group * 408 + lane * 34 + 25 * drift
                  const x = -1320 + 92 * sway - 32 * n
                  return `M-1974 ${y} C-1750 ${y} ${x - 250} ${crest} ${x} ${crest}
                    C${x + 310} ${crest} -755 ${y} -482 ${y}`.replace(/\s+/g, " ")
                }
                // Stagger the crests across the strands so they open like a fan.
                const x = left ? 1140 + n * 48 + 90 * sway : 880 - n * 32 + 48 * sway
                const crest = left
                  ? group * 241 + lane * 52 + 54 * drift - 44
                  : group * 247 + lane * 37 + 42 * drift + 38
                const waist = left ? 2050 : 1410
                const gather = left ? n * 21 + 75 - 55 * sway : n * 14 - 73 - 45 * sway
                const release = n * 81 + 52 * drift
                const end = left ? 3000 : 2380
                return `M482 ${y} C${left ? 716 : 615} ${y} ${x - (left ? 240 : 124)} ${crest} ${x} ${crest}
                  C${x + (left ? 320 : 205)} ${crest} ${waist - (left ? 380 : 230)} ${gather} ${waist} ${gather}
                  C${waist + 360} ${gather} ${end - 460} ${release} ${end} ${release}
                  C${end + 490} ${release} 3700 ${y} 4120 ${y}`.replace(/\s+/g, " ")
              }
              const initial = wave(0)
              return {
                className: `ef-tide ef-${section}`,
                stroke: section === "copy-wave" ? "url(#ef-copy-wave)" : "url(#ef-wing)",
                strokeOpacity: lane === 0 ? 1 : 0.86,
                d: initial,
                style: {
                  "--wave-a": `path("${initial}")`,
                  "--wave-b": `path("${wave(Math.PI / 2)}")`,
                  "--wave-c": `path("${wave(Math.PI)}")`,
                  "--wave-d": `path("${wave(3 * Math.PI / 2)}")`
                } as import("react").CSSProperties
              }
            }
            const bend = 554 + i * 49
            const rise = `M482 ${y} C${bend} ${y} ${bend} -315 ${bend} -457
              C${bend} -890 ${130 + i * 145} -830 ${130 + i * 100} -1350`
            return (
              <g key={i} className={i < 4 ? "ef-branch" : undefined}>
                {i < 4 &&
                  [-1, 1].map((side) => (
                    <path
                      className="ef-rise"
                      key={side}
                      transform={`scale(${side} 1)`}
                      d={rise}
                      stroke="url(#ef-rise)"
                    />
                  ))}
                <path {...curve("copy-wave")} />
                <path {...curve("wing")} />
                <path {...curve("left-wing")} transform="translate(-1492 0) scale(-1 1)" />
              </g>
            )
          })}
        </g>
      </g>
      <g mask="url(#ef-wave-screen)">
        <use href="#ef-wave-paths" strokeWidth="22" opacity=".22" />
        <use href="#ef-wave-paths" strokeWidth="10" opacity=".84" />
      </g>
    </svg>
  )
}

const film = getAssetPath("/assets/editorial/effect-halftone")

export function HeroSection() {
  return (
    <section className="ef-hero">
      <div className="ef-intro">
        <div className="ef-hero-copy">
          <a
            href="https://effect.website/blog/releases/effect/40"
            className="mb-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white hover:underline underline-offset-4"
          >
            Effect 4.0 core — Zero dependencies <span aria-hidden="true">→</span>
          </a>
          <h1>
            Reliable TypeScript
            <br />
            for the AI era
          </h1>
          <p className="text-pretty">Effect brings errors, dependencies, and concurrency into one programming model for both humans and AI agents.</p>
          <div className="ef-actions">
            <a className="ef-action" href={getAssetPath("/docs/onboarding")}>
              Get started <span aria-hidden="true">→</span>
            </a>
            <HeroCommandPanel />
          </div>
        </div>
        <div className="ef-hero-art">
          <HeroLines />
          <div
            className="ef-logo-loop"
            role="img"
            aria-label="Effect examples show database dependency injection, three concurrent tasks, resource management from open to close, observability through a checkout trace, a cached fallback on failure, a configuration error converted to a defect, two retries, one-second intervals, a counter increment, a task requiring no services, three layers combined, and a repeating heartbeat."
          >
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet={film + "-still.webp"} />
              <img src={film + "-start.webp"} alt="" width="900" height="750" />
            </picture>
            <video muted playsInline autoPlay loop width="900" height="750" aria-hidden="true">
              <source
                src={film + "-720.mp4"}
                type="video/mp4"
                media="(prefers-reduced-motion: no-preference) and (max-width: 900px)"
              />
              <source
                src={film + "-900.mp4"}
                type="video/mp4"
                media="(prefers-reduced-motion: no-preference)"
              />
            </video>
          </div>
        </div>
      </div>
      <div className="ef-trust">
        <span>In production at</span>
        <ul>
          {HERO_LOGOS.map((logo) => (
            <li key={logo.name}>
              <img
                src={getAssetPath(logo.src)}
                alt={logo.name}
                style={{
                  height: logo.h,
                  transform: logo.nudgeY
                    ? "translateY(" + logo.nudgeY + "px)"
                    : undefined
                }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
