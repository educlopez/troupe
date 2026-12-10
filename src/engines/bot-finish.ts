import type { CanvasMaterial, MaterialImage, MaterialLook } from "open-bot-avatar/dom";

type Rgb = [number, number, number];

type Bounds = { minX: number; maxX: number; minY: number; maxY: number };

type VolumeLike = {
  parts: { depth: number; height: (x: number, y: number) => number }[];
  bounds: Bounds;
  eyePlanes?: { x: number; y: number; z: number; dzdx: number; dzdy: number }[];
};

type View = { cY: number; sY: number; cP: number; sP: number; facing: number };

type Matrix = [number, number, number, number, number, number];

type Field = {
  texture: WebGLTexture;
  box0: [number, number];
  boxSize: [number, number];
};

const RES = 144;

const VERT = `#version 300 es
layout(location=0) in vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform vec2 uBox0;
uniform vec2 uBoxSize;
uniform vec2 uCenter;
uniform vec2 uPivot;
uniform float uRadius;
uniform float uPixels;
uniform float uGlaze;
uniform float uCap;
uniform float uCapRadius;
uniform float uCapHalf;
uniform vec3 uColor;
uniform vec3 uLight;
uniform vec3 uView;
uniform mat3 uInv;
out vec4 o;

float fieldH(vec2 xy) {
  vec2 uv = (xy - uBox0) / uBoxSize;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
  return texture(uField, uv).r;
}

float fieldSdf(vec3 p) {
  vec2 uv = (p.xy - uBox0) / uBoxSize;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 8.0;
  vec2 hg = texture(uField, uv).rg;
  if (hg.r > 0.05) return abs(p.z) - hg.r;
  return hg.g + abs(p.z) * 0.2;
}

vec3 fieldNormal(vec3 p) {
  float e = 0.9;
  float hx = fieldH(p.xy + vec2(e, 0.0)) - fieldH(p.xy - vec2(e, 0.0));
  float hy = fieldH(p.xy + vec2(0.0, e)) - fieldH(p.xy - vec2(0.0, e));
  float s = p.z < 0.0 ? -1.0 : 1.0;
  return normalize(vec3(-hx, -hy, s * e * 2.0));
}

float capSdf(vec3 p) {
  vec3 a = vec3(0.0, -uCapHalf, 0.0);
  vec3 ba = vec3(0.0, uCapHalf * 2.0, 0.0);
  vec3 pa = p - a;
  float den = max(dot(ba, ba), 1e-4);
  float h = clamp(dot(pa, ba) / den, 0.0, 1.0);
  return length(pa - ba * h) - uCapRadius;
}

float sdf(vec3 p) {
  return uCap > 0.5 ? capSdf(p) : fieldSdf(p);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float crackle(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float dist = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = vec2(hash(i + g), hash(i + g + 17.0));
      dist = min(dist, length(g + o - f));
    }
  }
  return dist;
}

vec3 shade(vec3 p, vec3 n) {
  vec3 l = normalize(uLight);
  vec3 v = normalize(uView);
  float ao = clamp(sdf(p + n * 1.8) / 1.8, 0.0, 1.0);
  if (uGlaze > 0.5) {
    float ndl = clamp(dot(n, l), 0.0, 1.0);
    float ndv = clamp(dot(n, v), 0.0, 1.0);
    vec3 h = normalize(l + v);
    float broad = pow(clamp(dot(n, h), 0.0, 1.0), 22.0);
    vec3 window = normalize(v + vec3(0.32, 0.46, 0.28));
    float spot = pow(clamp(dot(n, window), 0.0, 1.0), 64.0);
    float rim = pow(1.0 - ndv, 2.6);
    float lines = smoothstep(0.11, 0.035, crackle(p.xy * 0.2));
    float specks = step(0.86, noise(p.xy * 3.6));
    vec3 body = uColor * (0.7 + 0.3 * ndl);
    body = mix(body, body * vec3(0.55, 0.62, 0.66), lines * 0.65);
    body = mix(body, body * 0.45, specks);
    body *= mix(0.95, 1.0, ao);
    vec3 col = body * (1.0 - max(spot, broad * 0.45));
    col += vec3(1.0) * spot;
    col += mix(body, vec3(1.0), 0.72) * broad * 0.42;
    col += vec3(1.0) * rim * 0.22;
    return col;
  }
  float grain = noise(p.xy * 2.2);
  float streak = noise(vec2(p.x * 0.28, p.y * 0.62));
  float e = 0.42;
  float dx = noise((p.xy + vec2(e, 0.0)) * 2.2) - noise((p.xy - vec2(e, 0.0)) * 2.2);
  float dy = noise((p.xy + vec2(0.0, e)) * 2.2) - noise((p.xy - vec2(0.0, e)) * 2.2);
  n = normalize(n + vec3(dx * 0.55, dy, 0.0) * 0.7);
  float ndl = dot(n, l);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float wrap = clamp(ndl * 0.45 + 0.55, 0.0, 1.0);
  vec3 albedo = uColor * mix(vec3(0.9, 0.84, 0.78), vec3(1.04, 0.98, 0.93), streak);
  albedo *= 0.94 + 0.06 * grain;
  float dust = pow(1.0 - ndv, 2.0) * 0.08;
  vec3 body = albedo * (0.32 + 0.68 * wrap) * mix(0.75, 1.0, ao);
  return body + albedo * dust;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uPixels - gl_FragCoord.y);
  vec2 view = uCenter + (frag / uPixels - 0.5) * (2.0 * uRadius);
  vec3 dir = normalize(uInv * vec3(0.0, 0.0, -1.0));
  vec3 ro = uInv * vec3(view - uPivot, 28.0) + vec3(uPivot, 0.0);
  float t = 0.0;
  float d = 4.0;
  vec3 p = ro;
  for (int i = 0; i < 80; i++) {
    p = ro + dir * t;
    d = sdf(p);
    if (d < 0.08) break;
    t += max(d * 0.9, 0.12);
    if (t > 70.0) break;
  }
  if (d > 0.2) {
    o = vec4(0.0);
    return;
  }
  vec3 n;
  if (uCap > 0.5) {
    vec2 e = vec2(0.35, 0.0);
    n = normalize(vec3(sdf(p + e.xyy) - sdf(p - e.xyy), sdf(p + e.yxy) - sdf(p - e.yxy), sdf(p + e.yyx) - sdf(p - e.yyx)));
  } else {
    n = fieldNormal(p);
  }
  float aa = smoothstep(0.32, 0.02, d);
  o = vec4(shade(p, n), aa);
}
`;

