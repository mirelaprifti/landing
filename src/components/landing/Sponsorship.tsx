import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { sponsorEffect } from "@/data/partners";

const email = "contact@effectful.co";
const subject = encodeURIComponent("Company sponsorship of Effect");
const body = encodeURIComponent(
  "Hi Effect team,\n\nOur company is interested in sponsoring Effect’s open-source development. Could you share the sponsorship options and next steps?",
);

function SponsorHeart() {
  const heart = useRef<SVGSVGElement>(null);
  const visible = useInView(heart);
  return (
    <svg ref={heart} className="ef-sponsor-heart" data-visible={visible} viewBox="-110 -70 220 140" aria-hidden="true">
      <defs>
        <path id="ef-heart" d="M0 39 C-8 32-44 8-44-13 A24 24 0 0 1 0-26 A24 24 0 0 1 44-13 C44 8 8 32 0 39Z" />
        <pattern id="ef-heart-dots" width="4" height="4" x="-2" y="-2" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.65" fill="currentColor" />
        </pattern>
      </defs>
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {[1.22, 1.46, 1.72, 2, 2.3, 2.62].map((scale, index) => (
          <use
            key={scale}
            href="#ef-heart"
            transform={`scale(${scale})`}
            strokeWidth={1.6 / scale}
            strokeDasharray={`0.01 ${4 / scale}`}
            opacity={0.46 * 0.65 ** index}
          />
        ))}
      </g>
      <use href="#ef-heart" fill="url(#ef-heart-dots)" />
    </svg>
  );
}

function SponsorContact() {
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);

  useEffect(() => {
    if (feedback !== "copied") return;
    const timer = window.setTimeout(() => setFeedback(null), 1800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("copied");
    } catch {
      // Offer a selectable address if the browser blocks clipboard access.
      setFeedback("manual");
    }
  }

  return (
    <div className="ef-sponsor-contact">
      <a
        href={`mailto:${email}?subject=${subject}&body=${body}`}
        className="ef-sponsor-email"
      >
        Email us
      </a>
      <button
        type="button"
        className="ef-sponsor-copy"
        aria-label="Copy email address"
        onClick={copyEmail}
        onKeyDown={(event) => {
          if (event.key === "Escape") setFeedback(null);
        }}
      >
        {feedback === "copied" ? <Check size={17} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      </button>
      <span className="ef-sponsor-tip" data-feedback={feedback} aria-hidden="true">
        {feedback === "copied" ? "Copied" : feedback === "manual" ? email : "Copy email address"}
      </span>
      <span role="status" className="sr-only">
        {feedback === "copied" && "Email address copied"}
        {feedback === "manual" && `Copy manually, ${email}`}
      </span>
    </div>
  );
}

export function Sponsorship() {
  return (
    <aside id="sponsorship" className="ef-sponsorship" aria-labelledby="sponsorship-title">
      <SponsorHeart />
      <div className="ef-sponsor-text">
        <h2 id="sponsorship-title">{sponsorEffect.label}</h2>
        <p>Help fund Effect’s core library, developer tools, and documentation.</p>
      </div>
      <div className="ef-sponsor-actions">
        <Button
          href="https://github.com/sponsors/Effect-TS"
          variant="secondary"
          className="min-h-11 whitespace-nowrap"
        >
          Sponsor on GitHub <ArrowUpRight size={16} aria-hidden="true" />
        </Button>
        <SponsorContact />
      </div>
    </aside>
  );
}
