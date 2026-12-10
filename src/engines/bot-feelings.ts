import type { AvatarStateDefinition, Pose } from "open-bot-avatar";
import type { BotFeeling } from "../types";
import { CURL, KNOT, ORBIT, SHARD } from "./bot-marks";

function feel(id: BotFeeling, pose: AvatarStateDefinition["pose"]): AvatarStateDefinition {
  return { id: `troupe-${id}`, pose };
}

function kept(
  ctx: Parameters<AvatarStateDefinition["pose"]>[0],
  pace: number,
  extra: Partial<Pose>,
): Partial<Pose> {
  return { ...ctx.rest(pace), ...extra };
}

export const BOT_FEELINGS: Record<BotFeeling, AvatarStateDefinition> = {
  idle: feel("idle", (ctx) => ctx.rest()),
  listening: feel("listening", (ctx) => {
    const base = ctx.rest(0.85);
    return {
      ...base,
      pitch: base.pitch - 0.18,
      roll: 8 * ctx.wave(2.4),
      sy: 1.05,
    };
  }),
  thinking: feel("thinking", (ctx) =>
    kept(ctx, 1.2, {
      marks: [{ mark: ORBIT, weight: 1 }],
    }),
  ),
  working: feel("working", (ctx) => {
    const base = ctx.rest(0.6);
    return {
      ...base,
      sx: 1.08,
      sy: 0.9,
      lift: base.lift + 3.2 * ctx.wave(0.48),
    };
  }),
  happy: feel("happy", (ctx) =>
    kept(ctx, 0.85, {
      lift: ctx.rest().lift - 6 * Math.max(0, ctx.wave(0.75)),
      eyes: { arc: 1, slit: 0 },
    }),
  ),
  done: feel("done", (ctx) => {
    const base = ctx.rest(0.8);
    return {
      ...base,
      lift: base.lift - 9 * Math.max(0, ctx.wave(0.7)),
      roll: 12 * ctx.wave(0.7),
      eyes: { arc: 1, slit: 0 },
    };
  }),
  angry: feel("angry", (ctx) =>
    kept(ctx, 0.7, {
      sx: 1.12,
      sy: 0.86,
      roll: 5 * ctx.wave(0.28),
      squintL: 0.35,
      squintR: 0.35,
      eyes: { arc: 0, slit: 0.86 },
    }),
  ),
  surprised: feel("surprised", (ctx) => {
    const base = ctx.rest(1.1);
    return {
      ...base,
      sx: 0.9,
      sy: 1.2,
      lift: base.lift - 8,
      squintL: 0,
      squintR: 0,
      eyes: { arc: 0, slit: 0 },
    };
  }),
  sleepy: feel("sleepy", (ctx) =>
    kept(ctx, 1.6, {
      lift: ctx.rest().lift + 5,
      marks: [{ mark: CURL, weight: 0.94 }],
    }),
  ),
  curious: feel("curious", (ctx) =>
    kept(ctx, 1, {
      roll: 18,
      pitch: ctx.base.pitch - 0.08,
      squintL: 0.05,
      squintR: 0.62,
      gazeX: 0.55,
    }),
  ),
  confused: feel("confused", (ctx) =>
    kept(ctx, 1, {
      roll: -8 + 9 * ctx.wave(2),
      marks: [{ mark: KNOT, weight: 1 }],
    }),
  ),
  error: feel("error", (ctx) =>
    kept(ctx, 0.5, {
      marks: [{ mark: SHARD, weight: 1 }],
    }),
  ),
};
