"use client";

import { mountAvatar, type MountedAvatar } from "open-bot-avatar/dom";
import { fluffy } from "open-bot-avatar/materials/fluffy";
import { glass } from "open-bot-avatar/materials/glass";
import { useEffect, useRef, type ReactElement } from "react";
import { hashCode } from "../hash";
import type { BotFeeling, BotMaterialName, BotVariant } from "../types";
import { BOT_FACES } from "./bot-faces";
import { BOT_FEELINGS } from "./bot-feelings";
import { clay, glaze } from "./bot-finish";
import { paintField } from "./bot-field";

type BotProps = {
  seed: string;
  body: BotVariant;
  material?: BotMaterialName;
  feeling?: BotFeeling;
  animated?: boolean;
  color?: string;
  followPointer?: boolean;
  size: number;
  title?: string;
};

const MATERIALS = {
  flat: "flat",
  clay,
  glaze,
  fluffy,
  glass,
} as const;

function stillGaze(seed: string): { x: number; y: number } {
  const n = Math.abs(hashCode(seed));
  return {
    x: ((n % 9) - 4) / 5,
    y: (Math.floor(n / 9) % 5 - 2) / 5,
  };
}

export function BotAvatar({
  seed,
  body,
  material = "flat",
  feeling = "idle",
  animated = false,
  color = "#b7a6ff",
  followPointer = false,
  size,
  title,
}: BotProps): ReactElement {
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = field.current;
    const halo = animated && (feeling === "working" || feeling === "done");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canvas || !halo || reduced) {
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }
    let frame = 0;
    const draw = (now: number) => {
      paintField(canvas, size, color, feeling, now / 1000);
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, [animated, feeling, color, size]);

  useEffect(() => {
    const node = host.current;
    const definition = BOT_FACES[body];
    if (!node || !definition) return;
    let mounted: MountedAvatar | null = mountAvatar(node, {
      definition,
      color,
      material: MATERIALS[material],
      state: BOT_FEELINGS[feeling],
      mood: feeling === "happy" || feeling === "done" ? "happy" : "neutral",
      depth: 8,
      still: !animated,
      followPointer: animated && followPointer,
      lookAt: animated ? null : stillGaze(seed),
      reducedMotion: "system",
      label: title ?? seed,
    });
    return () => {
      mounted?.destroy();
      mounted = null;
    };
  }, [seed, body, material, feeling, animated, color, followPointer, title]);

  return (
    <div style={{ width: size, height: size, position: "relative", overflow: "hidden" }}>
      <div ref={host} style={{ width: "100%", height: "100%" }} />
      <canvas
        ref={field}
        aria-hidden
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 }}
      />
    </div>
  );
}
