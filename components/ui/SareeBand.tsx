import { MOTIF_SHAPES, type MotifId } from "@/lib/saree/motifs";

/**
 * A woven saree border, used as a section divider so the whole site reads like silk:
 * coloured silk ground with a soft sheen, gold zari rules, a muthu (pearl-dot) row,
 * temple (kovil) teeth on one edge and a repeating zari motif.
 * Pure SVG pattern (no images, no hooks) — scales to any width, works in server components.
 */

const GROUNDS = {
  arakku: { ground: "#6E0E1F", deep: "#4A0714" },
  green: { ground: "#0F5A3C", deep: "#083A26" },
  maroon: { ground: "#3B0B16", deep: "#24060D" },
} as const;

export type BandColour = keyof typeof GROUNDS;

interface Props {
  colour?: BandColour;
  motif?: MotifId;
  /** which edge carries the temple teeth */
  teeth?: "top" | "bottom";
  height?: number;
  className?: string;
}

export function SareeBand({ colour = "arakku", motif = "mango", teeth = "top", height = 64, className = "" }: Props) {
  const { ground, deep } = GROUNDS[colour];
  const id = `sb-${colour}-${motif}-${teeth}-${height}`;
  const H = height;
  const P = H * 1.25; // pattern repeat width
  const ms = H * 0.42; // motif size
  const top = teeth === "top";
  // temple tower: stepped triangle on the teeth edge
  const ty = top ? H * 0.13 : H * 0.87;
  const dir = top ? 1 : -1;
  const th = H * 0.16;
  const tower = (x: number, w: number) =>
    `M${x},${ty} L${x + w * 0.2},${ty} L${x + w * 0.2},${ty + dir * th * 0.35} L${x + w * 0.35},${ty + dir * th * 0.35} L${x + w * 0.35},${ty + dir * th * 0.7} L${x + w * 0.5},${ty + dir * th} L${x + w * 0.65},${ty + dir * th * 0.7} L${x + w * 0.65},${ty + dir * th * 0.35} L${x + w * 0.8},${ty + dir * th * 0.35} L${x + w * 0.8},${ty} L${x + w},${ty} Z`;

  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ height: H }} aria-hidden="true">
      <svg width="100%" height={H} className="block">
        <defs>
          <linearGradient id={`${id}-z`} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0" stopColor="#F6DE95" />
            <stop offset="0.45" stopColor="#D2AA55" />
            <stop offset="1" stopColor="#8C6A25" />
          </linearGradient>
          {/* silk ground: darker at the edges, light catching the middle */}
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={deep} />
            <stop offset="0.5" stopColor={ground} />
            <stop offset="1" stopColor={deep} />
          </linearGradient>
          <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.02" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <pattern id={`${id}-p`} width={P} height={H} patternUnits="userSpaceOnUse">
            {/* fine weave lines */}
            {Array.from({ length: Math.floor(H / 3) }, (_, i) => (
              <rect key={i} x="0" y={i * 3} width={P} height="0.6" fill="#000" opacity="0.08" />
            ))}
            {/* temple teeth: one big tower, one small */}
            <path d={tower(0, P * 0.5)} fill={`url(#${id}-z)`} />
            <path d={tower(P * 0.58, P * 0.34)} fill={`url(#${id}-z)`} opacity="0.85" />
            {/* motif */}
            <g transform={`translate(${P * 0.5 - ms / 2} ${H * (top ? 0.52 : 0.48) - ms / 2}) scale(${ms / 100})`}>
              {MOTIF_SHAPES[motif].map(([kind, d, w], i) =>
                kind === "fill" ? (
                  <path key={i} d={d} fill={`url(#${id}-z)`} />
                ) : kind === "cut" ? (
                  <path key={i} d={d} fill={ground} />
                ) : (
                  <path key={i} d={d} fill="none" stroke={kind === "fstroke" ? `url(#${id}-z)` : ground} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
                ),
              )}
            </g>
            {/* small zari diamond between motifs */}
            <path
              d={`M0,${H * 0.5 - H * 0.07} L${H * 0.05},${H * 0.5} L0,${H * 0.5 + H * 0.07} L${-H * 0.05},${H * 0.5} Z`}
              fill={`url(#${id}-z)`}
              transform={`translate(${P * 0.02} 0)`}
            />
            {/* muthu: pearl dots along the far edge */}
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((f) => (
              <circle key={f} cx={P * f} cy={top ? H * 0.86 : H * 0.14} r={H * 0.022} fill={`url(#${id}-z)`} />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height={H} fill={`url(#${id}-g)`} />
        <rect width="100%" height={H} fill={`url(#${id}-p)`} />
        {/* zari rules at both edges */}
        <rect y="0" width="100%" height={H * 0.07} fill={`url(#${id}-z)`} />
        <rect y={H * 0.09} width="100%" height="1" fill="#E9C878" opacity="0.7" />
        <rect y={H * 0.93} width="100%" height={H * 0.07} fill={`url(#${id}-z)`} />
        <rect y={H * 0.91 - 1} width="100%" height="1" fill="#E9C878" opacity="0.7" />
        <rect width="100%" height={H} fill={`url(#${id}-sheen)`} />
      </svg>
    </div>
  );
}

/** Faint pallu field: zari motifs tiled over a dark section, like the pallu of a silk saree. */
export function PalluField({ motif = "elephant", opacity = 0.07, size = 120 }: { motif?: MotifId; opacity?: number; size?: number }) {
  const id = `pf-${motif}-${size}`;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" style={{ opacity }}>
      <defs>
        {/* motif as a mask, so the cut-outs (eyes, feathers) stay see-through on any background */}
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width={size} height={size}>
          <g transform={`translate(${size * 0.2} ${size * 0.2}) scale(${(size * 0.6) / 100})`}>
            {MOTIF_SHAPES[motif].map(([kind, d, w], i) =>
              kind === "fill" || kind === "cut" ? (
                <path key={i} d={d} fill={kind === "fill" ? "#fff" : "#000"} />
              ) : (
                <path key={i} d={d} fill="none" stroke={kind === "fstroke" ? "#fff" : "#000"} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
              ),
            )}
          </g>
        </mask>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <rect width={size} height={size} fill="#E9C878" mask={`url(#${id}-m)`} />
          <rect x="0" y={size - 1} width={size} height="1" fill="#E9C878" />
          <rect x={size - 1} y="0" width="1" height={size} fill="#E9C878" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
