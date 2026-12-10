import type { AvatarMark, MarkPart } from "open-bot-avatar";

function n(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return (Object.is(rounded, -0) ? 0 : rounded).toString();
}

function circlePath(radius: number): string {
  return `M${n(radius)} 0A${n(radius)} ${n(radius)} 0 1 1 ${n(-radius)} 0A${n(radius)} ${n(radius)} 0 1 1 ${n(radius)} 0Z`;
}

function capsulePath(width: number, height: number): string {
  const r = width / 2;
  const y = Math.max(0, height / 2 - r);
  return `M${n(-r)} ${n(-y)}A${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-y)}L${n(r)} ${n(y)}A${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(y)}Z`;
}

function ringPath(outer: number, inner: number): string {
  const loop = (radius: number, sweep: 0 | 1) =>
    `M${n(radius)} 0A${n(radius)} ${n(radius)} 0 1 ${sweep} ${n(-radius)} 0A${n(radius)} ${n(radius)} 0 1 ${sweep} ${n(radius)} 0`;
  return `${loop(outer, 1)}${loop(inner, 0)}Z`;
}

function disk(shape: string, radius: number, x: number, y: number, scale = 1): MarkPart {
  return {
    shape,
    d: circlePath(radius),
    box: { x: -radius, y: -radius, w: radius * 2, h: radius * 2 },
    x,
    y,
    turn: 0,
    scale,
    round: true,
  };
}

export const ORBIT: AvatarMark = {
  id: "troupe-orbit",
  parts({ unit, time, still }) {
    const spin = still ? 0.7 : time * 1.7;
    const arm = 0.34 * unit;
    const outer = 0.5 * unit;
    const inner = 0.36 * unit;
    const moons = [0, 1].map((index) => {
      const radius = unit * (index === 0 ? 0.22 : 0.13);
      const angle = spin + index * Math.PI;
      return disk(
        index === 0 ? "orbit-a" : "orbit-b",
        radius,
        Math.cos(angle) * arm,
        Math.sin(angle) * arm * 0.62,
      );
    });
    const ring: MarkPart = {
      shape: "orbit-ring",
      d: ringPath(outer, inner),
      box: { x: -outer, y: -outer, w: outer * 2, h: outer * 2 },
      x: 0,
      y: 0,
      turn: spin * 0.15,
      scale: 1,
      round: false,
    };
    return [ring, ...moons];
  },
};

export const SHARD: AvatarMark = {
  id: "troupe-shard",
  parts({ unit, time, still }) {
    const wobble = still ? 0 : Math.sin(time * 16) * 0.1;
    const width = 0.18 * unit;
    const height = 0.78 * unit;
    const bar = (shape: string, turn: number): MarkPart => ({
      shape,
      d: capsulePath(width, height),
      box: { x: -width / 2, y: -height / 2, w: width, h: height },
      x: 0,
      y: 0,
      turn: turn + wobble,
      scale: 1,
      round: true,
    });
    return [bar("shard-a", 0.62), bar("shard-b", -0.62)];
  },
};

export const CURL: AvatarMark = {
  id: "troupe-curl",
  parts({ unit }) {
    const width = 0.42 * unit;
    const height = 1.2 * unit;
    return [
      {
        shape: "curl",
        d: capsulePath(width, height),
        box: { x: -width / 2, y: -height / 2, w: width, h: height },
        x: 0,
        y: 0.04 * unit,
        turn: Math.PI / 2,
        scale: 1,
        round: true,
      },
    ];
  },
};

export const KNOT: AvatarMark = {
  id: "troupe-knot",
  parts({ unit, time, still }) {
    const spin = still ? 0.4 : time * 0.8;
    const outer = 0.52 * unit;
    const hole = 0.3 * unit;
    const small = 0.34 * unit;
    const smallHole = 0.16 * unit;
    const ring = (shape: string, radius: number, inner: number, x: number, y: number, turn: number): MarkPart => ({
      shape,
      d: ringPath(radius, inner),
      box: { x: -radius, y: -radius, w: radius * 2, h: radius * 2 },
      x,
      y,
      turn,
      scale: 1,
      round: false,
    });
    return [
      ring("knot-a", outer, hole, 0, 0, spin),
      ring("knot-b", small, smallHole, 0.22 * unit, -0.08 * unit, -spin),
    ];
  },
};