const paths = new Map<string, Path2D>();

function pathOf(d: string): Path2D {
  let path = paths.get(d);
  if (!path) {
    if (paths.size > 240) paths.clear();
    path = new Path2D(d);
    paths.set(d, path);
  }
  return path;
}

function parseHex(input: string): Rgb {
  const hex = input.trim().replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (!Number.isFinite(value) || full.length < 6) return [180, 176, 168];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function planeMatrix(view: View, z: number, pivot: [number, number]): Matrix {
  const [cx, cy] = pivot;
  return [
    view.cY,
    view.sY * view.sP,
    0,
    view.cP,
    cx - view.cY * cx + view.sY * z,
    cy - view.cP * cy - view.sY * view.sP * cx - view.cY * view.sP * z,
  ];
}

function eyeMatrix(
  view: View,
  plane: { x: number; y: number; z: number; dzdx: number; dzdy: number },
  pivot: [number, number],
): Matrix {
  const m = planeMatrix(view, plane.z - plane.x * plane.dzdx - plane.y * plane.dzdy, pivot);
  m[0] += view.sY * plane.dzdx;
  m[1] -= view.cY * view.sP * plane.dzdx;
  m[2] += view.sY * plane.dzdy;
  m[3] -= view.cY * view.sP * plane.dzdy;
  return m;
}

function asVolume(shape: unknown): VolumeLike | null {
  if (!shape || typeof shape !== "object" || !("parts" in shape) || !("bounds" in shape)) return null;
  const volume = shape as VolumeLike;
  if (!volume.parts[0]?.height) return null;
  return volume;
}

function paintEye(ctx: CanvasRenderingContext2D, mark: MaterialLook["eyes"][number]["mark"], ink: string): void {
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineCap = "round";
  if (mark.shape === "path") {
    ctx.fill(pathOf(mark.d));
    return;
  }
  if (mark.shape === "arc") {
    ctx.lineWidth = mark.strokeWidth;
    ctx.stroke(pathOf(mark.d));
    return;
  }
  const { x, y, width, height, radius } = mark;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function apply(ctx: CanvasRenderingContext2D, matrix: Matrix, k: number, cx: number, cy: number, pixels: number): void {
  const [a, b, c, d, e, f] = matrix;
  ctx.setTransform(k * a, k * b, k * c, k * d, k * e + pixels / 2 - k * cx, k * f + pixels / 2 - k * cy);
}

type Gpu = {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  fields: WeakMap<object, Field>;
  loc: Record<string, WebGLUniformLocation | null>;
};

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createGpu(canvas: HTMLCanvasElement): Gpu | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const buffer = gl.createBuffer();
  if (!buffer) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const names = [
    "uField",
    "uBox0",
    "uBoxSize",
    "uCenter",
    "uPivot",
    "uRadius",
    "uPixels",
    "uGlaze",
    "uCap",
    "uCapRadius",
    "uCapHalf",
    "uColor",
    "uLight",
    "uView",
    "uInv",
  ];
  const loc: Gpu["loc"] = {};
  for (const name of names) loc[name] = gl.getUniformLocation(program, name);
  return { gl, program, buffer, fields: new WeakMap(), loc };
}

function bake(gpu: Gpu, volume: VolumeLike): Field {
  const cached = gpu.fields.get(volume);
  if (cached) return cached;
  const { gl } = gpu;
  const pad = 3;
  const box0: [number, number] = [volume.bounds.minX - pad, volume.bounds.minY - pad];
  const boxSize: [number, number] = [
    volume.bounds.maxX - volume.bounds.minX + pad * 2,
    volume.bounds.maxY - volume.bounds.minY + pad * 2,
  ];
  const height = new Float32Array(RES * RES);
  for (let j = 0; j < RES; j++) {
    const y = box0[1] + ((j + 0.5) / RES) * boxSize[1];
    for (let i = 0; i < RES; i++) {
      const x = box0[0] + ((i + 0.5) / RES) * boxSize[0];
      let h = 0;
      for (const part of volume.parts) h = Math.max(h, part.height(x, y));
      height[j * RES + i] = h;
    }
  }
  const smooth = new Float32Array(RES * RES);
  for (let pass = 0; pass < 4; pass++) {
    for (let j = 0; j < RES; j++) {
      for (let i = 0; i < RES; i++) {
        const p = j * RES + i;
        if (height[p] <= 0.2) {
          smooth[p] = 0;
          continue;
        }
        let sum = 0;
        let weight = 0;
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            const ii = i + di;
            const jj = j + dj;
            if (ii < 0 || jj < 0 || ii >= RES || jj >= RES) continue;
            const value = height[jj * RES + ii];
            if (value <= 0.2) continue;
            sum += value;
            weight++;
          }
        }
        smooth[p] = weight ? sum / weight : height[p];
      }
    }
    height.set(smooth);
  }
  const cellX = boxSize[0] / RES;
  const cellY = boxSize[1] / RES;
  const outside = new Float32Array(RES * RES);
  for (let k = 0; k < RES * RES; k++) outside[k] = height[k] > 0.35 ? 0 : 1e6;
  const relax = (field: Float32Array) => {
    for (let j = 0; j < RES; j++) {
      for (let i = 0; i < RES; i++) {
        const p = j * RES + i;
        if (i > 0) field[p] = Math.min(field[p], field[p - 1] + cellX);
        if (j > 0) field[p] = Math.min(field[p], field[p - RES] + cellY);
      }
    }
    for (let j = RES - 1; j >= 0; j--) {
      for (let i = RES - 1; i >= 0; i--) {
        const p = j * RES + i;
        if (i + 1 < RES) field[p] = Math.min(field[p], field[p + 1] + cellX);
        if (j + 1 < RES) field[p] = Math.min(field[p], field[p + RES] + cellY);
      }
    }
  };
  relax(outside);
  const data = new Float32Array(RES * RES * 4);
  for (let k = 0; k < RES * RES; k++) {
    data[k * 4] = height[k];
    data[k * 4 + 1] = height[k] > 0.35 ? 0 : outside[k];
  }
  const texture = gl.createTexture();
  if (!texture) throw new Error("troupe clay: no texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, RES, RES, 0, gl.RGBA, gl.FLOAT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const field = { texture, box0, boxSize };
  gpu.fields.set(volume, field);
  return field;
}

