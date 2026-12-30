import { ArrowUpRight } from "lucide-react";
import { BLOG_POSTS, getPostUrl } from "../../data/blog";
import { getAssetPath } from "../../utils/assetPath";
import { publishedPosts, WEEKLY } from "./blogIndex";
import { Carousel } from "./Carousel";

function FilmStrip() {
  return (
    <svg viewBox="0 0 320 140" fill="none" stroke="currentColor">
      <g opacity=".45">
        <path d="M0 24H320M0 116H320" />
        <path d="M0 31H320M0 109H320" strokeWidth="5" strokeDasharray="6 8" />
      </g>
      <g opacity=".32">
        <rect x="-22" y="39" width="116" height="62" rx="3" />
        <rect x="226" y="39" width="116" height="62" rx="3" />
        <path d="M0 87L45 56L75 79L94 67M226 81L256 59L278 75L320 48" />
        <circle cx="73" cy="57" r="6" />
        <circle cx="282" cy="57" r="6" />
      </g>
      <rect x="102" y="39" width="116" height="62" rx="3" fill="var(--page-fade)" />
      <path d="M149 62L140 70L149 78M164 57L156 83M171 62L180 70L171 78"
        strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Roundup() {
  return (
    <svg viewBox="0 0 320 140" fill="none" stroke="currentColor">
      {[-12, 12].map(angle => (
        <rect key={angle} x="122" y="24" width="76" height="94" rx="5"
          transform={`rotate(${angle} 160 112)`} fill="var(--ef-panel)" strokeOpacity=".4" />
      ))}
      <rect x="122" y="19" width="76" height="96" rx="5" fill="var(--page-fade)" strokeOpacity=".8" />
      <image href={getAssetPath("/assets/effect-logo/Logo symbol/SVG/effect-logomark-black.svg")}
        className="ef-roundup-mark" x="133" y="31" width="23" height="23" />
      <path d="M134 67H186M134 76H186M134 85H186M134 94H168" strokeLinecap="round" strokeWidth="2" opacity=".46" />
    </svg>
  );
}

function Terminal() {
  return (
    <svg viewBox="0 0 320 140" fill="none" stroke="currentColor">
      <rect x="82" y="23" width="156" height="94" rx="7" fill="var(--page-fade)" strokeOpacity=".8" />
      <path d="M82 44H238" opacity=".32" />
      <g stroke="none" fill="currentColor" opacity=".55">
        <circle cx="94" cy="34" r="2" />
        <circle cx="102" cy="34" r="2" />
        <circle cx="110" cy="34" r="2" />
      </g>
      <path d="M99 62L106 68L99 74M113 74H124" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M99 90H189M99 99H162" strokeWidth="2" strokeLinecap="round" opacity=".32" />
    </svg>
  );
}

const roundup = publishedPosts(BLOG_POSTS, Date.now()).find(post => post.tags.includes(WEEKLY));

// Editorial order: the first three updates appear together on desktop.
const stories = [
  {
    category: "Community project",
    title: "Make films with Corte",
    summary: "Let coding agents compose videos frame by frame with Effect UI.",
    href: "https://corte.film/",
    art: <FilmStrip />,
  },
  ...(roundup ? [{
    category: "Weekly roundup",
    title: roundup.title,
    summary: roundup.excerpt,
    href: getPostUrl(roundup),
    art: <Roundup />,
  }] : []),
  {
    category: "Community project",
    title: "Boot EffectOS",
    summary: "Run Linux in your browser with a TypeScript init process built on Effect.",
    href: "https://davidnussio.github.io/effect-os/",
    art: <Terminal />,
  },
  {
    category: "New library",
    title: "Introducing Effect UI",
    summary: "Build web, terminal and native interfaces with one component model.",
    href: "https://ui.effect.website/",
    art: <img className="ef-ui-mark" src={getAssetPath("/assets/effect-ui/effect-ui-symbol-white.svg")} alt="" loading="lazy" />,
  },
  {
    category: "Effect Days 2026 · Recap",
    title: "Three days in Livorno",
    summary: "Catch up on the workshops, talks and community projects from Effect Days.",
    href: "https://effect.website/blog/this-week-in-effect/148",
    art: <img className="ef-recap-photo" src={getAssetPath("/assets/effect-days/pancaldi-exterior.avif")} alt="" loading="lazy" />,
  },
];

export function Editorial() {
  return (
    <section className="ef-news" id="whats-new" aria-labelledby="news-head">
      <header>
        <div className="ef-label">Latest updates</div>
        <h2 id="news-head">What’s new in Effect</h2>
      </header>
      <Carousel id="ef-updates" label="Latest stories" itemName="story" className="ef-stories">
        {stories.map(({ category, title, summary, href, art }) => (
          <li key={href}>
            <a className="ef-story" href={href}>
              <div className="ef-story-top">
                <span className="ef-label">{category}</span>
                <ArrowUpRight size={19} aria-hidden="true" />
              </div>
              <div className="ef-story-art" aria-hidden="true">{art}</div>
              <div className="ef-story-copy">
                <h3>{title}</h3>
                <p>{summary}</p>
              </div>
            </a>
          </li>
        ))}
      </Carousel>
    </section>
  );
}
