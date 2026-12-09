import { useId, type CSSProperties, type ReactElement } from "react";
import { hashCode } from "../hash";
import { DEFAULT_PALETTE, type EffectVariant } from "../types";

type EffectProps = {
  seed: string;
  variant: EffectVariant;
  size: number;
  palette?: readonly string[];
  square?: boolean;
  title?: string;
};

const SIZE = 80;

/** Bayer 8×8 ordered dither matrix (0–63). */
const BAYER8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const;

function digit(n: number, i: number): number {
  return Math.floor((n / 10 ** i) % 10);
}

function unit(n: number, range: number, index?: number): number {
  const value = Math.abs(n) % range;
  if (index != null && digit(Math.abs(n), index) % 2 === 0) return -value;
  return value;
}

function colorAt(n: number, palette: readonly string[]): string {
  return palette[Math.abs(n) % palette.length]!;
}

function Bloom({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  const filterId = `${maskId}-soft`;
  // Two soft blobs only — no hard center circle
  const blooms = [
    { cx: 18 + unit(n, 14, 1), cy: 22 + unit(n, 12, 2), r: 38, c: colorAt(n + 1, palette) },
    { cx: 58 + unit(n * 2, 14, 1), cy: 54 + unit(n * 2, 12, 2), r: 42, c: colorAt(n + 2, palette) },
  ];

  return (
    <>
      <g mask={`url(#${maskId})`}>
        <rect width={SIZE} height={SIZE} fill={colorAt(n, palette)} />
        <g filter={`url(#${filterId})`}>
          {blooms.map((b, i) => (
            <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={b.c} />
          ))}
        </g>
      </g>
      <defs>
        <filter id={filterId} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={11} />
        </filter>
      </defs>
    </>
  );
}

function Horizon({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  // Three diagonal ribbons with gradients — not sunset’s two horizontal halves
  const angle = -18 + unit(n, 12, 1);
  const bands = [0, 1, 2].map((i) => ({
    id: `${maskId}-band${i}`,
    c0: colorAt(n + i, palette),
    c1: colorAt(n + i + 2, palette),
    y: 8 + i * 24 + unit(n + i, 4, 1),
  }));

  return (
    <>
      <g mask={`url(#${maskId})`}>
        <rect width={SIZE} height={SIZE} fill={colorAt(n + 4, palette)} />
        <g transform={`rotate(${angle} ${SIZE / 2} ${SIZE / 2})`}>
          {bands.map((b) => (
            <rect
              key={b.id}
              x={-20}
              y={b.y}
              width={SIZE + 40}
              height={22}
              fill={`url(#${b.id})`}
              rx={4}
            />
          ))}
        </g>
      </g>
      <defs>
        {bands.map((b) => (
          <linearGradient
            key={b.id}
            id={b.id}
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop stopColor={b.c0} />
            <stop offset="1" stopColor={b.c1} />
          </linearGradient>
        ))}
      </defs>
    </>
  );
}

function Orbit({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  const cx = 40;
  const cy = 40;
  // Two arcs only — quieter
  const arcs = [22, 32].map((r, i) => {
    const start = ((n + i * 90) % 360) * (Math.PI / 180);
    const sweep = (150 + unit(n + i, 40)) * (Math.PI / 180);
    const end = start + sweep;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const large = sweep > Math.PI ? 1 : 0;
    return {
      d: `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      stroke: colorAt(n + i + 1, palette),
      w: 5 + i * 2,
    };
  });

  return (
    <g mask={`url(#${maskId})`}>
      <rect width={SIZE} height={SIZE} fill={colorAt(n, palette)} />
      {arcs.map((a, i) => (
        <path
          key={i}
          d={a.d}
          fill="none"
          stroke={a.stroke}
          strokeWidth={a.w}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function Poster({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  // One big panel + one offset plate — no nested stack / accent dot
  const panel = {
    x: 10 + unit(n, 4, 1),
    y: 12 + unit(n, 4, 2),
    w: 52,
    h: 56,
    fill: colorAt(n + 1, palette),
    rot: unit(n, 6, 1),
  };
  const plate = {
    x: 28 + unit(n + 1, 5, 1),
    y: 36 + unit(n + 1, 5, 2),
    w: 36,
    h: 28,
    fill: colorAt(n + 2, palette),
    rot: unit(n * 2, 8, 2),
  };

  return (
    <g mask={`url(#${maskId})`}>
      <rect width={SIZE} height={SIZE} fill={colorAt(n, palette)} />
      <rect
        x={panel.x}
        y={panel.y}
        width={panel.w}
        height={panel.h}
        rx={4}
        fill={panel.fill}
        transform={`rotate(${panel.rot} ${SIZE / 2} ${SIZE / 2})`}
      />
      <rect
        x={plate.x}
        y={plate.y}
        width={plate.w}
        height={plate.h}
        rx={3}
        fill={plate.fill}
        transform={`rotate(${plate.rot} ${SIZE / 2} ${SIZE / 2})`}
      />
    </g>
  );
}

function Tessera({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  // Diamond lattice — not a square pixel grid
  const step = 14;
  const diamonds: ReactElement[] = [];
  let i = 0;
  for (let y = -step; y < SIZE + step; y += step) {
    for (let x = -step; x < SIZE + step; x += step) {
      const ox = x + (Math.floor(y / step) % 2 === 0 ? 0 : step / 2);
      const s = 7 + (Math.abs(n + i) % 3);
      const cx = ox + unit(n + i, 2, 1);
      const cy = y + unit(n + i, 2, 2);
      diamonds.push(
        <polygon
          key={i}
          points={`${cx},${cy - s} ${cx + s},${cy} ${cx},${cy + s} ${cx - s},${cy}`}
          fill={colorAt(n + i * 3, palette)}
        />,
      );
      i += 1;
    }
  }

  return (
    <g mask={`url(#${maskId})`}>
      <rect width={SIZE} height={SIZE} fill={colorAt(n, palette)} />
      {diamonds}
    </g>
  );
}

function Cut({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  // Zigzag chevron stack
  const chevrons = [0, 1, 2, 3].map((i) => {
    const y = 6 + i * 18 + unit(n + i, 3, 1);
    const tip = 28 + unit(n + i, 24, 2);
    return {
      d: `M-4 ${y} L${tip} ${y + 10} L84 ${y} L84 ${y + 14} L${tip} ${y + 24} L-4 ${y + 14} Z`,
      fill: colorAt(n + i + 1, palette),
    };
  });

  return (
    <g mask={`url(#${maskId})`}>
      <rect width={SIZE} height={SIZE} fill={colorAt(n, palette)} />
      {chevrons.map((c, i) => (
        <path key={i} d={c.d} fill={c.fill} opacity={0.9} />
      ))}
    </g>
  );
}

function Dither({
  seed,
  palette,
  maskId,
}: {
  seed: string;
  palette: readonly string[];
  maskId: string;
}) {
  const n = hashCode(seed);
  const cA = colorAt(n, palette);
  const cB = colorAt(n + 2, palette);
  const cC = colorAt(n + 4, palette);
  const cell = 2.5;
  const cols = Math.ceil(SIZE / cell);
  const rows = Math.ceil(SIZE / cell);
  // Gradient axis rotates with seed
  const ang = ((n % 180) * Math.PI) / 180;
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  const dots: ReactElement[] = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = (x + 0.5) * cell;
      const py = (y + 0.5) * cell;
      // Project onto angled axis → 0..1 field, then Bayer threshold
      const proj = ((px - 40) * cos + (py - 40) * sin) / 56 + 0.5;
      const field = Math.min(1, Math.max(0, proj));
      const threshold = (BAYER8[y % 8]![x % 8]! + 0.5) / 64;
      const band = field + (Math.abs(n + x * 3 + y) % 7) / 90;
      let fill = cA;
      if (band > threshold + 0.28) fill = cC;
      else if (band > threshold) fill = cB;
      else continue; // leave background showing for sparse dither look
      dots.push(
        <rect
          key={`${x}-${y}`}
          x={x * cell}
          y={y * cell}
          width={cell}
          height={cell}
          fill={fill}
        />,
      );
    }
  }

  return (
    <g mask={`url(#${maskId})`}>
      <rect width={SIZE} height={SIZE} fill={colorAt(n + 1, palette)} />
      {dots}
    </g>
  );
}

function art(
  variant: EffectVariant,
  seed: string,
  palette: readonly string[],
  maskId: string,
) {
  switch (variant) {
    case "bloom":
      return <Bloom seed={seed} palette={palette} maskId={maskId} />;
    case "horizon":
      return <Horizon seed={seed} palette={palette} maskId={maskId} />;
    case "orbit":
      return <Orbit seed={seed} palette={palette} maskId={maskId} />;
    case "poster":
      return <Poster seed={seed} palette={palette} maskId={maskId} />;
    case "tessera":
      return <Tessera seed={seed} palette={palette} maskId={maskId} />;
    case "cut":
      return <Cut seed={seed} palette={palette} maskId={maskId} />;
    case "dither":
      return <Dither seed={seed} palette={palette} maskId={maskId} />;
  }
}

export function EffectAvatar({
  seed,
  variant,
  size,
  palette = DEFAULT_PALETTE,
  square = false,
  title,
}: EffectProps): ReactElement {
  const reactId = useId().replace(/:/g, "");
  const maskId = `troupe-fx-${reactId}`;
  const style: CSSProperties = {
    display: "inline-block",
    width: size,
    height: size,
  };

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label={title ?? seed}
      xmlns="http://www.w3.org/2000/svg"
      style={style}
    >
      <mask
        id={maskId}
        maskUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={SIZE}
        height={SIZE}
      >
        <rect
          width={SIZE}
          height={SIZE}
          rx={square ? undefined : SIZE * 2}
          fill="#FFFFFF"
        />
      </mask>
      {art(variant, seed, palette, maskId)}
    </svg>
  );
}
