"use client";

import {
  Avatar,
  animals,
  bots,
  botStyles,
  effects,
  people,
  shaderStyles,
  type BotFeeling,
  type BotMaterialName,
  type BotVariant,
  type ShaderVariant,
  type TroupeMember,
} from "troupe-avatars";
import { motion, useMotionValue, useReducedMotion, useSpring, type PanInfo } from "motion/react";
import { useMemo, useRef, useState, type ReactNode } from "react";

type SectionId = "people" | "animals" | "effects" | "bots";

const SECTIONS: { id: SectionId; label: string; blurb: string }[] = [
  { id: "people", label: "People", blurb: "Photoreal portraits for product UI." },
  { id: "animals", label: "Animals", blurb: "Three of each: dogs, cats, horses, chameleons, fish, birds." },
  {
    id: "effects",
    label: "Shaders",
    blurb: "Still by default. Live only when you ask for it.",
  },
  {
    id: "bots",
    label: "Bots",
    blurb: "Objects with a face. A feeling can move the body, or turn it into something else.",
  },
];

const SHADER_DEMO_SEEDS = ["maya", "ink", "bay", "rio"];
const VARIANTS = Object.values(shaderStyles).map((style) => style.variant);

type Depth = "far" | "mid" | "near";

type Piece = {
  id: string;
  depth: Depth;
  size: number;
  x: number;
  y: number;
  duration: string;
  delay: string;
  line: string;
  node: ReactNode;
};

const PIECES: Piece[] = [
  { id: "hana", depth: "near", size: 96, x: 6, y: 8, duration: "9s", delay: "-1s", line: "Saved you a spot.", node: <Avatar member={people.hanaPark} size={96} /> },
  { id: "grain", depth: "far", size: 64, x: 18, y: 6, duration: "12s", delay: "-3s", line: "Still here.", node: <Avatar seed="bay" appearance={shaderStyles.grain} size={64} /> },
  { id: "maya", depth: "near", size: 112, x: 4, y: 28, duration: "8s", delay: "-2s", line: "On in a minute.", node: <Avatar member={people.mayaSolis} size={112} /> },
  { id: "tabby", depth: "mid", size: 78, x: 2, y: 52, duration: "10s", delay: "-4s", line: "This seat is taken.", node: <Avatar member={animals.mangoTabby} size={78} /> },
  { id: "maple", depth: "mid", size: 90, x: 12, y: 68, duration: "9.5s", delay: "-5s", line: "Hello.", node: <Avatar member={animals.mapleGolden} size={90} /> },
  { id: "jun", depth: "near", size: 84, x: 28, y: 78, duration: "8.5s", delay: "-1.5s", line: "One more look.", node: <Avatar member={people.junPark} size={84} /> },
  { id: "waves", depth: "far", size: 56, x: 22, y: 84, duration: "13s", delay: "-6s", line: "Still here.", node: <Avatar seed="rio" appearance={shaderStyles.waves} size={56} /> },
  { id: "betta", depth: "far", size: 52, x: 40, y: 8, duration: "14s", delay: "-2s", line: "Hello.", node: <Avatar member={animals.azureBetta} size={52} /> },
  { id: "mesh", depth: "far", size: 58, x: 62, y: 6, duration: "11s", delay: "-7s", line: "On in a minute.", node: <Avatar seed="nils" appearance={shaderStyles.mesh} size={58} /> },
  { id: "swirl", depth: "far", size: 62, x: 80, y: 10, duration: "12s", delay: "-3s", line: "Still here.", node: <Avatar seed="ink" appearance={shaderStyles.swirl} size={62} /> },
  { id: "mushroom", depth: "near", size: 120, x: 82, y: 24, duration: "8.5s", delay: "-4s", line: "This seat is taken.", node: <Avatar seed="grove" appearance={{ ...botStyles.mushroom, animated: false }} size={120} /> },
  { id: "bell", depth: "mid", size: 80, x: 88, y: 46, duration: "10s", delay: "-2.5s", line: "Hello.", node: <Avatar seed="call" appearance={{ ...botStyles.bell, animated: false }} size={80} /> },
  { id: "macaw", depth: "mid", size: 86, x: 84, y: 62, duration: "9s", delay: "-6s", line: "Saved you a spot.", node: <Avatar member={animals.rioMacaw} size={86} /> },
  { id: "acorn", depth: "near", size: 100, x: 70, y: 74, duration: "8s", delay: "-1s", line: "One more look.", node: <Avatar seed="field" appearance={{ ...botStyles.acorn, animated: false }} size={100} /> },
  { id: "lantern", depth: "far", size: 54, x: 58, y: 84, duration: "13s", delay: "-5s", line: "Still here.", node: <Avatar seed="night" appearance={{ ...botStyles.lantern, animated: false }} size={54} /> },
  { id: "canary", depth: "mid", size: 70, x: 42, y: 80, duration: "11s", delay: "-3s", line: "On in a minute.", node: <Avatar member={animals.pipCanary} size={70} /> },
];

