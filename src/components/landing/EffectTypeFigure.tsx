import { FAQConnector } from "./FAQConnector";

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

export function EffectTypeFigure({ compare = false, showExample = true }: { compare?: boolean; showExample?: boolean }) {
  return (
    <div className="ef-type-diagram">
      {compare && (
        <>
          <code className="ef-signature">Promise&lt;<strong>User</strong>&gt;</code>
          <svg className="ef-type-paths" viewBox="0 0 600 60" fill="none" aria-hidden="true">
            <FAQConnector d="M342 0 V10 C342 38 300 15 300 46 V54" x={300} y={54} />
          </svg>
          <dl className="ef-promise-result">
            <div>
              <dt>Success</dt>
              <dd>What it returns</dd>
            </div>
          </dl>
        </>
      )}
      <code className="ef-signature">
        Effect&lt;{channels.map(({ type, name }, index) => (
          <span key={name}>{index > 0 && ", "}<strong>{type}</strong></span>
        ))}&gt;
      </code>
      <svg className="ef-type-paths" viewBox="0 0 600 76" fill="none" aria-hidden="true">
        {channels.map(({ name, path }, index) => (
          <FAQConnector key={name} d={path} x={100 + index * 200} y={70} />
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
      {!compare && showExample && (
        <pre className="ef-type-example"><code><span className="ef-type-binding"><span>const</span> getUser = </span>Effect.gen(<span>function*</span> () {"{"}{"\n"}
          {"  "}<span>const</span> db = <span>yield*</span> Database{"\n"}
          {"  "}<span>return yield*</span> db.findUser(<span>"42"</span>){"\n"}
          {"})"}</code></pre>
      )}
    </div>
  );
}
