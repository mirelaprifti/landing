import { ClosingArtwork } from "./ClosingArtwork";
import { GetStartedLink } from "./GetStartedLink";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { getAssetPath } from "@/utils/assetPath";

const mark = getAssetPath("/assets/effect-logo/Logo symbol/SVG/effect-logomark-black.svg");

function ClosingMark() {
  const reduced = useReducedMotion();
  return (
    <svg className="ef-closing-art" viewBox="-360 -180 720 360" aria-hidden="true">
      <ClosingArtwork mark={mark}>
        <motion.rect x="-112" y="-112" width="224" height="224" fill="url(#ef-print)"
          initial={false}
          animate={{ opacity: reduced ? 1 : 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: .35 }}
          transition={{ duration: reduced ? 0 : 1.4, ease: [.37, 0, .22, 1] }} />
      </ClosingArtwork>
    </svg>
  );
}

export function ClosingCTA() {
  return (
    <section className="ef-closing" id="get-started" aria-labelledby="ef-closing-title">
      <div className="ef-closing-copy">
        <h2 id="ef-closing-title">Stop installing a new package for every problem</h2>
        <div className="ef-closing-actions">
          <GetStartedLink />
          <a className="ef-closing-community" href="https://discord.gg/effect-ts">
            Join Discord <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <ClosingMark />
    </section>
  );
}
