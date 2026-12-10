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
import { useMemo, useState } from "react";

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

const STAGE = [
  { key: "maya", node: <Avatar member={people.mayaSolis} size={104} /> },
  { key: "mesh", node: <Avatar seed="avery" appearance={shaderStyles.mesh} size={104} /> },
  { key: "maple", node: <Avatar member={animals.mapleGolden} size={104} /> },
  { key: "swirl", node: <Avatar seed="nils" appearance={shaderStyles.swirl} size={104} /> },
  { key: "hana", node: <Avatar member={people.hanaPark} size={104} /> },
  {
    key: "bot",
    node: (
      <Avatar
        seed="cleo"
        appearance={{ engine: "bot", body: "pebble", material: "clay", feeling: "idle", animated: false, color: "#c4b5a0" }}
        size={104}
      />
    ),
  },
];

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
): string {
  const motion = animated ? ", animated: true" : "";
  if (body === "circle") {
    return `<Avatar
  seed="${seed || "user"}"
  appearance={{ engine: "shader", variant: "${variant}"${motion} }}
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
            current === swatch ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
          }`}
          style={{ background: swatch }}
        />
      ))}
      <label className="relative size-7 cursor-pointer overflow-hidden rounded-full ring-1 ring-white/25">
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
        <h3 className="text-sm font-medium tracking-tight text-ink">{member.name}</h3>
        <p className="mt-0.5 text-xs text-muted">{member.role ?? member.species}</p>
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
            <h3 className="text-lg tracking-tight text-ink">{variant}</h3>
            <p className="font-mono text-[11px] text-muted">shaderStyles.{variant}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            {SHADER_DEMO_SEEDS.map((seed) => (
              <div key={seed} className="flex flex-col items-center gap-2">
                <Avatar
                  seed={seed}
                  appearance={{ engine: "shader", variant, animated: live }}
                  size={88}
                />
                <span className="font-mono text-[11px] text-muted">{seed}</span>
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
  const code = snippet("editor", "mesh", live, body, material, feeling, color);

  return (
    <div className="flex flex-col gap-16">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div>
          <p className="text-sm text-muted">Body</p>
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
                      selected ? "rounded-full ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
                    }
                  >
                    <Avatar seed={style.body} appearance={{ ...style, animated: false }} size={52} />
                  </span>
                  <span className="text-[11px] text-muted">{style.body}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-8 text-sm text-muted">Material</p>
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
                      selected ? "rounded-full ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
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
                  <span className="text-[11px] text-muted">{item}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-8 text-sm text-muted">Color</p>
          <ColorSwatches color={color} onChange={setColor} />

          <p className="mt-8 text-sm text-muted">Feeling</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {BOT_FEELING_LIST.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={feeling === item}
                onClick={() => setFeeling(item)}
                className={`rounded-full px-3 py-1 text-sm ${
                  feeling === item ? "bg-ink text-paper" : "text-muted"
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
          <p className="mt-4 font-mono text-xs text-muted">
            {body} · {material} · {color}
          </p>
        </div>
        <div className="lg:col-span-2">
          <pre className="overflow-x-auto rounded-2xl bg-mist px-5 py-4 font-mono text-[13px] leading-relaxed text-ink/80">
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
            className="mt-3 text-xs text-muted hover:text-ink"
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
              <h3 className="text-sm text-ink">{style.body}</h3>
              <p className="font-mono text-[11px] text-muted">{style.material}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-lg tracking-tight text-ink">Feelings</h3>
        <p className="mt-1 text-sm text-muted">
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
              <span className="font-mono text-[11px] text-muted">{feeling}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg tracking-tight text-ink">Materials</h3>
        <p className="mt-1 text-sm text-muted">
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
              <span className="font-mono text-[11px] text-muted">{material}</span>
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
  const code = snippet(seed, variant, animated, body, material, feeling, color);
  const appearance =
    body === "circle"
      ? { engine: "shader" as const, variant, animated }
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
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div>
        <label className="block text-sm text-muted" htmlFor="seed">
          Name or id
        </label>
        <input
          id="seed"
          value={seed}
          onChange={(event) => setSeed(event.target.value)}
          spellCheck={false}
          className="mt-2 w-full border-b border-white/15 bg-transparent pb-2 text-2xl tracking-tight text-ink outline-none placeholder:text-white/25 focus:border-white/50"
          placeholder="maya"
        />

        <p className="mt-8 text-sm text-muted">Body</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <button
            type="button"
            onClick={() => setBody("circle")}
            aria-pressed={body === "circle"}
            className="flex flex-col items-center gap-2"
          >
            <span
              className={
                body === "circle" ? "rounded-full ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
              }
            >
              <Avatar seed={seed || "user"} appearance={{ engine: "shader", variant }} size={56} />
            </span>
            <span className="text-[11px] text-muted">circle</span>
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
                    selected ? "rounded-full ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
                  }
                >
                  <Avatar
                    seed={style.body}
                    appearance={{ ...style, animated: false }}
                    size={56}
                  />
                </span>
                <span className="text-[11px] text-muted">{style.body}</span>
              </button>
            );
          })}
        </div>

        {body === "circle" ? (
          <>
        <p className="mt-8 text-sm text-muted">Fill</p>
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
                    selected ? "rounded-full ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
                  }
                >
                  <Avatar
                    seed={seed || "user"}
                    appearance={{ engine: "shader", variant: item }}
                    size={56}
                  />
                </span>
                <span className="text-[11px] text-muted">{item}</span>
              </button>
            );
          })}
        </div>
          </>
        ) : (
          <div className="mt-8 flex flex-col gap-4">
            <div>
              <p className="text-sm text-muted">Material</p>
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
                          ? "rounded-full ring-2 ring-ink ring-offset-2 ring-offset-paper"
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
                    <span className="text-[11px] text-muted">{item}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-muted">Color</p>
              <ColorSwatches color={color} onChange={setColor} />
            </div>
            <p className="text-sm text-muted">Feeling</p>
            <div className="flex flex-wrap gap-2">
              {BOT_FEELING_LIST.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFeeling(item)}
                  className={`rounded-full px-3 py-1 text-sm ${
                    feeling === item ? "bg-ink text-paper" : "text-muted"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 inline-flex rounded-full bg-white/6 p-1">
          <button
            type="button"
            onClick={() => setAnimated(false)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              animated ? "text-muted" : "bg-ink text-paper"
            }`}
          >
            Still
          </button>
          <button
            type="button"
            onClick={() => setAnimated(true)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              animated ? "bg-ink text-paper" : "text-muted"
            }`}
          >
            Live
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <Avatar seed={seed || "user"} appearance={appearance} size={220} />
        <p className="mt-4 text-sm text-ink">{seed || "user"}</p>
      </div>
      <div className="lg:col-span-2">
        <pre className="overflow-x-auto rounded-2xl bg-mist px-5 py-4 font-mono text-[13px] leading-relaxed text-ink/80">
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
          className="mt-3 text-xs text-muted hover:text-ink"
        >
          {copied ? "Copied" : "Copy snippet"}
        </button>
      </div>
    </div>
  );
}

function UserTable() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#141512]">
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-3 text-xs text-muted">
        <span>People</span>
        <span>6</span>
      </div>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Sample user table with still avatars</caption>
        <tbody>
          <tr className="border-b border-white/6">
            <td className="w-16 py-3 pl-5">
              <Avatar member={people.mayaSolis} size={36} />
            </td>
            <td className="py-3 text-ink">Maya Solis</td>
            <td className="hidden py-3 text-muted sm:table-cell">Product designer</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted">maya</td>
          </tr>
          <tr className="border-b border-white/6">
            <td className="py-3 pl-5">
              <Avatar seed="avery" appearance={shaderStyles.mesh} size={36} />
            </td>
            <td className="py-3 text-ink">Avery Chen</td>
            <td className="hidden py-3 text-muted sm:table-cell">Support</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted">avery</td>
          </tr>
          <tr className="border-b border-white/6">
            <td className="py-3 pl-5">
              <Avatar member={people.hanaPark} size={36} />
            </td>
            <td className="py-3 text-ink">Hana Park</td>
            <td className="hidden py-3 text-muted sm:table-cell">Researcher</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted">hana</td>
          </tr>
          <tr className="border-b border-white/6">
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
            <td className="py-3 text-ink">Guest 14</td>
            <td className="hidden py-3 text-muted sm:table-cell">Viewer</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted">guest-14</td>
          </tr>
          <tr className="border-b border-white/6">
            <td className="py-3 pl-5">
              <Avatar member={animals.mapleGolden} size={36} />
            </td>
            <td className="py-3 text-ink">Maple</td>
            <td className="hidden py-3 text-muted sm:table-cell">Support mascot</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted">maple</td>
          </tr>
          <tr>
            <td className="py-3 pl-5">
              <Avatar seed="nils" appearance={shaderStyles.waves} size={36} />
            </td>
            <td className="py-3 text-ink">Nils Berg</td>
            <td className="hidden py-3 text-muted sm:table-cell">Data</td>
            <td className="py-3 pr-5 text-right font-mono text-xs text-muted">nils</td>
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
      <header className="sticky top-0 z-20 border-b border-white/8 bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3 sm:px-8">
          <a href="#top" className="text-sm font-medium tracking-tight text-ink">
            Troupe
          </a>
          <nav className="flex items-center gap-5 text-sm text-muted" aria-label="Page">
            <a href="#play" className="hover:text-ink">
              Play
            </a>
            <a href="#cast" className="hover:text-ink">
              Cast
            </a>
            <a
              href="https://github.com/educlopez/troupe"
              className="hover:text-ink"
            >
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-5 pb-28 sm:px-8">
        <section className="pb-8 pt-12 sm:pt-16">
          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#141512]">
            <div className="flex items-center justify-between px-5 py-3 text-xs text-muted">
              <span>troupe-avatars</span>
              <span>Still</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 px-6 pb-10 pt-4 sm:gap-7">
              {STAGE.map((item) => (
                <div key={item.key}>{item.node}</div>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-3xl text-center">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(4.5rem,12vw,8.5rem)] leading-[0.86] tracking-[-0.045em] text-ink">
              Troupe
            </h1>
            <p className="mx-auto mt-5 max-w-md text-lg leading-snug text-ink/80">
              A named cast for the interface. People, animals, and shaders that stay still in a list.
            </p>
            <p className="mt-6 font-mono text-sm text-muted">npm install troupe-avatars</p>
          </div>
        </section>

        <section id="play" className="scroll-mt-16 border-t border-white/8 py-20">
          <p className="text-sm text-muted">Playground</p>
          <h2 className="mt-2 max-w-xl font-[family-name:var(--font-display)] text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">
            Same seed, another face.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Type a name. Pick a shader. Leave it still unless the screen is meant to move.
          </p>
          <div className="mt-12">
            <Playground />
          </div>
        </section>

        <section className="border-t border-white/8 py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[280px_1fr]">
            <div>
              <p className="text-sm text-muted">In a list</p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl leading-[1.05] tracking-tight text-ink">
                Quiet on purpose.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Photos for people you know. A frozen shader for everyone else. Nothing in this table is animating.
              </p>
            </div>
            <UserTable />
          </div>
        </section>

        <section id="cast" className="scroll-mt-16 border-t border-white/8 pt-16">
          <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-muted">Cast</p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight text-ink">
                {current?.label}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-muted">{current?.blurb}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {SECTIONS.map((s) => {
                const active = section === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSection(s.id)}
                    className={`rounded-full px-3.5 py-1.5 text-sm ${
                      active ? "bg-ink text-paper" : "text-muted hover:text-ink"
                    }`}
                  >
                    {s.label}
                    <span className={`ml-1.5 font-mono text-xs ${active ? "text-paper/60" : ""}`}>
                      {counts[s.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {section === "effects" ? (
            <div>
              <div className="mb-8 inline-flex rounded-full bg-white/6 p-1">
                <button
                  type="button"
                  onClick={() => setShadersLive(false)}
                  className={`rounded-full px-4 py-1.5 text-sm ${
                    shadersLive ? "text-muted" : "bg-ink text-paper"
                  }`}
                >
                  Still
                </button>
                <button
                  type="button"
                  onClick={() => setShadersLive(true)}
                  className={`rounded-full px-4 py-1.5 text-sm ${
                    shadersLive ? "bg-ink text-paper" : "text-muted"
                  }`}
                >
                  Live
                </button>
              </div>
              <ShaderStudio live={shadersLive} />
            </div>
          ) : section === "bots" ? (
            <div>
              <div className="mb-8 inline-flex rounded-full bg-white/6 p-1">
                <button
                  type="button"
                  onClick={() => setBotsLive(false)}
                  className={`rounded-full px-4 py-1.5 text-sm ${
                    botsLive ? "text-muted" : "bg-ink text-paper"
                  }`}
                >
                  Still
                </button>
                <button
                  type="button"
                  onClick={() => setBotsLive(true)}
                  className={`rounded-full px-4 py-1.5 text-sm ${
                    botsLive ? "bg-ink text-paper" : "text-muted"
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

      <footer className="border-t border-white/8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-xs text-muted sm:px-8">
          <p>MIT. Photos ship in the package. Shaders are drawn here.</p>
          <a href="https://github.com/educlopez/troupe" className="hover:text-ink">
            github.com/educlopez/troupe
          </a>
        </div>
      </footer>
    </div>
  );
}
