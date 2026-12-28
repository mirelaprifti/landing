import type { ReactNode } from "react";

// A single lattice runs through the mark and the surrounding isometric planes.
export function ClosingArtwork({ mark, children }: { mark: string; children?: ReactNode }) {
  return (
    <>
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
        {children ?? <rect x="-112" y="-112" width="224" height="224" fill="url(#ef-print)" />}
      </g>
    </>
  );
}
