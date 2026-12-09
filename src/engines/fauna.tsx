import type { CSSProperties, ReactElement } from "react";
import { pickFrom } from "../hash";
import { DEFAULT_PALETTE, type FaunaSpecies } from "../types";

type FaunaProps = {
  seed: string;
  species: FaunaSpecies;
  size: number;
  palette?: readonly string[];
  square?: boolean;
  title?: string;
};

function colors(seed: string, palette: readonly string[]) {
  return {
    bg: pickFrom(`${seed}-bg`, palette),
    body: pickFrom(`${seed}-body`, palette),
    accent: pickFrom(`${seed}-accent`, palette),
  };
}

function Face({
  cx,
  cy,
  eye,
  mood,
}: {
  cx: number;
  cy: number;
  eye: string;
  mood: "smile" | "dot";
}) {
  return (
    <>
      <circle cx={cx - 7} cy={cy} r={2.2} fill={eye} />
      <circle cx={cx + 7} cy={cy} r={2.2} fill={eye} />
      {mood === "smile" ? (
        <path
          d={`M${cx - 6} ${cy + 8} Q ${cx} ${cy + 14} ${cx + 6} ${cy + 8}`}
          fill="none"
          stroke={eye}
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <circle cx={cx} cy={cy + 8} r={1.6} fill={eye} />
      )}
    </>
  );
}

function creature(species: FaunaSpecies, body: string, accent: string, eye: string) {
  switch (species) {
    case "cat":
      return (
        <>
          <polygon points="22,38 32,18 42,38" fill={body} />
          <polygon points="58,38 68,18 78,38" fill={body} />
          <circle cx="50" cy="52" r="24" fill={body} />
          <polygon points="50,54 46,62 54,62" fill={accent} />
          <Face cx={50} cy={48} eye={eye} mood="smile" />
        </>
      );
    case "dog":
      return (
        <>
          <ellipse cx="26" cy="58" rx="10" ry="16" fill={accent} />
          <ellipse cx="74" cy="58" rx="10" ry="16" fill={accent} />
          <circle cx="50" cy="52" r="24" fill={body} />
          <ellipse cx="50" cy="62" rx="10" ry="8" fill={accent} />
          <Face cx={50} cy={46} eye={eye} mood="smile" />
        </>
      );
    case "fox":
      return (
        <>
          <polygon points="24,44 32,16 46,40" fill={body} />
          <polygon points="76,44 68,16 54,40" fill={body} />
          <circle cx="50" cy="54" r="22" fill={body} />
          <polygon points="50,56 42,70 58,70" fill={accent} />
          <Face cx={50} cy={50} eye={eye} mood="dot" />
        </>
      );
    case "owl":
      return (
        <>
          <circle cx="50" cy="54" r="24" fill={body} />
          <circle cx="38" cy="48" r="10" fill={accent} />
          <circle cx="62" cy="48" r="10" fill={accent} />
          <circle cx="38" cy="48" r="4" fill={eye} />
          <circle cx="62" cy="48" r="4" fill={eye} />
          <polygon points="50,56 46,64 54,64" fill={eye} />
        </>
      );
    case "panda":
      return (
        <>
          <circle cx="28" cy="32" r="10" fill={eye} />
          <circle cx="72" cy="32" r="10" fill={eye} />
          <circle cx="50" cy="54" r="24" fill={body} />
          <ellipse cx="38" cy="50" rx="8" ry="10" fill={eye} />
          <ellipse cx="62" cy="50" rx="8" ry="10" fill={eye} />
          <circle cx="38" cy="50" r="3" fill={accent} />
          <circle cx="62" cy="50" r="3" fill={accent} />
          <ellipse cx="50" cy="64" rx="6" ry="4" fill={eye} />
        </>
      );
    case "rabbit":
      return (
        <>
          <ellipse cx="36" cy="24" rx="7" ry="20" fill={body} />
          <ellipse cx="64" cy="24" rx="7" ry="20" fill={body} />
          <ellipse cx="36" cy="26" rx="3" ry="12" fill={accent} />
          <ellipse cx="64" cy="26" rx="3" ry="12" fill={accent} />
          <circle cx="50" cy="58" r="22" fill={body} />
          <Face cx={50} cy={56} eye={eye} mood="dot" />
        </>
      );
    case "bear":
      return (
        <>
          <circle cx="28" cy="34" r="10" fill={body} />
          <circle cx="72" cy="34" r="10" fill={body} />
          <circle cx="28" cy="34" r="5" fill={accent} />
          <circle cx="72" cy="34" r="5" fill={accent} />
          <circle cx="50" cy="54" r="24" fill={body} />
          <ellipse cx="50" cy="60" rx="10" ry="8" fill={accent} />
          <Face cx={50} cy={48} eye={eye} mood="smile" />
        </>
      );
    case "frog":
      return (
        <>
          <circle cx="50" cy="58" r="22" fill={body} />
          <circle cx="36" cy="40" r="10" fill={body} />
          <circle cx="64" cy="40" r="10" fill={body} />
          <circle cx="36" cy="40" r="4.5" fill={accent} />
          <circle cx="64" cy="40" r="4.5" fill={accent} />
          <circle cx="36" cy="40" r="2" fill={eye} />
          <circle cx="64" cy="40" r="2" fill={eye} />
          <ellipse cx="50" cy="64" rx="8" ry="4" fill={eye} />
        </>
      );
  }
}

export function FaunaAvatar({
  seed,
  species,
  size,
  palette = DEFAULT_PALETTE,
  square = false,
  title,
}: FaunaProps): ReactElement {
  const { bg, body, accent } = colors(seed, palette);
  const radius = square ? 0 : 50;
  const style: CSSProperties = { display: "inline-block", width: size, height: size };

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? seed}
      style={style}
    >
      <rect width="100" height="100" rx={radius} fill={bg} />
      {creature(species, body, accent, "#1a1a1a")}
    </svg>
  );
}