const LIFTED = { filter: "drop-shadow(5px 10px 14px rgb(0 0 0 / 0.16))", scale: 1.06 } as const;
const RESTING = { filter: "drop-shadow(0px 0px 0px rgb(0 0 0 / 0))", scale: 1 } as const;
const LIFT_SPRING = { type: "spring" as const, bounce: 0.25, visualDuration: 0.3 };
const LAND = { type: "spring" as const, bounce: 0.45, visualDuration: 0.35 };
const THROW = { power: 0.12, restDelta: 1, timeConstant: 200 } as const;
const LAND_AFTER_MS = 380;

let topLayer = 30;

function useThrow(turn: number) {
  const reduce = useReducedMotion();
  const [lifted, setLifted] = useState(false);
  const lean = useMotionValue(turn);
  const tilt = useSpring(lean, { damping: 20, stiffness: 260 });
  const rest = useRef(turn);
  const speed = useRef(0);
  const landed = useRef(true);

  const land = () => {
    if (landed.current) return;
    landed.current = true;
    setLifted(false);
  };

  return {
    handlers: {
      dragMomentum: !reduce,
      dragTransition: THROW,
      onDrag: (_: PointerEvent, info: PanInfo) => {
        if (!reduce) lean.set(rest.current + Math.min(10, Math.max(-10, info.velocity.x * 0.01)));
      },
      onDragEnd: (_: PointerEvent, info: PanInfo) => {
        speed.current = Math.hypot(info.velocity.x, info.velocity.y);
        if (reduce) {
          land();
          return;
        }
        rest.current = Math.min(18, Math.max(-18, rest.current + info.velocity.x * 0.006));
        lean.set(rest.current);
        window.setTimeout(land, LAND_AFTER_MS);
      },
      onDragStart: () => {
        landed.current = false;
        setLifted(true);
      },
      onDragTransitionEnd: () => {
        if (!reduce) land();
      },
    },
    lifted,
    tilt,
  };
}

