import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { getAssetPath } from "@/utils/assetPath";

const mark = getAssetPath("/assets/effect-logo/Logo symbol/SVG/effect-logomark-black.svg");

// A single lattice runs through the mark and the surrounding isometric planes.
function ClosingMark() {
  const reduced = useReducedMotion();
  return (
    <svg className="ef-closing-art" viewBox="-360 -180 720 360" aria-hidden="true">
      <defs>
        <pattern id="ef-print" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="2.05" fill="currentColor" />
        </pattern>
        <pattern id="ef-screen" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r=".82" fill="currentColor" />
        </pattern>
        <mask id="ef-symbol" maskUnits="userSpaceOnUse" x="-112" y="-112" width="224" height="224" style={{ maskType: "alpha" }}>
          <image href={mark} x="-112" y="-112" width="224" height="224" />
        </mask>
        <linearGradient id="ef-layer-ink" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="white" stopOpacity=".05" />
          <stop offset=".45" stopColor="white" stopOpacity=".85" />
          <stop offset="1" stopColor="white" stopOpacity=".2" />
        </linearGradient>
        <mask id="ef-planes" maskUnits="userSpaceOnUse" x="-540" y="-240" width="1080" height="480">
          {[-54, 0, 54].map((y) => (
            <path key={y} transform={`translate(0 ${y})`}
              d="M-490 -178 L0 96 L490 -178 V-142 L0 132 L-490 -142 Z"
              fill="url(#ef-layer-ink)" />
          ))}
        </mask>
      </defs>
      <rect x="-540" y="-240" width="1080" height="480" fill="url(#ef-screen)" opacity=".16" />
      <g mask="url(#ef-planes)">
        <rect x="-540" y="-240" width="1080" height="480" fill="url(#ef-screen)" opacity=".64" />
      </g>
      <g mask="url(#ef-symbol)">
        <rect x="-112" y="-112" width="224" height="224" fill="url(#ef-print)" opacity=".36" />
        <motion.rect x="-112" y="-112" width="224" height="224" fill="url(#ef-print)"
          initial={false}
          animate={{ opacity: reduced ? 1 : 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: .35 }}
          transition={{ duration: reduced ? 0 : 1.4, ease: [.37, 0, .22, 1] }} />
      </g>
    </svg>
  );
}

export function ClosingCTA() {
  return (
    <section className="ef-closing" id="get-started" aria-labelledby="ef-closing-title">
      <div className="ef-closing-copy">
        <h2 id="ef-closing-title">Stop installing a new package for every problem</h2>
        <div className="ef-closing-actions">
          <a className="ef-action" href={getAssetPath("/docs/onboarding")}>
            Get started <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="ef-closing-community" href="https://discord.gg/effect-ts">
            Join Discord <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <ClosingMark />
    </section>
  );
}
