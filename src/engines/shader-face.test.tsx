import { avatarFrame } from "open-bot-avatar";
import { describe, expect, it } from "vitest";
import { SHADER_FACE } from "./shader-face";

describe("shader face", () => {
  it("keeps two bot eyes on the round field", () => {
    const frame = avatarFrame(SHADER_FACE, { time: 1.2, reducedMotion: true, depth: 6 });
    expect(frame.shapes.filter((shape) => shape.kind === "eye")).toHaveLength(2);
  });
});
