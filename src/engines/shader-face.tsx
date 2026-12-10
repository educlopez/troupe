import { mountAvatar, type CanvasMaterial, type MountedAvatar } from "open-bot-avatar/dom";
import { validateAvatar, type AvatarDefinition } from "open-bot-avatar";
import { useEffect, useMemo, useRef, type ReactElement } from "react";
import { hashCode } from "../hash";
import { DEFAULT_PALETTE, type BotFeeling, type ShaderVariant } from "../types";
import { paintBotEyes } from "./bot-finish";
import { BOT_FEELINGS } from "./bot-feelings";
import { paintShader } from "./shader";

function disk(cx: number, cy: number, r: number): string {
  return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z`;
}

const RAW = {
  version: 1 as const,
  id: "shader-face",
  name: "Shader",
  body: { path: disk(50, 50, 40) },
  eyes: { x: 50, y: 46, spacing: 14, scale: 1 },
};

function checked(): AvatarDefinition {
  const result = validateAvatar(RAW);
  if (!result.ok) {
    throw new Error(`troupe shader face: ${result.errors.join("; ")}`);
  }
  return result.value;
}

/** Round body. The coat is the shader; the eyes and feelings are the bot's. */
export const SHADER_FACE = checked();

type Clock = { moving: boolean; phase: number };

type VolumeLike = {
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  parts: { depth: number; height: (x: number, y: number) => number }[];
  eyePlanes?: { x: number; y: number; z: number; dzdx: number; dzdy: number }[];
};

function asVolume(shape: unknown): VolumeLike | null {
  if (!shape || typeof shape !== "object" || !("parts" in shape) || !("bounds" in shape)) return null;
  const volume = shape as VolumeLike;
  if (!volume.parts[0]?.height) return null;
  return volume;
}

function shaderCoat(
  variant: ShaderVariant,
  palette: readonly string[],
  seed: string,
  clock: Clock,
): CanvasMaterial {
  let out: HTMLCanvasElement | null = null;
  let scratch: HTMLCanvasElement | null = null;
  return {
    id: `troupe-shader-${variant}`,
    margin: 4,
    render(shape, view, look, scale) {
      // Marks ask for a coat with no eyes. Leave them to the bot, so a feeling can replace the circle.
      const volume = asVolume(shape);
      if (!volume || look.eyes.length === 0 || typeof document === "undefined") return null;
      const { bounds } = volume;
      let depth = 10;
      for (const part of volume.parts) depth = Math.max(depth, part.depth);
      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      const span = Math.hypot(
        bounds.maxX - bounds.minX,
        bounds.maxY - bounds.minY,
        Math.min(depth, bounds.maxX - bounds.minX),
      );
      const radius = span / 2 + 4;
      const pixels = Math.min(360, Math.max(96, Math.ceil(2 * radius * scale)));
      if (!out) out = document.createElement("canvas");
      if (!scratch) scratch = document.createElement("canvas");
      if (out.width !== pixels) out.width = out.height = pixels;
      if (scratch.width !== pixels) scratch.width = scratch.height = pixels;
      const ctx = out.getContext("2d");
      const source = scratch.getContext("2d");
      if (!ctx || !source) return null;
      const seconds = clock.moving ? clock.phase + performance.now() / 1000 : clock.phase;
      paintShader(variant, pixels, clock.phase, seconds, colorOf(seed, palette), source);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pixels, pixels);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pixels / 2, pixels / 2, pixels / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(scratch, 0, 0);
      ctx.restore();
      paintBotEyes(ctx, volume, view, look, pixels / (2 * radius), cx, cy, pixels);
      return { canvas: out, x: 0, y: 0, size: pixels, cx, cy, radius };
    },
  };
}

function colorOf(seed: string, palette: readonly string[]) {
  const n = hashCode(seed);
  return [0, 1, 2, 3].map((i) => {
    const hex = palette[Math.abs(n + i * 3) % palette.length] ?? "#ff6a2a";
    const h = hex.replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const value = Number.parseInt(full.slice(0, 6), 16);
    if (!Number.isFinite(value)) return [1, 0.4, 0.2] as [number, number, number];
    return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255] as [
      number,
      number,
      number,
    ];
  });
}

function stillGaze(seed: string): { x: number; y: number } {
  const n = hashCode(seed);
  return { x: ((n % 9) - 4) / 5, y: (Math.floor(n / 9) % 5 - 2) / 5 };
}

type FaceProps = {
  seed: string;
  variant: ShaderVariant;
  animated?: boolean;
  size: number;
  palette?: readonly string[];
  feeling?: BotFeeling;
  square?: boolean;
  title?: string;
};

/** A shader circle wearing the bot face. Feelings, blink and gaze come from the bot. */
export function ShaderFace({
  seed,
  variant,
  animated = false,
  size,
  palette = DEFAULT_PALETTE,
  feeling = "idle",
  square = false,
  title,
}: FaceProps): ReactElement {
  const host = useRef<HTMLDivElement>(null);
  const clock = useRef<Clock>({ moving: false, phase: 0 });
  const material = useMemo(
    () => shaderCoat(variant, palette, seed, clock.current),
    [variant, palette, seed],
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clock.current.moving = animated && !reduced;
    clock.current.phase = ((hashCode(seed) % 10_000) / 10_000) * Math.PI * 2;
  }, [animated, seed]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let mounted: MountedAvatar | null = mountAvatar(node, {
      definition: SHADER_FACE,
      color: palette[0] ?? "#ff6a2a",
      material,
      state: BOT_FEELINGS[feeling],
      mood: feeling === "happy" || feeling === "done" ? "happy" : "neutral",
      depth: 8,
      still: !animated,
      followPointer: Boolean(animated),
      lookAt: animated ? null : stillGaze(seed),
      reducedMotion: "system",
      label: title ?? seed,
    });
    return () => {
      mounted?.destroy();
      mounted = null;
    };
  }, [seed, feeling, animated, material, palette, title]);

  return (
    <div
      ref={host}
      style={{
        width: size,
        height: size,
        overflow: "hidden",
        borderRadius: square ? 0 : "50%",
      }}
    />
  );
}