function inverse(view: View): Float32Array {
  const { cY, sY, cP, sP } = view;
  return new Float32Array([cY, 0, sY, sY * sP, cP, -cY * sP, -cP * sY, sP, cP * cY]);
}

function lit(gpu: Gpu, view: View): { light: [number, number, number]; gaze: [number, number, number] } {
  const m = inverse(view);
  const apply = (x: number, y: number, z: number): [number, number, number] => [
    m[0] * x + m[3] * y + m[6] * z,
    m[1] * x + m[4] * y + m[7] * z,
    m[2] * x + m[5] * y + m[8] * z,
  ];
  return { light: apply(-0.42, -0.72, 0.55), gaze: apply(0, 0, 1) };
}

export function paintBotEyes(
  ctx: CanvasRenderingContext2D,
  volume: VolumeLike,
  view: View,
  look: MaterialLook,
  k: number,
  cx: number,
  cy: number,
  pixels: number,
): void {
  const pivot: [number, number] = [
    (volume.bounds.minX + volume.bounds.maxX) / 2,
    (volume.bounds.minY + volume.bounds.maxY) / 2,
  ];
  volume.eyePlanes?.forEach((plane, index) => {
    const eye = look.eyes[index];
    if (!eye) return;
    apply(ctx, eyeMatrix(view, plane, pivot), k, cx, cy, pixels);
    ctx.translate(eye.dx, eye.dy);
    paintEye(ctx, eye.mark, look.ink);
  });
}

