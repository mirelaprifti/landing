// A normalized overlay lets a highlight travel along routes of different lengths in sync.
export function FAQConnector({ d, x, y }: { d: string; x: number; y: number }) {
  return (
    <g className="ef-faq-route">
      <path d={d} />
      <path className="ef-faq-trace" d={d} pathLength={100} />
      <circle cx={x} cy={y} r={3.5} fill="currentColor" />
    </g>
  );
}
