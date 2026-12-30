import type { BodyType } from "@/lib/cars";

/**
 * Code-drawn SVG line-art — deliberately NOT a photo and NOT AI imagery,
 * so nobody mistakes sample inventory for real stock.
 * Blueprint discipline: thin strokes on charcoal, one red datum line.
 */
const paths: Record<BodyType, string> = {
  SUV: "M28 128 L40 84 Q44 70 62 66 L92 40 Q98 32 112 32 L196 32 Q210 32 220 44 L244 68 Q282 74 292 92 L296 128 L262 128 A26 26 0 0 0 210 128 L118 128 A26 26 0 0 0 66 128 Z",
  Sedan: "M24 128 L34 100 Q38 88 58 84 L104 58 Q116 50 134 50 L188 50 Q204 50 218 62 L240 82 Q282 88 292 104 L296 128 L262 128 A26 26 0 0 0 210 128 L118 128 A26 26 0 0 0 66 128 Z",
  Hatchback: "M30 128 L40 96 Q44 84 64 80 L104 54 Q114 46 130 46 L196 46 Q212 46 222 58 L238 84 Q276 90 288 106 L292 128 L260 128 A26 26 0 0 0 208 128 L118 128 A26 26 0 0 0 66 128 Z",
  Wagon: "M24 128 L34 98 Q38 86 58 82 L100 56 Q112 48 130 48 L216 48 Q232 48 242 62 L256 82 Q284 88 292 104 L296 128 L262 128 A26 26 0 0 0 210 128 L118 128 A26 26 0 0 0 66 128 Z",
  Van: "M34 128 L40 52 Q42 36 60 34 L216 34 Q238 34 252 54 L278 92 Q292 104 294 128 L262 128 A26 26 0 0 0 210 128 L118 128 A26 26 0 0 0 66 128 Z",
  Pickup: "M24 128 L30 92 Q32 80 48 78 L96 74 L118 46 Q124 38 136 38 L188 38 Q198 38 202 48 L208 74 L286 78 Q296 80 296 94 L296 128 L262 128 A26 26 0 0 0 210 128 L118 128 A26 26 0 0 0 66 128 Z",
};

const glass: Record<BodyType, string> = {
  SUV: "M98 62 L118 40 L160 40 L160 62 Z M168 40 L196 40 L214 62 L168 62 Z",
  Sedan: "M108 80 L132 56 L164 56 L164 80 Z M172 56 L192 56 L214 80 L172 80 Z",
  Hatchback: "M108 76 L132 52 L164 52 L164 76 Z M172 52 L198 52 L216 76 L172 76 Z",
  Wagon: "M104 78 L128 54 L164 54 L164 78 Z M172 54 L214 54 L230 78 L172 78 Z",
  Van: "M58 78 L62 44 L120 44 L120 78 Z M128 44 L196 44 L226 78 L128 78 Z",
  Pickup: "M112 72 L128 46 L160 46 L160 72 Z M166 46 L186 46 L196 72 L166 72 Z",
};

export default function CarVisual({
  bodyType, swatch, title, view = "Side",
}: {
  bodyType: BodyType; swatch: string; title: string; view?: string;
}) {
  const flip = view === "Rear ¾";
  const zoom = view === "Front ¾";
  const uid = `${bodyType}-${view.replace(/\W/g, "")}`;
  return (
    <svg
      viewBox="0 0 320 170" role="img"
      aria-label={`${title} — sample ${view.toLowerCase()} line drawing, not a photo`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={`grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="320" height="170" fill="#101013" />
      <rect width="320" height="170" fill={`url(#grid-${uid})`} />
      <line x1="0" y1="132" x2="320" y2="132" stroke="#E10600" strokeWidth="1.5" />
      <line x1="0" y1="140" x2="320" y2="140" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="10 8" />
      <g transform={`${flip ? "translate(320 0) scale(-1 1)" : ""} ${zoom ? "translate(-18 -8) scale(1.12)" : ""}`}
        fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* paint hint as a single shoulder line, body stays line-art */}
        <path d={paths[bodyType]} stroke="#E8E8E6" strokeWidth="2" fill="rgba(255,255,255,0.03)" />
        <path d={glass[bodyType]} stroke="#8A9099" strokeWidth="1.4" fill="rgba(160,180,210,0.10)" />
        <path d="M40 104 Q160 92 288 106" stroke={swatch} strokeWidth="2.4" opacity="0.9" />
        <path d="M150 84 L150 122 M214 84 L218 122" stroke="#5A5E66" strokeWidth="1.2" />
        <path d="M158 92 h18 M222 92 h16" stroke="#C9CCD1" strokeWidth="2" />
        {[92, 236].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="128" r="19" stroke="#E8E8E6" strokeWidth="2" fill="#0B0B0D" />
            <circle cx={cx} cy="128" r="10.5" stroke="#8A9099" strokeWidth="1.4" />
            {[0, 72, 144, 216, 288].map((a) => (
              <line key={a} x1={cx} y1="128"
                x2={cx + 10 * Math.cos((a * Math.PI) / 180)}
                y2={128 + 10 * Math.sin((a * Math.PI) / 180)}
                stroke="#8A9099" strokeWidth="1.6" />
            ))}
            <circle cx={cx} cy="128" r="2.4" fill="#E10600" stroke="none" />
          </g>
        ))}
        <path d="M34 98 h20 M268 98 h20" stroke="#FFD9A0" strokeWidth="3" />
      </g>
      <text x="14" y="160" fill="#8A9099" fontSize="9" letterSpacing="2.5" fontFamily="monospace">
        SAMPLE LINE DRAWING · {view.toUpperCase()}
      </text>
      <text x="306" y="24" fill="#E10600" fontSize="10" letterSpacing="2" textAnchor="end" fontFamily="monospace">
        {bodyType.toUpperCase()}
      </text>
    </svg>
  );
}
