import { getAssetPath } from "@/utils/assetPath";
import { EffectTypeFigure } from "./EffectTypeFigure";

export const releaseNotes = "https://effect.website/blog/releases/effect/40";

function Adoption() {
  return (
    <div className="ef-faq-flow">
      <div>Existing API call<code>api.getUser(id)</code></div>
      <pre><code>{`const request = Effect.tryPromise(
  () => `}<span>api.getUser(id)</span>{"\n).pipe("}<span>{"Effect.retry({ times: 2 })"}</span>{")"}</code></pre>
      <div>Back in your app<code>await Effect.runPromise(request)</code></div>
    </div>
  );
}

function Generators() {
  return (
    <div className="ef-faq-code-pair">
      {["await", "yield*"].map((keyword) => (
        <div key={keyword}>
          <div>{keyword === "await" ? "async/await" : "Effect.gen"}</div>
          <pre><code>const id ={"\n  "}<strong>{keyword}</strong> userId(){"\n\n"}
            const user ={"\n  "}<strong>{keyword}</strong> load(id){"\n\n"}
            return user</code></pre>
        </div>
      ))}
    </div>
  );
}

function Bundle() {
  return (
    <div className="ef-faq-bundle">
      <svg viewBox="0 0 420 200" fill="none" aria-hidden="true">
        {Array.from({ length: 19 }, (_, i) => {
          const y = (i - 9) * 10;
          return (
            <path
              key={y}
              d={`M0 ${100 + y} C62 ${100 + y} 54 ${100 + y / 6} 108 ${100 + y / 6}
                 M420 ${100 + y} C358 ${100 + y} 366 ${100 + y / 6} 312 ${100 + y / 6}`}
              opacity={0.55 - Math.abs(y) / 230}
              strokeDasharray={i % 3 === 0 ? undefined : "0.5 3"}
            />
          );
        })}
      </svg>
      <strong>7.1 <span>kB</span></strong>
      <span>Minified and gzipped</span>
    </div>
  );
}

function Runtime() {
  return (
    <div className="ef-faq-flow">
      <div>Input<code>values = [<span>2</span>, <span>4</span>, <span>6</span>]</code></div>
      <pre><code>{`Effect.sync(() => {
  let total = 0
  for (const n of values) {
    `}<span className="ef-faq-accumulator">total += n<span aria-hidden="true" /></span>{`
  }
  return total
})`}</code></pre>
      <div>Result<code>12</code></div>
    </div>
  );
}

function Support() {
  return (
    <div className="ef-faq-support">
      <div>Supported at least through</div>
      <time dateTime="2029-09">September 2029</time>
      <div className="ef-faq-scale">
        <span>5.0 ships</span><span>+1 year</span><span>+2 years</span>
      </div>
      <div className="ef-faq-term">Bug fixes<strong>At least 1 year</strong></div>
      <div className="ef-faq-term">Security fixes<strong>At least 2 years</strong></div>
    </div>
  );
}

export const illustrations = {
  overview: {
    title: "Reading an Effect type",
    graphic: <EffectTypeFigure />,
    href: getAssetPath("/docs/why-effect"),
    link: "Why Effect was designed this way",
  },
  types: {
    title: "What TypeScript can infer",
    graphic: <EffectTypeFigure compare />,
    href: getAssetPath("/docs/why-effect#the-effect-pattern"),
    link: "Explore the Effect type",
  },
  adoption: {
    title: "Add retries to one API call",
    graphic: <Adoption />,
    href: "https://effect.website/docs/getting-started/creating-effects/#trypromise",
    link: "Wrap a Promise with Effect",
  },
  generators: {
    title: "From await to yield*",
    graphic: <Generators />,
    href: "https://effect.website/docs/getting-started/using-generators/",
    link: "Learn how generators work",
  },
  bundle: {
    title: "A minimal Effect 4.0 program",
    graphic: <Bundle />,
    href: releaseNotes,
    link: "Read the 4.0 benchmark",
  },
  runtime: {
    title: "One Effect around a plain loop",
    graphic: <Runtime />,
    href: getAssetPath("/myths#performance-overhead"),
    link: "Explore runtime overhead",
  },
  support: {
    title: "Effect 4.x support timeline",
    graphic: <Support />,
    href: getAssetPath("/enterprise#releases"),
    link: "See how release support works",
  },
};
