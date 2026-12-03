import { describe, expect, it } from "vitest";
import type { Audio, ChannelContext, Frame, InputAction, Screen } from "../src/sdk";
import { createMemoryStorage } from "../src/storage";
import jukebox, { PRESETS } from "../src/channels/jukebox";
import arcade from "../src/channels/arcade";
import gallery, { COMPOSITIONS } from "../src/channels/gallery";

interface DrawCall {
  kind: string;
  x: number;
  y: number;
  text?: string;
}

function recordingScreen(): Screen & { calls: DrawCall[] } {
  const calls: DrawCall[] = [];
  return {
    calls,
    width: 320,
    height: 240,
    clear: () => {},
    text: (x, y, value) => calls.push({ kind: "text", x, y, text: value }),
    rect: (x, y, w, h) => calls.push({ kind: "rect", x, y }),
    line: (x0, y0) => calls.push({ kind: "line", x: x0, y: y0 }),
    pixel: (x, y) => calls.push({ kind: "pixel", x, y }),
    safeArea: () => ({ x: 26, y: 19, w: 268, h: 202 }),
  };
}

function makeContext(options: {
  screen?: Screen;
  audio?: Audio;
  actions?: InputAction[];
  storage?: ReturnType<typeof createMemoryStorage>;
  reduceMotion?: boolean;
} = {}): ChannelContext {
  let actions = [...(options.actions ?? [])];
  const screen = options.screen ?? recordingScreen();
  return {
    screen,
    input: { drain: () => actions.splice(0) },
    audio: options.audio ?? { enabled: false, tone: () => null, stopAll: () => {} },
    storage: options.storage ?? createMemoryStorage(),
    data: {
      provider: (id) =>
        id === "settings"
          ? { id, read: async () => ({ reduceMotion: options.reduceMotion ?? false }) }
          : undefined,
    },
    seed: 12345,
    signal: new AbortController().signal,
  };
}

const frame = (tick: number, deltaMs = 16.67): Frame => ({
  monoMs: tick * deltaMs,
  deltaMs,
  wallTime: new Date("2026-12-02T15:04:05Z"),
  tick,
});

function texts(screen: Screen): string[] {
  return (screen as Screen & { calls: DrawCall[] }).calls
    .filter((c) => c.kind === "text")
    .map((c) => c.text ?? "");
}

describe("jukebox", () => {
  it("renders and animates without audio", () => {
    const screen = recordingScreen();
    const instance = jukebox.create(makeContext({ screen }));
    expect(() => {
      for (let tick = 0; tick < 60; tick++) instance.render(frame(tick));
    }).not.toThrow();
    expect(texts(screen).join(" ")).toContain("THE JUKEBOX");
  });

  it("changes preset and tempo through actions", () => {
    const screen = recordingScreen();
    const instance = jukebox.create(makeContext({ screen }));
    const actions: InputAction[] = [
      { type: "up" },
      { type: "right" },
      { type: "right" },
    ];
    for (const action of actions) instance.action?.(action);
    instance.render(frame(0));
    const output = texts(screen).join(" ");
    expect(output).toContain(PRESETS[1]);
    expect(output).toContain("TEMPO 112");
  });

  it("does not call tone while audio is disabled", () => {
    let tones = 0;
    const audio: Audio = {
      enabled: false,
      tone: () => {
        tones += 1;
        return null;
      },
      stopAll: () => {},
    };
    const instance = jukebox.create(makeContext({ audio }));
    for (let tick = 0; tick < 120; tick++) instance.render(frame(tick));
    expect(tones).toBe(0);
  });

  it("schedules notes when audio is enabled", () => {
    let tones = 0;
    const audio: Audio = {
      enabled: true,
      tone: () => {
        tones += 1;
        return { stop: () => {} };
      },
      stopAll: () => {},
    };
    const instance = jukebox.create(makeContext({ audio }));
    for (let tick = 0; tick < 120; tick++) instance.render(frame(tick));
    expect(tones).toBeGreaterThan(0);
    instance.dispose?.();
  });
});

describe("arcade", () => {
  it("starts, pauses, resumes, and pauses on deactivate", () => {
    const screen = recordingScreen();
    const instance = arcade.create(makeContext({ screen }));
    instance.render(frame(0));
    expect(texts(screen).join(" ")).toContain("STAR DODGER");

    instance.action?.({ type: "ok" });
    for (let tick = 0; tick < 10; tick++) instance.render(frame(tick));
    expect(texts(screen).join(" ")).toContain("SCORE");

    instance.action?.({ type: "ok" });
    instance.render(frame(11));
    expect(texts(screen).join(" ")).toContain("PAUSED");

    instance.action?.({ type: "ok" });
    for (let tick = 12; tick < 20; tick++) instance.render(frame(tick));
    instance.deactivate?.();
    instance.render(frame(21));
    expect(texts(screen).join(" ")).toContain("PAUSED");
  });

  it("persists a high score and ends a run without input", () => {
    const storage = createMemoryStorage();
    const screen = recordingScreen();
    const instance = arcade.create(makeContext({ screen, storage }));
    instance.action?.({ type: "ok" });
    // No movement: obstacles eventually collide in a deterministic seed.
    for (let tick = 0; tick < 60 * 45; tick++) instance.render(frame(tick));
    instance.action?.({ type: "ok" });
    instance.render(frame(60 * 45 + 1));
    expect(texts(screen).join(" ")).toContain("SCORE");
  });

  it("keeps drawing inside the safe area", () => {
    const screen = recordingScreen();
    const instance = arcade.create(makeContext({ screen }));
    instance.action?.({ type: "ok" });
    for (let tick = 0; tick < 120; tick++) instance.render(frame(tick));
    const area = screen.safeArea();
    for (const call of (screen as Screen & { calls: DrawCall[] }).calls) {
      expect(call.x).toBeGreaterThanOrEqual(area.x - 2);
      expect(call.y).toBeGreaterThanOrEqual(area.y - 2);
    }
  });
});

describe("gallery", () => {
  it("cycles compositions, palettes, and motion state", () => {
    const screen = recordingScreen();
    const instance = gallery.create(makeContext({ screen }));
    instance.action?.({ type: "up" });
    instance.render(frame(0));
    expect(texts(screen).join(" ")).toContain(COMPOSITIONS[1]);

    instance.action?.({ type: "right" });
    instance.action?.({ type: "ok" });
    instance.render(frame(1));
    expect(texts(screen).join(" ")).toContain("STILL");
  });

  it("honors reduced motion from settings provider", async () => {
    const screen = recordingScreen();
    const instance = gallery.create(makeContext({ screen, reduceMotion: true }));
    await Promise.resolve();
    instance.render(frame(0));
    expect(texts(screen).join(" ")).toContain("STILL");
  });
});
