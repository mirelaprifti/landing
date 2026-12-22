import { useRef } from "react"
import { motion, useInView, useReducedMotion } from "motion/react"
import "./why-effect.css"

const features = [
  {
    title: "Dependency injection",
    benefit: "Check service dependencies across your app at compile time.",
    lines: ["M8 5H23C35 5 33 18 45 18", "M8 18H45", "M8 31H23C35 31 33 18 45 18", "M45 18H81"],
    points: [[8, 5], [8, 18], [8, 31], [45, 18], [81, 18]]
  },
  {
    title: "Typed errors",
    benefit: "Make expected failures explicit in the type system.",
    lines: ["M7 18H32C47 18 43 7 58 7H83", "M32 18C47 18 43 29 58 29H79", "M79 26L85 32M85 26L79 32"],
    points: [[7, 18], [83, 7]]
  },
  {
    title: "Structured concurrency",
    benefit: "Run tasks in parallel with automatic cancellation and cleanup.",
    lines: [6, 18, 30].map(y => `M5 18C23 18 16 ${y} 32 ${y}H58C74 ${y} 67 18 85 18`),
    points: [[5, 18], [85, 18]]
  },
  {
    title: "Scheduling",
    benefit: "Combine retry limits, backoff and recurring schedules.",
    lines: ["M4 28H86", ...[8, 18, 38, 78].map(x => `M${x} 28V9`)],
    points: [[8, 9], [18, 9], [38, 9], [78, 9]]
  },
  {
    title: "Built-in tracing",
    benefit: "Follow a request across asynchronous and concurrent tasks.",
    lines: ["M6 6H84", "M14 14H35", "M41 14H77", "M49 22H72", "M54 30H64"],
    points: [[6, 6], [84, 6]]
  },
  {
    title: "Unified schema",
    benefit: "Define types, validation and serialization in one schema.",
    lines: [0, 7, 14].map(y => `M45 ${3+y}L74 ${11+y}L45 ${19+y}L16 ${11+y}Z`),
    points: []
  }
] as const

const timing = { first: .25, interval: .65, stroke: 1.1 }
const ease = [.37, 0, .22, 1] as const

export function WhyEffect() {
  const panel = useRef<HTMLUListElement>(null)
  const visible = useInView(panel, { amount: .26, once: true })
  const reduced = useReducedMotion()
  const play = visible || !!reduced
  return (
    <section className="ef-why" aria-labelledby="why-title">
      <header className="ef-why-intro">
        <div className="ef-label">Why Effect</div>
        <h2 id="why-title">Keep complexity in&nbsp;check as you scale.</h2>
        <p>Effect makes dependency injection, concurrency, resource management, and observability into composable values that stay explicit as systems grow.</p>
      </header>
      <ul ref={panel} className="ef-benefits">
        {features.map(({ title, benefit, lines, points }, index) => (
          <li key={title}>
            <svg viewBox="0 0 90 36" aria-hidden="true">
              {lines.map((d, i) => (
                <g key={d}>
                  <path d={d} opacity=".26" />
                  <motion.path d={d} initial={false} animate={{ pathLength: play ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : timing.stroke, ease,
                      delay: reduced ? 0 : timing.first + index * timing.interval + i * .085 }} />
                </g>
              ))}
              {points.map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={y} r="2.5" />)}
            </svg>
            <h3>{title}</h3>
            <p>{benefit}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
