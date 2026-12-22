import { ArrowUpRight } from "lucide-react";
import { getAssetPath } from "../../utils/assetPath";

const channels = [
  {
    name: "Success",
    meaning: "What it returns",
    type: "User",
    path: "M213 0 V19 Q213 35 197 35 H116 Q100 35 100 51 V70",
  },
  {
    name: "Error",
    meaning: "How it can fail",
    type: "NotFound",
    path: "M312 0 V14 C312 35 300 35 300 56 V70",
  },
  {
    name: "Requirements",
    meaning: "What it needs",
    type: "Database",
    path: "M436 0 V19 Q436 35 452 35 H484 Q500 35 500 51 V70",
  },
] as const;

export function EffectTypeFigure() {
  return (
    <figure className="ef-type-figure" aria-label="Reading the type of a user lookup">
      <div className="ef-type-diagram">
        <code className="ef-signature">
          Effect&lt;{channels.map(({ type, name }, index) => (
            <span key={name}>{index > 0 && ", "}<strong>{type}</strong></span>
          ))}&gt;
        </code>
        <svg className="ef-type-paths" viewBox="0 0 600 76" fill="none" aria-hidden="true">
          {channels.map(({ name, path }, index) => (
            <g key={name}>
              <path d={path} opacity=".35" />
              <circle cx={100 + index * 200} cy="70" r="3.5" fill="currentColor" />
            </g>
          ))}
        </svg>
        <dl>
          {channels.map(({ name, meaning }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
        <pre className="ef-type-example"><code><span>const</span> getUser = Effect.gen(<span>function*</span> () {"{"}{"\n"}
          {"  "}<span>const</span> db = <span>yield*</span> Database{"\n"}
          {"  "}<span>return yield*</span> db.findUser(<span>"42"</span>){"\n"}
          {"})"}</code></pre>
      </div>
      <figcaption>
        <a href={getAssetPath("/docs/why-effect")}>
          Why Effect was designed this way <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
