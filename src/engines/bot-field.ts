import type { BotFeeling } from "../types";

function channel(hex: string, index: number): number {
  const body = hex.replace("#", "");
  const full = body.length === 3 ? body.split("").map((c) => c + c).join("") : body;
  const value = Number.parseInt(full.slice(index * 2, index * 2 + 2), 16);
  return Number.isFinite(value) ? value : 200;
}

function light(hex: string): [number, number, number] {
  const mix = (index: number) => Math.round(channel(hex, index) * 0.28 + 255 * 0.72);
  return [mix(0), mix(1), mix(2)];
}

function arc(
  ctx: CanvasRenderingContext2D,
  radius: number,
  width: number,
  from: number,
  sweep: number,
  alpha: number,
  ink: [number, number, number],
) {
  ctx.strokeStyle = `rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${alpha})`;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(0, 0, radius, from, from + sweep);
  ctx.stroke();
}

/** A soft ring that turns in place. Its radius never depends on the clock. */
export function paintField(canvas: HTMLCanvasElement, size: number, color: string, feeling: BotFeeling, seconds: number): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const px = Math.max(1, Math.round(size * dpr));
  if (canvas.width !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, px, px);
  const ink = light(color);
  const rings = feeling === "done" ? [0.4, 0.47] : [0.44];
  const width = Math.max(1.2, px * 0.016);
  ctx.lineCap = "round";
  ctx.translate(px / 2, px / 2);
  rings.forEach((scale, index) => {
    const radius = px * scale;
    const dir = index % 2 === 0 ? 1 : -1;
    const spin = seconds * (feeling === "done" ? 0.9 : 0.7) * dir + index * 1.4;
    ctx.save();
    ctx.rotate(spin);
    arc(ctx, radius, width, 0, Math.PI * 2, 0.1, ink);
    const sweep = feeling === "done" ? 1.15 : 1.55;
    const steps = 12;
    for (let step = 0; step < steps; step += 1) {
      const t = step / (steps - 1);
      const fade = Math.sin(Math.PI * t);
      arc(ctx, radius, width * (0.55 + fade), -sweep / 2 + (sweep * step) / steps, sweep / steps + 0.04, 0.06 + 0.42 * fade * fade, ink);
    }
    ctx.restore();
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
