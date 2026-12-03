import { describe, expect, it } from "vitest";
import {
  SDK_VERSION,
  defineChannel,
  validateManifests,
  type ChannelDefinition,
  type ChannelManifest,
} from "../src/sdk";
import { createRandom, pick, randomInt } from "../src/core/prng";
import { glyphRows, measureText, normalizeText, wrapText } from "../src/display/font";
import { moonPhase } from "../src/channels/observatory";

const base: ChannelManifest = {
  id: "test",
  number: 5,
  title: "TEST",
  description: "Test channel",
  sdk: SDK_VERSION,
};

describe("manifest validation", () => {
  it("accepts and orders valid channels", () => {
    const result = validateManifests([
      { ...base, id: "b", number: 20 },
      { ...base, id: "a", number: 2 },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.ordered.map((m) => m.number)).toEqual([2, 20]);
  });

  it("rejects duplicate numbers and ids", () => {
    const result = validateManifests([
      { ...base, id: "same", number: 5 },
      { ...base, id: "same", number: 5 },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.message.includes("duplicate"))).toBe(true);
    }
  });

  it("rejects reserved channels 00 and 99", () => {
    for (const number of [0, 99]) {
      const result = validateManifests([{ ...base, number }]);
      expect(result.ok).toBe(false);
    }
  });

  it("rejects incompatible sdk versions", () => {
    const result = validateManifests([{ ...base, sdk: 99 as 1 }]);
    expect(result.ok).toBe(false);
  });

  it("defineChannel returns the definition unchanged", () => {
    const def = defineChannel({ ...base, create: () => ({ render: () => {} }) });
    expect(def.id).toBe("test");
    expect(def.sdk).toBe(SDK_VERSION);
  });
});

describe("seeded PRNG", () => {
  it("is deterministic for the same seed", () => {
    const a = createRandom(1234);
    const b = createRandom(1234);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it("property: values stay in [0,1)", () => {
    const random = createRandom(99);
    for (let i = 0; i < 10_000; i++) {
      const v = random();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("randomInt and pick stay in range", () => {
    const random = createRandom(7);
    for (let i = 0; i < 1000; i++) {
      const n = randomInt(random, 3, 5);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
      expect(["a", "b", "c"]).toContain(pick(random, ["a", "b", "c"]));
    }
  });
});

describe("font", () => {
  it("normalizes lowercase for the teletext display", () => {
    expect(normalizeText("Hello")).toBe("HELLO");
  });

  it("has a glyph for every supported character and falls back safely", () => {
    for (let code = 32; code <= 95; code++) {
      const rows = glyphRows(String.fromCharCode(code));
      expect(rows.length).toBe(8);
      for (const row of rows) {
        expect(row).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThanOrEqual(255);
      }
    }
    expect(glyphRows("é")).toEqual(glyphRows("?"));
    expect(glyphRows("☃")).toEqual(glyphRows("?"));
  });

  it("measures and wraps deterministically", () => {
    expect(measureText("ABCD", 2)).toBe(64);
    expect(wrapText("one two three", 8 * 7)).toEqual(["ONE TWO", "THREE"]);
    expect(wrapText("a\nb", 800)).toEqual(["A", "B"]);
  });
});

describe("moon phase", () => {
  it("returns bounded values", () => {
    for (let day = 0; day < 400; day += 7) {
      const phase = moonPhase(new Date(Date.UTC(2026, 0, 1 + day)));
      expect(phase.ageDays).toBeGreaterThanOrEqual(0);
      expect(phase.ageDays).toBeLessThan(29.6);
      expect(phase.illumination).toBeGreaterThanOrEqual(0);
      expect(phase.illumination).toBeLessThanOrEqual(100);
      expect(phase.name.length).toBeGreaterThan(0);
    }
  });

  it("is deterministic for the same instant", () => {
    const date = new Date("2026-12-02T12:00:00Z");
    expect(moonPhase(date)).toEqual(moonPhase(new Date(date.getTime())));
  });
});

describe("channel definitions", () => {
  it("example channels have valid manifests", () => {
    const result = validateManifests([
      { id: "clock", number: 1, title: "THE CLOCK", description: "Time", sdk: 1 },
      { id: "observatory", number: 2, title: "THE OBSERVATORY", description: "Sky", sdk: 1 },
      { id: "hello", number: 42, title: "HELLO WORLD", description: "Example", sdk: 1 },
    ]);
    expect(result.ok).toBe(true);
  });

  it("example channel renders without throwing", () => {
    const def: ChannelDefinition = {
      ...base,
      create: () => ({
        render: (frame) => {
          expect(frame.tick).toBeGreaterThanOrEqual(0);
        },
      }),
    };
    const instance = def.create({} as never);
    instance.render({ monoMs: 0, deltaMs: 16, wallTime: new Date(0), tick: 0 });
  });
});