function FloatPiece({
  open,
  piece,
  onToggle,
}: {
  open: boolean;
  piece: Piece;
  onToggle: () => void;
}) {
  const reduce = useReducedMotion();
  const dragged = useRef(false);
  const [layer, setLayer] = useState(piece.depth === "near" ? 3 : piece.depth === "mid" ? 2 : 1);
  const thrown = useThrow(0);

  return (
    <div
      className={`troupe-float absolute ${thrown.lifted ? "is-held" : `troupe-${piece.depth}`} ${
        piece.depth === "far" ? "hidden sm:block" : ""
      }`}
      style={{
        left: `${piece.x}%`,
        top: `${piece.y}%`,
        width: piece.size,
        height: piece.size,
        zIndex: thrown.lifted ? layer : undefined,
        ["--float-duration" as string]: piece.duration,
        ["--float-delay" as string]: piece.delay,
      }}
    >
      <motion.div
        className="size-full cursor-grab touch-none select-none active:cursor-grabbing"
        drag
        aria-expanded={open}
        aria-label={piece.line}
        role="button"
        tabIndex={0}
        onPointerDown={(event) => {
          dragged.current = false;
          event.currentTarget.parentElement?.classList.add("is-held");
        }}
        onTap={() => {
          if (!dragged.current) onToggle();
        }}
        {...thrown.handlers}
        onDragStart={() => {
          dragged.current = true;
          topLayer += 1;
          setLayer(topLayer);
          thrown.handlers.onDragStart();
        }}
      >
        <motion.div
          animate={thrown.lifted && !reduce ? LIFTED : RESTING}
          className="pointer-events-none"
          initial={false}
          style={{ rotate: reduce ? 0 : thrown.tilt }}
          transition={thrown.lifted ? LIFT_SPRING : LAND}
        >
          {piece.node}
        </motion.div>
        {open ? (
          <span
            className={`pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-2xl border border-foreground/10 bg-background px-3 py-1.5 text-sm text-foreground shadow-[0_8px_24px_rgb(0_0_0/0.12)] ${
              piece.y < 18 ? "top-[calc(100%+10px)]" : "bottom-[calc(100%+10px)]"
            }`}
          >
            {piece.line}
          </span>
        ) : null}
      </motion.div>
    </div>
  );
}

function FloatField() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="absolute inset-0">
      {PIECES.map((piece) => (
        <FloatPiece
          key={piece.id}
          open={open === piece.id}
          piece={piece}
          onToggle={() => setOpen((current) => (current === piece.id ? null : piece.id))}
        />
      ))}
    </div>
  );
}

function membersFor(id: SectionId): TroupeMember[] {
  switch (id) {
    case "people":
      return Object.values(people);
    case "animals":
      return Object.values(animals);
    case "effects":
      return Object.values(effects);
    case "bots":
      return Object.values(bots);
  }
}

const BOT_FEELING_LIST: BotFeeling[] = [
  "idle",
  "listening",
  "thinking",
  "working",
  "happy",
  "done",
  "angry",
  "surprised",
  "sleepy",
  "curious",
  "confused",
  "error",
];
const BOT_MATERIALS: BotMaterialName[] = ["flat", "clay", "glaze", "fluffy", "glass"];
const BOT_COLORS = [
  "#e7a15a",
  "#c47a3a",
  "#c4b5a0",
  "#ff8b6a",
  "#e26d9a",
  "#f4d35e",
  "#7eb6ff",
  "#d5e4ff",
  "#ef6f4c",
  "#f0c9b0",
  "#b7a6ff",
  "#8fd0b4",
];

function snippet(
  seed: string,
  variant: ShaderVariant,
  animated: boolean,
  body: BotVariant | "circle",
  material: BotMaterialName,
  feeling: BotFeeling,
  color: string,
  face: boolean,
): string {
  const motion = animated ? ", animated: true" : "";
  if (body === "circle") {
    const worn = face ? `, face: true, feeling: "${feeling}"` : "";
    return `<Avatar
  seed="${seed || "user"}"
  appearance={{ engine: "shader", variant: "${variant}"${worn}${motion} }}
/>`;
  }
  return `<Avatar
  seed="${seed || "user"}"
  appearance={{
    engine: "bot",
    body: "${body}",
    material: "${material}",
    feeling: "${feeling}",
    color: "${color}"${motion},
  }}
/>`;
}

function ColorSwatches({ color, onChange }: { color: string; onChange: (next: string) => void }) {
  const current = color.toLowerCase();
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {BOT_COLORS.map((swatch) => (
        <button
          key={swatch}
          type="button"
          aria-label={swatch}
          aria-pressed={current === swatch}
          onClick={() => onChange(swatch)}
          className={`size-7 rounded-full ${
            current === swatch ? "ring-2 ring-brand ring-offset-2 ring-offset-background" : ""
          }`}
          style={{ background: swatch }}
        />
      ))}
      <label className="relative size-7 cursor-pointer overflow-hidden rounded-full ring-1 ring-foreground/15">
        <span className="sr-only">Custom color</span>
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(color) ? color : "#e7a15a"}
          onChange={(event) => onChange(event.target.value)}
          className="absolute -inset-1 size-9 cursor-pointer border-0 bg-transparent p-0"
        />
      </label>
    </div>
  );
}

