import { describe, expect, it } from "vitest";
import { get, memberSrc, pick, query } from "./query";
import { bots, effects, people, troupe } from "./catalog";
import {
  DEFAULT_ASSET_BASE,
  getAssetBase,
  resolvePhotoSrc,
  setAssetBase,
} from "./media";

describe("catalog", () => {
  it("exposes photo people and owned effect casts", () => {
    expect(people.mayaSolis.appearance.engine).toBe("photo");
    expect(people.meeraKapoor.traits).toContain("glasses");
    expect(troupe.animals.mapleGolden.appearance.engine).toBe("photo");
    expect(effects.mesh.appearance).toEqual({
      engine: "shader",
      variant: "mesh",
      animated: false,
    });
    expect(bots.pebble.appearance.engine).toBe("bot");
    if (bots.pebble.appearance.engine === "bot") {
      expect(bots.pebble.appearance.body).toBe("pebble");
      expect(bots.pebble.appearance.feeling).toBe("idle");
      expect(bots.pebble.appearance.material).toBe("clay");
    }
    if (bots.flask.appearance.engine === "bot") {
      expect(bots.flask.appearance.material).toBe("glass");
    }
    expect(troupe).not.toHaveProperty("illustrations");
  });
});

describe("media", () => {
  it("resolves photo keys under the asset base", () => {
    expect(people.mayaSolis.appearance.src).toBe("people/maya-solis.webp");
    expect(resolvePhotoSrc(people.mayaSolis.appearance.src)).toBe(
      `${DEFAULT_ASSET_BASE}/people/maya-solis.webp`,
    );
    expect(memberSrc(people.mayaSolis)).toBe(
      `${DEFAULT_ASSET_BASE}/people/maya-solis.webp`,
    );
  });

  it("allows overriding the asset base", () => {
    setAssetBase("https://cdn.example.com/troupe");
    expect(getAssetBase()).toBe("https://cdn.example.com/troupe");
    expect(resolvePhotoSrc("animals/maple-golden.webp")).toBe(
      "https://cdn.example.com/troupe/animals/maple-golden.webp",
    );
    setAssetBase(DEFAULT_ASSET_BASE);
  });

  it("passes absolute URLs through", () => {
    expect(resolvePhotoSrc("https://cdn.example.com/x.png")).toBe(
      "https://cdn.example.com/x.png",
    );
  });
});

describe("query", () => {
  it("filters by kind, gender and traits", () => {
    const glasses = query({ kind: "person", traits: ["glasses"] });
    expect(glasses.length).toBeGreaterThan(0);
    expect(glasses.every((m) => m.traits.includes("glasses"))).toBe(true);
  });

  it("picks deterministically", () => {
    expect(pick("user-1", { kind: "person" }).id).toBe(
      pick("user-1", { kind: "person" }).id,
    );
    expect(pick("user-1", { kind: "person" }).id).not.toBe(
      pick("user-2", { kind: "person" }).id,
    );
  });

  it("gets by id", () => {
    expect(get("maple-golden")?.name).toBe("Maple");
  });

  it("filters animals by species", () => {
    const dogs = query({ kind: "animal", species: "dog" });
    expect(dogs).toHaveLength(3);
    expect(query({ kind: "animal" })).toHaveLength(18);
  });

  it("has only photo people", () => {
    expect(query({ kind: "person" })).toHaveLength(50);
    expect(
      query({ kind: "person" }).every((m) => m.appearance.engine === "photo"),
    ).toBe(true);
  });
});
