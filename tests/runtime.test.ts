import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Runtime, type RuntimeChannel } from "../src/core/runtime";
import type { Audio, InputAction, Screen } from "../src/sdk";
import { createMemoryStorage } from "../src/storage";

function makeScreen(): Screen & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    width: 320,
    height: 240,
    clear: (c = "ink") => calls.push(`clear:${c}`),
    text: (x, y, value) => calls.push(`text:${x},${y}:${value}`),
    rect: (x, y, w, h, c) => calls.push(`rect:${x},${y},${w},${h}:${c}`),
    line: (x0, y0, x1, y1, c) => calls.push(`line:${x0},${y0},${x1},${y1}:${c}`),
    pixel: (x, y, c) => calls.push(`pixel:${x},${y}:${c}`),
    safeArea: () => ({ x: 26, y: 19, w: 268, h: 202 }),
  };
}

function makeAudio(): Audio & { stops: number } {
  return {
    enabled: false,
    stops: 0,
    tone: () => null,
    stopAll() {
      this.stops += 1;
    },
  };
}

function makeChannel(
  id: string,
  number: number,
  hooks: {
    onAction?: (a: InputAction) => void;
    onRender?: () => void;
    onDispose?: () => void;
  } = {},
): RuntimeChannel {
  return {
    id,
    number,
    title: id.toUpperCase(),
    description: `${id} channel`,
    sdk: 1,
    create: () => ({
      render: () => hooks.onRender?.(),
      action: (a) => hooks.onAction?.(a),
      dispose: () => hooks.onDispose?.(),
    }),
  };
}

let screen: ReturnType<typeof makeScreen>;
let audio: ReturnType<typeof makeAudio>;

beforeEach(() => {
  screen = makeScreen();
  audio = makeAudio();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("runtime tuning", () => {
  it("orders guide, user channels, settings", () => {
    const rt = new Runtime({
      screen,
      audio,
      storage: createMemoryStorage(),
      channels: [makeChannel("b", 20), makeChannel("a", 2)],
    });
    expect(rt.channelList.map((c) => c.number)).toEqual([0, 2, 20, 99]);
  });

  it("tunes valid stations and rejects invalid ones without losing state", () => {
    const rt = new Runtime({ screen, audio, storage: createMemoryStorage(), channels: [makeChannel("a", 3)] });
    rt.tune(3);
    expect(rt.currentStation).toBe(3);
    rt.tune(77);
    expect(rt.currentStation).toBe(3);
  });

  it("wraps channel up/down across guide and settings", () => {
    const rt = new Runtime({ screen, audio, storage: createMemoryStorage(), channels: [makeChannel("a", 1)] });
    rt.tune(0);
    rt.dispatch({ type: "channelDown" });
    rt.step(16);
    expect(rt.currentStation).toBe(99);
    rt.dispatch({ type: "channelUp" });
    rt.step(16);
    expect(rt.currentStation).toBe(0);
    rt.dispatch({ type: "channelUp" });
    rt.step(16);
    expect(rt.currentStation).toBe(1);
  });

  it("handles two-digit and one-digit numeric tuning", () => {
    const rt = new Runtime({ screen, audio, storage: createMemoryStorage(), channels: [makeChannel("a", 1), makeChannel("b", 42)] });
    rt.tune(0);
    rt.dispatch({ type: "digit", digit: 4 });
    rt.dispatch({ type: "digit", digit: 2 });
    rt.step(16);
    expect(rt.currentStation).toBe(42);

    rt.dispatch({ type: "digit", digit: 1 });
    rt.step(16);
    vi.advanceTimersByTime(950);
    expect(rt.currentStation).toBe(1);
  });
});

describe("runtime lifecycle", () => {
  it("renders only the active channel", () => {
    const seen: string[] = [];
    const rt = new Runtime({
      screen,
      audio,
      storage: createMemoryStorage(),
      channels: [
        makeChannel("a", 1, { onRender: () => seen.push("a") }),
        makeChannel("b", 2, { onRender: () => seen.push("b") }),
      ],
    });
    rt.tune(1);
    rt.step(16);
    rt.tune(2);
    rt.step(16);
    expect(seen).toEqual(["a", "b"]);
  });

  it("disposes and stops audio when leaving a channel", () => {
    let disposed = 0;
    const rt = new Runtime({
      screen,
      audio,
      storage: createMemoryStorage(),
      channels: [makeChannel("a", 1, { onDispose: () => (disposed += 1) })],
    });
    rt.tune(1);
    rt.tune(0);
    expect(disposed).toBe(1);
    expect(audio.stops).toBeGreaterThan(0);
  });

  it("consumes global actions before channel actions", () => {
    const actions: InputAction[] = [];
    const rt = new Runtime({
      screen,
      audio,
      storage: createMemoryStorage(),
      channels: [makeChannel("a", 1, { onAction: (a) => actions.push(a) })],
    });
    rt.tune(1);
    rt.dispatch({ type: "guide" });
    rt.step(16);
    expect(rt.currentStation).toBe(0);
    expect(actions).toEqual([]);
  });

  it("recovers to guide when a channel throws during render", () => {
    const rt = new Runtime({
      screen,
      audio,
      storage: createMemoryStorage(),
      channels: [
        makeChannel("bad", 1, {
          onRender: () => {
            throw new Error("boom");
          },
        }),
      ],
    });
    rt.tune(1);
    rt.step(16);
    expect(rt.currentStation).toBe(0);
    expect(rt.hasActiveChannel).toBe(false);
  });

  it("does not create duplicate instances when tuning repeatedly", () => {
    let created = 0;
    const channel = makeChannel("a", 1);
    const original = channel.create;
    channel.create = (ctx) => {
      created += 1;
      return original(ctx);
    };
    const rt = new Runtime({ screen, audio, storage: createMemoryStorage(), channels: [channel] });
    rt.tune(1);
    rt.tune(1);
    expect(created).toBe(2);
    expect(rt.hasActiveChannel).toBe(true);
  });
});
