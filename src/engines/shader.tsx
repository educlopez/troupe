"use client";

import { useEffect, useRef, type CSSProperties, type ReactElement } from "react";
import { hashCode } from "../hash";
import { DEFAULT_PALETTE, type ShaderVariant } from "../types";

type ShaderProps = {
  seed: string;
  variant: ShaderVariant;
  animated?: boolean;
  size: number;
  palette?: readonly string[];
  square?: boolean;
  title?: string;
  decorative?: boolean;
};

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const PRELUDE = `
precision mediump float;
uniform float u_time;
uniform float u_seed;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
varying vec2 v_uv;
`;

const FRAG: Record<ShaderVariant, string> = {
  mesh: `${PRELUDE}
float spot(vec2 p, vec2 c, float r) {
  float d = length(p - c);
  return exp(-d * d / (r * r));
}
void main() {
  vec2 p = v_uv - 0.5;
  float t = u_time;
  vec2 a = 0.22 * vec2(sin(t * 0.65 + u_seed), cos(t * 0.48 + u_seed * 1.3));
  vec2 b = 0.26 * vec2(cos(t * 0.42 + u_seed * 2.1), sin(t * 0.58 + 1.1));
  vec2 c = 0.18 * vec2(sin(t * 0.9 + 2.0), cos(t * 0.33 + u_seed));
  float w0 = spot(p, a, 0.34);
  float w1 = spot(p, b, 0.28);
  float w2 = spot(p, c, 0.30);
  float w3 = spot(p, vec2(0.0), 0.46);
  vec3 col = u_c0 * w3 + u_c1 * w0 + u_c2 * w1 + u_c3 * w2;
  col /= (w0 + w1 + w2 + w3 + 0.0001);
  gl_FragColor = vec4(col, 1.0);
}`,
  dither: `${PRELUDE}
float bayer(vec2 fc) {
  vec2 p = mod(fc, 4.0);
  float m = 0.0;
  if (p.y < 1.0) {
    m = p.x < 1.0 ? 0.0 : p.x < 2.0 ? 8.0 : p.x < 3.0 ? 2.0 : 10.0;
  } else if (p.y < 2.0) {
    m = p.x < 1.0 ? 12.0 : p.x < 2.0 ? 4.0 : p.x < 3.0 ? 14.0 : 6.0;
  } else if (p.y < 3.0) {
    m = p.x < 1.0 ? 3.0 : p.x < 2.0 ? 11.0 : p.x < 3.0 ? 1.0 : 9.0;
  } else {
    m = p.x < 1.0 ? 15.0 : p.x < 2.0 ? 7.0 : p.x < 3.0 ? 13.0 : 5.0;
  }
  return (m + 0.5) / 16.0;
}
void main() {
  vec2 dir = vec2(cos(u_seed), sin(u_seed));
  float field = dot(v_uv - 0.5, dir) + 0.5;
  field += 0.08 * sin(v_uv.y * 8.0 + u_time);
  float v = field - (bayer(gl_FragCoord.xy) - 0.5) * 0.45;
  vec3 col = v < 0.34 ? u_c0 : v < 0.62 ? u_c1 : u_c2;
  gl_FragColor = vec4(col, 1.0);
}`,
  grain: `${PRELUDE}
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
void main() {
  float n = hash(gl_FragCoord.xy + floor(u_time * 18.0));
  vec3 col = mix(u_c0, u_c1, v_uv.y);
  col = mix(col, u_c2, smoothstep(0.15, 0.9, v_uv.x));
  col += (n - 0.5) * 0.22;
  gl_FragColor = vec4(col, 1.0);
}`,
  warp: `${PRELUDE}
void main() {
  vec2 q = v_uv;
  q.x += 0.14 * sin(v_uv.y * 9.0 + u_time + u_seed);
  q.y += 0.14 * sin(v_uv.x * 9.0 - u_time * 0.75 + u_seed);
  float a = 0.5 + 0.5 * sin(q.x * 7.0 + q.y * 5.0);
  float b = 0.5 + 0.5 * sin(q.y * 11.0 - u_seed);
  vec3 col = mix(u_c0, u_c1, a);
  col = mix(col, u_c2, b * 0.7);
  gl_FragColor = vec4(col, 1.0);
}`,
  swirl: `${PRELUDE}
void main() {
  vec2 p = v_uv - 0.5;
  float r = length(p);
  float a = atan(p.y, p.x) + r * 8.0 + u_time + u_seed;
  float bands = 0.5 + 0.5 * sin(a * 3.0);
  vec3 col = mix(u_c0, u_c1, bands);
  col = mix(col, u_c2, smoothstep(0.12, 0.55, r));
  gl_FragColor = vec4(col, 1.0);
}`,
  waves: `${PRELUDE}
void main() {
  float w = 0.5 + 0.5 * sin(v_uv.x * 3.2 + sin(v_uv.y * 7.0 + u_time) + u_seed);
  float w2 = 0.5 + 0.5 * sin(v_uv.y * 5.5 - u_time * 0.65);
  vec3 col = mix(u_c0, u_c1, w);
  col = mix(col, u_c2, w2 * 0.62);
  gl_FragColor = vec4(col, 1.0);
}`,
};

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0.2, 0.25, 0.22];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function colorSet(seed: string, palette: readonly string[]): [number, number, number][] {
  const n = hashCode(seed);
  return [0, 1, 2, 3].map((i) => hexToRgb(palette[Math.abs(n + i * 3) % palette.length]!));
}

