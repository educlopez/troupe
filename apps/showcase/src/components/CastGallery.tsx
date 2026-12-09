"use client";

import {
  Avatar,
  animals,
  effects,
  effectStyles,
  people,
  type EffectVariant,
  type TroupeMember,
} from "troupe-avatars";
import { useMemo, useState } from "react";

type SectionId = "people" | "animals" | "effects";

const SECTIONS: { id: SectionId; label: string; blurb: string }[] = [
  { id: "people", label: "People", blurb: "Photoreal cast for product UI" },
  { id: "animals", label: "Animals", blurb: "Dogs, cats, horses, and more" },
  {
    id: "effects",
    label: "Effects",
    blurb: "Owned abstract patterns — same seed always matches",
  },
];

const EFFECT_DEMO_SEEDS = ["maya", "ink", "bay", "rio", "leaf", "flash"];

function membersFor(id: SectionId): TroupeMember[] {
  switch (id) {
    case "people":
      return Object.values(people);
    case "animals":
      return Object.values(animals);
    case "effects":
      return Object.values(effects);
  }
}

function MemberTile({ member }: { member: TroupeMember }) {
  return (
    <article className="group flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-mist/60 ring-1 ring-ink/8 transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_-24px_rgba(26,31,28,0.45)]">
        <div className="flex h-full w-full items-center justify-center p-4 sm:p-5">
          <Avatar member={member} size={148} />
        </div>
      </div>
      <div className="px-0.5">
        <h3 className="font-[family-name:var(--font-display)] text-lg leading-tight tracking-tight text-ink">
          {member.name}
        </h3>
        <p className="mt-0.5 text-sm text-ink/55">
          {member.role ?? member.species}
          {member.appearance.engine === "photo"
            ? " · photo"
            : ` · ${member.appearance.engine}`}
        </p>
        <p className="mt-1 font-mono text-[11px] tracking-wide text-ink/40">
          {member.id}
        </p>
      </div>
    </article>
  );
}

function EffectsStudio() {
  const variants = Object.entries(effectStyles) as [
    string,
    { engine: "effect"; variant: EffectVariant },
  ][];

  return (
    <div className="flex flex-col gap-12">
      {variants.map(([key, appearance]) => (
        <div key={key}>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-ink">
                {appearance.variant}
              </h3>
              <p className="font-mono text-xs text-ink/40">effectStyles.{key}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {EFFECT_DEMO_SEEDS.map((seed) => (
              <article key={seed} className="flex flex-col gap-2">
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-mist/60 ring-1 ring-ink/8">
                  <Avatar seed={seed} appearance={appearance} size={120} />
                </div>
                <p className="text-center font-mono text-[11px] text-ink/45">
                  {seed}
                </p>
              </article>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CastGallery() {
  const [section, setSection] = useState<SectionId>("people");
  const members = useMemo(() => membersFor(section), [section]);
  const counts = useMemo(
    () =>
      Object.fromEntries(
        SECTIONS.map((s) => [s.id, membersFor(s.id).length]),
      ) as Record<SectionId, number>,
    [],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
      <header className="relative mb-14 max-w-2xl">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-leaf">
          troupe-avatars
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,8vw,5.5rem)] leading-[0.92] tracking-[-0.03em] text-ink">
          Troupe
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-ink/65 sm:text-lg">
          Named cast for UI mocks — people, animals, and generative effects.
          Install the package, copy assets, render.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#cast"
            className="inline-flex items-center rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-leaf"
          >
            Browse cast
          </a>
          <a
            href="https://github.com/educlopez/troupe"
            className="inline-flex items-center rounded-full border border-ink/15 bg-paper/50 px-5 py-2.5 text-sm font-medium text-ink/80 backdrop-blur transition hover:border-ink/30"
          >
            Package repo
          </a>
        </div>
      </header>

      <nav
        id="cast"
        className="sticky top-0 z-10 -mx-5 mb-10 flex gap-1 overflow-x-auto border-b border-ink/10 bg-paper/80 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8"
        aria-label="Cast sections"
      >
        {SECTIONS.map((s) => {
          const active = section === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                active
                  ? "bg-ink text-paper"
                  : "text-ink/60 hover:bg-ink/5 hover:text-ink"
              }`}
            >
              {s.label}
              <span
                className={`ml-2 font-mono text-xs ${active ? "text-paper/60" : "text-ink/35"}`}
              >
                {counts[s.id]}
              </span>
            </button>
          );
        })}
      </nav>

      <section aria-labelledby="section-heading">
        <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="section-heading"
              className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-ink"
            >
              {SECTIONS.find((s) => s.id === section)?.label}
            </h2>
            <p className="text-sm text-ink/55">
              {SECTIONS.find((s) => s.id === section)?.blurb}
            </p>
          </div>
          {section !== "effects" ? (
            <p className="font-mono text-xs text-ink/40">
              {members.length} members
            </p>
          ) : null}
        </div>

        {section === "effects" ? (
          <EffectsStudio />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {members.map((member) => (
              <MemberTile key={member.id} member={member} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