function finish(id: string, glaze: boolean): CanvasMaterial {
  let gpu: Gpu | null | undefined;
  let glCanvas: HTMLCanvasElement | null = null;
  let outCanvas: HTMLCanvasElement | null = null;

  return {
    id,
    margin: 4,
    render(shape, view, look, scale): MaterialImage | null {
      if (typeof document === "undefined") return null;
      if (gpu === undefined) {
        glCanvas = document.createElement("canvas");
        outCanvas = document.createElement("canvas");
        gpu = createGpu(glCanvas);
      }
      if (!gpu || !glCanvas || !outCanvas || gpu.gl.isContextLost()) return null;
      const volume = asVolume(shape);
      const bounds = volume?.bounds ?? ("bounds" in shape ? shape.bounds : null);
      if (!bounds) return null;
      let depth = 10;
      if (volume) {
        for (const part of volume.parts) depth = Math.max(depth, part.depth);
      }
      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      const span = Math.hypot(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY, Math.min(depth, bounds.maxX - bounds.minX));
      const radius = span / 2 + 4;
      const pixels = Math.min(360, Math.max(96, Math.ceil(2 * radius * scale)));
      if (glCanvas.width !== pixels) glCanvas.width = glCanvas.height = pixels;
      if (outCanvas.width !== pixels) outCanvas.width = outCanvas.height = pixels;
      const { gl, program, buffer, loc } = gpu;
      gl.viewport(0, 0, pixels, pixels);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const color = parseHex(look.color);
      const studio = lit(gpu, view);
      const pivot: [number, number] = [cx, cy];
      if (volume) {
        const field = bake(gpu, volume);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, field.texture);
        gl.uniform1i(loc.uField, 0);
        gl.uniform2f(loc.uBox0, field.box0[0], field.box0[1]);
        gl.uniform2f(loc.uBoxSize, field.boxSize[0], field.boxSize[1]);
        gl.uniform1f(loc.uCap, 0);
      } else {
        const w = bounds.maxX - bounds.minX;
        const h = bounds.maxY - bounds.minY;
        const capRadius = Math.min(w, h) / 2;
        gl.uniform1f(loc.uCap, 1);
        gl.uniform1f(loc.uCapRadius, capRadius);
        gl.uniform1f(loc.uCapHalf, Math.max(0, Math.max(w, h) / 2 - capRadius));
      }
      gl.uniform2f(loc.uCenter, cx, cy);
      gl.uniform2f(loc.uPivot, pivot[0], pivot[1]);
      gl.uniform1f(loc.uRadius, radius);
      gl.uniform1f(loc.uPixels, pixels);
      gl.uniform1f(loc.uGlaze, glaze ? 1 : 0);
      gl.uniform3f(loc.uColor, color[0] / 255, color[1] / 255, color[2] / 255);
      gl.uniform3fv(loc.uLight, studio.light);
      gl.uniform3fv(loc.uView, studio.gaze);
      gl.uniformMatrix3fv(loc.uInv, false, inverse(view));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const ctx = outCanvas.getContext("2d");
      if (!ctx) return null;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pixels, pixels);
      ctx.drawImage(glCanvas, 0, 0);
      if (volume) paintBotEyes(ctx, volume, view, look, pixels / (2 * radius), cx, cy, pixels);
      return { canvas: outCanvas, x: 0, y: 0, size: pixels, cx, cy, radius };
    },
  };
}

export const clay = finish("troupe-clay", false);
export const glaze = finish("troupe-glaze", true);