type Rgb = [number, number, number];

type Gpu = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  vertex: WebGLShader;
  buffer: WebGLBuffer;
  programs: Partial<Record<ShaderVariant, WebGLProgram>>;
};

let gpu: Gpu | null = null;
let frame = 0;
const live = new Set<(time: number) => void>();

function loop(time: number): void {
  for (const draw of live) draw(time);
  frame = live.size > 0 ? requestAnimationFrame(loop) : 0;
}

function watch(draw: (time: number) => void): () => void {
  live.add(draw);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    live.delete(draw);
  };
}

function boot(): Gpu | null {
  if (gpu && !gpu.gl.isContextLost()) return gpu;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const buffer = gl.createBuffer();
  if (!vertex || !buffer) return null;
  gl.shaderSource(vertex, VERT);
  gl.compileShader(vertex);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gpu = { gl, canvas, vertex, buffer, programs: {} };
  return gpu;
}

function programFor(variant: ShaderVariant): WebGLProgram | null {
  const current = boot();
  if (!current) return null;
  const cached = current.programs[variant];
  if (cached) return cached;
  const { gl } = current;
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!fs || !program) return null;
  gl.shaderSource(fs, FRAG[variant]);
  gl.compileShader(fs);
  gl.attachShader(program, current.vertex);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "a_pos");
  gl.linkProgram(program);
  if (
    !gl.getShaderParameter(fs, gl.COMPILE_STATUS) ||
    !gl.getProgramParameter(program, gl.LINK_STATUS)
  ) {
    console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program));
    return null;
  }
  current.programs[variant] = program;
  return program;
}

export function paintShader(
  variant: ShaderVariant,
  px: number,
  phase: number,
  time: number,
  colors: Rgb[],
  view: CanvasRenderingContext2D,
): void {
  const current = boot();
  const program = programFor(variant);
  if (!current || !program) return;
  const { gl, canvas } = current;
  if (canvas.width !== px || canvas.height !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, current.buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1f(gl.getUniformLocation(program, "u_time"), time);
  gl.uniform1f(gl.getUniformLocation(program, "u_seed"), phase);
  (["u_c0", "u_c1", "u_c2", "u_c3"] as const).forEach((name, i) => {
    const rgb = colors[i];
    if (!rgb) return;
    gl.uniform3f(gl.getUniformLocation(program, name), rgb[0], rgb[1], rgb[2]);
  });
  gl.viewport(0, 0, px, px);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  view.drawImage(canvas, 0, 0);
}

export function ShaderAvatar({
  seed,
  variant,
  animated = false,
  size,
  palette = DEFAULT_PALETTE,
  square = false,
  title,
  decorative = false,
}: ShaderProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const style: CSSProperties = {
    display: "block",
    width: size,
    height: size,
    borderRadius: square ? 0 : "50%",
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.max(2, Math.round(size * dpr));
    canvas.width = px;
    canvas.height = px;
    const view = canvas.getContext("2d");
    if (!view) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moving = animated && !reduced;
    const phase = (Math.abs(hashCode(seed)) % 10_000) / 10_000 * Math.PI * 2;
    const colors = colorSet(seed, palette);

    const draw = (time: number) => {
      const t = moving ? phase + time / 1000 : phase;
      paintShader(variant, px, phase, t, colors, view);
    };
    draw(0);
    if (!moving) return;

    let stop = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      stop();
      stop = () => {};
      if (entry?.isIntersecting) stop = watch(draw);
    });
    observer.observe(canvas);

    return () => {
      stop();
      observer.disconnect();
    };
  }, [seed, variant, animated, size, palette]);

  return (
    <canvas
      ref={canvasRef}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : (title ?? seed)}
      width={size}
      height={size}
      style={style}
    />
  );
}
