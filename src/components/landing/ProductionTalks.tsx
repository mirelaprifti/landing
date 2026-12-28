import { ArrowRight, Play } from "lucide-react";
import { getAssetPath } from "@/utils/assetPath";
import { DeveloperQuotes, warpQuote } from "./QuotesSection";
import { VideoButton } from "./VideoButton";
import "./production-talks.css";

const talks = [
  {
    company: warpQuote.company,
    logo: "/assets/effect-days/warp.svg",
    logoHeight: 32,
    speaker: warpQuote.author,
    quote: warpQuote.text,
    portrait: "adam-rankin.png",
    title: "Scaling Warp on Effect",
    takeaway: "Moving over $1B a year with durable workflows",
    videoId: "Zk8ceP_1vUY",
    duration: "21:44",
  },
  {
    company: "Cloudflare",
    logo: "/assets/test-logos/Cloudflare_logo_horizontal_wht 1.png",
    logoHeight: 24,
    speaker: "Eric Clemmons",
    portrait: "eric-clemmons.jpg",
    title: "Effect at Cloudflare",
    takeaway: "Catching unhandled API errors at compile time",
    videoId: "7v60ljdFB54",
    duration: "29:22",
  },
  {
    company: "T3 Code",
    logo: "/assets/test-logos/T3.svg",
    logoHeight: 21,
    speaker: "Julius Marminge",
    portrait: "julius-marminge.jpeg",
    title: "Code Is Cheap, Attention Isn’t",
    takeaway: "Turning review notes into checks for AI agents",
    videoId: "fJNLcpE52qg",
    duration: "24:10",
  },
];

export function ProductionTalks() {
  return (
    <section className="ef-production" id="in-production" aria-labelledby="production-title">
      <header>
        <div className="ef-label">Effect Days 2026</div>
        <div className="ef-production-heading">
          <h2 id="production-title">Effect in production</h2>
          <a href={getAssetPath("/enterprise")}>
            Explore enterprise support <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </header>
      <ul className="ef-production-talks">
        {talks.map(({ company, logo, logoHeight, speaker, portrait, title, takeaway, quote, videoId, duration }) => (
          <li key={videoId}>
            <VideoButton
              className="ef-talk"
              videoId={videoId}
              title={`${title} by ${speaker}`}
              label={`Watch talk by ${speaker} from ${company} — ${takeaway} · ${duration}${quote ? ` — “${quote}”` : ""}`}
            >
              <span className="ef-talk-brand" aria-hidden="true">
                <img src={getAssetPath(logo)} alt="" style={{ height: logoHeight }} />
                {company === "T3 Code" && "Code"}
              </span>
              <span className="ef-talk-takeaway">{takeaway}</span>
              {quote && <span className="ef-talk-quote">“{quote}”</span>}
              <span className="ef-talk-byline">
                <span className="ef-talk-portrait">
                  <img
                    src={getAssetPath(`/assets/effect-days/${portrait}`)}
                    alt="" width="48" height="48" loading="lazy"
                  />
                </span>
                <span className="ef-talk-speaker">{speaker}</span>
                <span className="ef-talk-watch">
                  <span className="ef-talk-play" aria-hidden="true">
                    <Play size={11} fill="currentColor" />
                  </span>
                  <span>Watch talk</span>
                  <span className="ef-talk-duration">· {duration}</span>
                </span>
              </span>
            </VideoButton>
          </li>
        ))}
      </ul>
      <DeveloperQuotes embedded />
    </section>
  );
}