function MemberTile({ member }: { member: TroupeMember }) {
  return (
    <article className="flex flex-col items-center gap-3 text-center">
      <Avatar member={member} size={112} />
      <div>
        <h3 className="text-sm font-medium tracking-tight text-foreground">{member.name}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{member.role ?? member.species}</p>
      </div>
    </article>
  );
}

function ShaderStudio({ live }: { live: boolean }) {
  return (
    <div className="flex flex-col gap-10">
      {VARIANTS.map((variant) => (
        <div key={variant} className="grid items-center gap-4 sm:grid-cols-[140px_1fr]">
          <div>
            <h3 className="text-lg tracking-tight text-foreground">{variant}</h3>
            <p className="font-mono text-[11px] text-muted-foreground">shaderStyles.{variant}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            {SHADER_DEMO_SEEDS.map((seed) => (
              <div key={seed} className="flex flex-col items-center gap-2">
                <Avatar
                  seed={seed}
                  appearance={{ engine: "shader", variant, animated: live }}
                  size={88}
                />
                <span className="font-mono text-[11px] text-muted-foreground">{seed}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function BotsStudio({ live }: { live: boolean }) {
  const bodies = Object.values(botStyles);
  const [body, setBody] = useState<BotVariant>("shell");
  const [material, setMaterial] = useState<BotMaterialName>("glaze");
  const [feeling, setFeeling] = useState<BotFeeling>("happy");
  const [color, setColor] = useState("#e7a15a");
  const [copied, setCopied] = useState(false);
  const code = snippet("editor", "mesh", live, body, material, feeling, color, false);

  return (
    <div className="flex flex-col gap-16">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div>
          <p className="text-sm font-medium text-foreground">Body</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            {bodies.map((style) => {
              const selected = style.body === body;
              return (
                <button
                  key={style.body}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setBody(style.body);
                    setMaterial(style.material);
                    setColor(style.color);
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    className={
                      selected ? "rounded-full ring-2 ring-brand ring-offset-2 ring-offset-background" : ""
                    }
                  >
                    <Avatar seed={style.body} appearance={{ ...style, animated: false }} size={52} />
                  </span>
                  <span className="text-[11px] text-muted-foreground">{style.body}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-8 text-sm font-medium text-foreground">Material</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            {BOT_MATERIALS.map((item) => {
              const selected = item === material;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setMaterial(item)}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    className={
                      selected ? "rounded-full ring-2 ring-brand ring-offset-2 ring-offset-background" : ""
                    }
                  >
                    <Avatar
                      seed={`${body}-${item}`}
                      appearance={{
                        engine: "bot",
                        body,
                        material: item,
                        feeling: "idle",
                        animated: false,
                        color,
                      }}
                      size={52}
                    />
                  </span>
                  <span className="text-[11px] text-muted-foreground">{item}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-8 text-sm font-medium text-foreground">Color</p>
          <ColorSwatches color={color} onChange={setColor} />

          <p className="mt-8 text-sm font-medium text-foreground">Feeling</p>
          <div className="mt-3 inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-smooth-200 p-1">
            {BOT_FEELING_LIST.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={feeling === item}
                onClick={() => setFeeling(item)}
                className={`rounded-md px-3 py-1 text-sm ${
                  feeling === item ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center">
          <Avatar
            seed="editor"
            appearance={{
              engine: "bot",
              body,
              material,
              feeling,
              animated: live,
              followPointer: live,
              color,
            }}
            size={220}
          />
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            {body} · {material} · {color}
          </p>
        </div>
        <div className="lg:col-span-2">
          <pre className="overflow-x-auto rounded-xl border border-foreground/10 bg-smooth-100 px-5 py-4 font-mono text-[13px] leading-relaxed text-foreground/80">
            {code}
          </pre>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(code).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1200);
              });
            }}
            className="mt-3 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? "Copied" : "Copy snippet"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 sm:grid-cols-5">
        {bodies.map((style) => (
          <div key={style.body} className="flex flex-col items-center gap-3 text-center">
            <Avatar
              seed={style.body}
              appearance={{ ...style, animated: live, followPointer: live }}
              size={120}
            />
            <div>
              <h3 className="text-sm text-foreground">{style.body}</h3>
              <p className="font-mono text-[11px] text-muted-foreground">{style.material}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-lg tracking-tight text-foreground">Feelings</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Same pebble. Thinking, sleep, confusion and error replace the body. The rest keep it and move.
        </p>
        <div className="mt-6 flex flex-wrap gap-6">
          {BOT_FEELING_LIST.map((feeling) => (
            <div key={feeling} className="flex flex-col items-center gap-2">
              <Avatar
                seed="pebble"
                appearance={{
                  engine: "bot",
                  body: "pebble",
                  material: "clay",
                  feeling,
                  animated: live,
                  color: "#c4b5a0",
                }}
                size={88}
              />
              <span className="font-mono text-[11px] text-muted-foreground">{feeling}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg tracking-tight text-foreground">Materials</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Same shell. Clay is dry and chalky. Glaze is a ceramic coat: the color, a white reflection, and a fine crackle. Fluffy is soft, glass is clear.
        </p>
        <div className="mt-6 flex flex-wrap gap-8">
          {BOT_MATERIALS.map((material) => (
            <div key={material} className="flex flex-col items-center gap-2">
              <Avatar
                seed="shell"
                appearance={{
                  engine: "bot",
                  body: "shell",
                  material,
                  feeling: "happy",
                  animated: live,
                  color: "#e7a15a",
                }}
                size={120}
              />
              <span className="font-mono text-[11px] text-muted-foreground">{material}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Playground() {
  const [seed, setSeed] = useState("maya");
  const [variant, setVariant] = useState<ShaderVariant>("mesh");
  const [body, setBody] = useState<BotVariant | "circle">("circle");
  const [material, setMaterial] = useState<BotMaterialName>("flat");
  const [feeling, setFeeling] = useState<BotFeeling>("idle");
  const [animated, setAnimated] = useState(false);
  const [color, setColor] = useState("#c4b5a0");
  const [copied, setCopied] = useState(false);
  const [face, setFace] = useState(false);
  const code = snippet(seed, variant, animated, body, material, feeling, color, face);
  const appearance =
    body === "circle"
      ? {
          engine: "shader" as const,
          variant,
          animated,
          ...(face ? { face: true as const, feeling } : {}),
        }
      : {
          engine: "bot" as const,
          body,
          material,
          feeling,
          animated,
          followPointer: animated,
          color,
        };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-smooth-100">
      <div className="flex min-h-[560px] flex-col items-center justify-center px-6 py-16 lg:min-h-[720px] lg:px-8 lg:pr-[320px]">
        <p className="mb-8 text-sm text-muted-foreground">Playground</p>
        <Avatar seed={seed || "user"} appearance={appearance} size={260} />
        <p className="mt-6 font-serif text-3xl tracking-[-0.02em] text-foreground">{seed || "user"}</p>
        <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
          Same seed, another face. Leave it still unless the screen is meant to move.
        </p>
      </div>

      <aside className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto border-t border-foreground/10 bg-background p-4 lg:absolute lg:top-4 lg:right-4 lg:bottom-4 lg:w-[292px] lg:rounded-[14px] lg:border lg:shadow-[0_4px_20px_rgb(0_0_0/0.08)]">
        <label className="flex h-9 items-center justify-between gap-3 rounded-lg bg-foreground/[0.04] px-3" htmlFor="seed">
          <span className="text-[13px] text-foreground/60">Name</span>
          <input
            id="seed"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
            spellCheck={false}
            className="w-32 bg-transparent text-right font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground"
            placeholder="maya"
          />
        </label>

        <div className="flex w-full rounded-lg bg-smooth-200 p-1">
          <button
            type="button"
            onClick={() => setAnimated(false)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm ${
              animated ? "text-muted-foreground" : "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
            }`}
          >
            Still
          </button>
          <button
            type="button"
            onClick={() => setAnimated(true)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm ${
              animated ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground"
            }`}
          >
            Live
          </button>
        </div>

        <p className="text-sm font-medium text-foreground">Body</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <button
            type="button"
            onClick={() => setBody("circle")}
            aria-pressed={body === "circle"}
            className="flex flex-col items-center gap-2"
          >
            <span
              className={
                body === "circle" ? "rounded-full ring-2 ring-brand ring-offset-2 ring-offset-background" : ""
              }
            >
              <Avatar seed={seed || "user"} appearance={{ engine: "shader", variant }} size={56} />
            </span>
            <span className="text-[11px] text-muted-foreground">circle</span>
          </button>
          {Object.values(botStyles).map((style) => {
            const selected = style.body === body;
            return (
              <button
                key={style.body}
                type="button"
                onClick={() => {
                  setBody(style.body);
                  setMaterial(style.material);
                  setFeeling("idle");
                  setColor(style.color);
                  setAnimated(true);
                }}
                aria-pressed={selected}
                className="flex flex-col items-center gap-2"
              >
                <span
                  className={
                    selected ? "rounded-full ring-2 ring-brand ring-offset-2 ring-offset-background" : ""
                  }
                >
                  <Avatar
                    seed={style.body}
                    appearance={{ ...style, animated: false }}
                    size={56}
                  />
                </span>
                <span className="text-[11px] text-muted-foreground">{style.body}</span>
              </button>
            );
          })}
        </div>

        {body === "circle" ? (
          <>
        <div className="mt-2 flex w-full rounded-lg bg-smooth-200 p-1">
          <button
            type="button"
            onClick={() => setFace(false)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm ${
              face ? "text-muted-foreground" : "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
            }`}
          >
            Field
          </button>
          <button
            type="button"
            onClick={() => setFace(true)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm ${
              face ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground"
            }`}
          >
            Face
          </button>
        </div>
        <p className="mt-8 text-sm font-medium text-foreground">Fill</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {VARIANTS.map((item) => {
            const selected = item === variant;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setVariant(item)}
                aria-pressed={selected}
                className="flex flex-col items-center gap-2"
              >
                <span
                  className={
                    selected ? "rounded-full ring-2 ring-brand ring-offset-2 ring-offset-background" : ""
                  }
                >
                  <Avatar
                    seed={seed || "user"}
                    appearance={{ engine: "shader", variant: item }}
                    size={56}
                  />
                </span>
            <span className="text-[11px] text-muted-foreground">{item}</span>
          </button>
            );
          })}
        </div>
        {face ? (
          <>
            <p className="mt-8 text-sm font-medium text-foreground">Feeling</p>
            <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-smooth-200 p-1">
              {BOT_FEELING_LIST.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFeeling(item)}
                  className={`rounded-md px-3 py-1 text-sm ${
                    feeling === item
                      ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </>
        ) : null}
          </>
        ) : (
          <div className="mt-8 flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">Material</p>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                {BOT_MATERIALS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={material === item}
                    onClick={() => setMaterial(item)}
                    className="flex flex-col items-center gap-2"
                  >
                    <span
                      className={
                        material === item
                          ? "rounded-full ring-2 ring-brand ring-offset-2 ring-offset-background"
                          : ""
                      }
                    >
                      <Avatar
                        seed={`${body}-${item}`}
                        appearance={{
                          engine: "bot",
                          body,
                          material: item,
                          feeling: "idle",
                          animated: false,
                          color,
                        }}
                        size={52}
                      />
                    </span>
                    <span className="text-[11px] text-muted-foreground">{item}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Color</p>
              <ColorSwatches color={color} onChange={setColor} />
            </div>
            <p className="text-sm font-medium text-foreground">Feeling</p>
            <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-smooth-200 p-1">
              {BOT_FEELING_LIST.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFeeling(item)}
                  className={`rounded-md px-3 py-1 text-sm ${
                    feeling === item ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        <pre className="overflow-x-auto rounded-lg bg-foreground/[0.04] px-3 py-2 font-mono text-[11px] leading-relaxed text-foreground/80">
          {code}
        </pre>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(code).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1200);
            });
          }}
          className="self-start text-xs text-muted-foreground hover:text-foreground"
        >
          {copied ? "Copied" : "Copy snippet"}
        </button>
      </aside>
    </div>
  );
}

function UserTable() {
  return (
    <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-smooth-100">
      <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-muted-foreground">
        <span>People</span>
        <span>6</span>
      </div>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Sample user table with still avatars</caption>
        <tbody>
          <tr className="border-b border-border">
            <td className="w-16 py-3 pl-5">
              <Avatar member={people.mayaSolis} size={36} />
            </td>
            <td className="py-3 text-foreground">Maya Solis</td>
            <td className="hidden py-3 text-muted-foreground sm:table-cell">Product designer</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">maya</td>
          </tr>
          <tr className="border-b border-border">
            <td className="py-3 pl-5">
              <Avatar seed="avery" appearance={shaderStyles.mesh} size={36} />
            </td>
            <td className="py-3 text-foreground">Avery Chen</td>
            <td className="hidden py-3 text-muted-foreground sm:table-cell">Support</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">avery</td>
          </tr>
          <tr className="border-b border-border">
            <td className="py-3 pl-5">
              <Avatar member={people.hanaPark} size={36} />
            </td>
            <td className="py-3 text-foreground">Hana Park</td>
            <td className="hidden py-3 text-muted-foreground sm:table-cell">Researcher</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">hana</td>
          </tr>
          <tr className="border-b border-border">
            <td className="py-3 pl-5">
              <Avatar
                seed="guest-14"
                appearance={{
                  engine: "bot",
                  body: "pebble",
                  material: "clay",
                  feeling: "idle",
                  animated: false,
                  color: "#c4b5a0",
                }}
                size={36}
              />
            </td>
            <td className="py-3 text-foreground">Guest 14</td>
            <td className="hidden py-3 text-muted-foreground sm:table-cell">Viewer</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">guest-14</td>
          </tr>
          <tr className="border-b border-border">
            <td className="py-3 pl-5">
              <Avatar member={animals.mapleGolden} size={36} />
            </td>
            <td className="py-3 text-foreground">Maple</td>
            <td className="hidden py-3 text-muted-foreground sm:table-cell">Support mascot</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">maple</td>
          </tr>
          <tr>
            <td className="py-3 pl-5">
              <Avatar seed="nils" appearance={shaderStyles.waves} size={36} />
            </td>
            <td className="py-3 text-foreground">Nils Berg</td>
            <td className="hidden py-3 text-muted-foreground sm:table-cell">Data</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted-foreground">nils</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function CastGallery() {
  const [section, setSection] = useState<SectionId>("people");
  const [shadersLive, setShadersLive] = useState(false);
  const [botsLive, setBotsLive] = useState(true);
  const members = useMemo(() => membersFor(section), [section]);
  const counts = useMemo(
    () =>
      Object.fromEntries(SECTIONS.map((s) => [s.id, membersFor(s.id).length])) as Record<
        SectionId,
        number
      >,
    [],
  );
  const current = SECTIONS.find((s) => s.id === section);

  return (
    <div className="min-h-screen">
      <nav
        aria-label="Page"
        className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2"
      >
        <div className="flex items-center gap-1 rounded-2xl border border-foreground/10 bg-background/90 p-1.5 shadow-[0_4px_20px_rgb(0_0_0/0.08)] backdrop-blur-md">
          <a href="#top" className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground">
            Troupe
          </a>
          <span aria-hidden="true" className="h-5 w-px bg-border" />
          <a href="#play" className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">
            Play
          </a>
          <a href="#cast" className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">
            Cast
          </a>
          <a
            href="https://github.com/educlopez/troupe"
            className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            GitHub
          </a>
        </div>
      </nav>

      <main id="top" className="mx-auto max-w-5xl px-5 pb-28 sm:px-8">
        <section className="troupe-hero relative left-1/2 min-h-[78vh] w-screen -translate-x-1/2 overflow-hidden">
          <FloatField />
          <div className="pointer-events-none relative z-10 mx-auto flex min-h-[78vh] max-w-xl flex-col items-center justify-center px-6 text-center">
            <h1 className="font-serif text-6xl tracking-[-0.02em] text-foreground sm:text-8xl">
              Troupe
            </h1>
            <p className="mt-5 max-w-md text-lead leading-relaxed text-muted-foreground">
              A named cast for the interface. People, animals, and shaders that stay still in a list.
            </p>
            <p className="mt-6">
              <code className="rounded-md bg-smooth-200 px-2.5 py-1 font-mono text-sm text-foreground">
                npm install troupe-avatars
              </code>
            </p>
          </div>
        </section>

        <section id="play" className="scroll-mt-8 py-16">
          <Playground />
        </section>

        <section className="border-t border-border py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[280px_1fr]">
            <div>
              <p className="text-sm text-muted-foreground">In a list</p>
              <h2 className="mt-2 font-serif text-4xl leading-[1.05] tracking-tight text-foreground">
                Quiet on purpose.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Photos for people you know. A frozen shader for everyone else. Nothing in this table is animating.
              </p>
            </div>
            <UserTable />
          </div>
        </section>

        <section id="cast" className="scroll-mt-16 border-t border-border pt-16">
          <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Cast</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight text-foreground">
                {current?.label}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">{current?.blurb}</p>
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-smooth-200 p-1">
              {SECTIONS.map((s) => {
                const active = section === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSection(s.id)}
                    className={`rounded-md px-3 py-1.5 text-sm ${
                      active ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {s.label}
                    <span className={`ml-1.5 font-mono text-xs ${active ? "text-muted-foreground" : ""}`}>
                      {counts[s.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {section === "effects" ? (
            <div>
              <div className="mb-8 inline-flex rounded-lg bg-smooth-200 p-1">
                <button
                  type="button"
                  onClick={() => setShadersLive(false)}
                  className={`rounded-md px-4 py-1.5 text-sm ${
                    shadersLive ? "text-muted-foreground" : "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                  }`}
                >
                  Still
                </button>
                <button
                  type="button"
                  onClick={() => setShadersLive(true)}
                  className={`rounded-md px-4 py-1.5 text-sm ${
                    shadersLive ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground"
                  }`}
                >
                  Live
                </button>
              </div>
              <ShaderStudio live={shadersLive} />
            </div>
          ) : section === "bots" ? (
            <div>
              <div className="mb-8 inline-flex rounded-lg bg-smooth-200 p-1">
                <button
                  type="button"
                  onClick={() => setBotsLive(false)}
                  className={`rounded-md px-4 py-1.5 text-sm ${
                    botsLive ? "text-muted-foreground" : "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                  }`}
                >
                  Still
                </button>
                <button
                  type="button"
                  onClick={() => setBotsLive(true)}
                  className={`rounded-md px-4 py-1.5 text-sm ${
                    botsLive ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)]" : "text-muted-foreground"
                  }`}
                >
                  Live
                </button>
              </div>
              <BotsStudio live={botsLive} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {members.map((member) => (
                <MemberTile key={member.id} member={member} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-8 pb-28 text-caption text-muted-foreground sm:px-8">
          <p>MIT. Photos ship in the package. Shaders are drawn here.</p>
          <a href="https://github.com/educlopez/troupe" className="hover:text-foreground">
            github.com/educlopez/troupe
          </a>
        </div>
      </footer>
    </div>
  );
}
