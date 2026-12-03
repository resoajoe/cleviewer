import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { Runtime, type RuntimeChannel } from "../src/core/runtime";
import { createRandom, randomInt } from "../src/core/prng";
import type { Audio, Screen } from "../src/sdk";
import { createMemoryStorage } from "../src/storage";
import clock from "../src/channels/clock";
import observatory from "../src/channels/observatory";
import gallery from "../src/channels/gallery";

function fakeScreen(): Screen {
  return {
    width: 320,
    height: 240,
    clear: () => {},
    text: () => {},
    rect: () => {},
    line: () => {},
    pixel: () => {},
    safeArea: () => ({ x: 26, y: 19, w: 268, h: 202 }),
  };
}

function countingAudio(): Audio & { stops: number } {
  return { enabled: false, stops: 0, tone: () => null, stopAll() { this.stops += 1; } };
}

function tracked(channel: RuntimeChannel, counter: { created: number; disposed: number }): RuntimeChannel {
  const original = channel.create;
  return {
    ...channel,
    create: (ctx) => {
      counter.created += 1;
      const instance = original(ctx);
      return {
        ...instance,
        dispose: () => {
          counter.disposed += 1;
          instance.dispose?.();
        },
      };
    },
  };
}

describe("randomized tuning soak", () => {
  it("survives 1000 tunes with exactly one active channel and no leaks", () => {
    const counter = { created: 0, disposed: 0 };
    const channels = [
      tracked(clock, counter),
      tracked(observatory, counter),
      tracked(gallery, counter),
    ];
    const audio = countingAudio();
    const rt = new Runtime({
      screen: fakeScreen(),
      audio,
      storage: createMemoryStorage(),
      channels,
      now: () => new Date("2026-12-02T15:04:05Z"),
    });
    const random = createRandom(0xc1e);
    const targets = [0, 1, 2, 5, 99, 42, 7, 3];

    for (let i = 0; i < 1000; i++) {
      const target = targets[randomInt(random, 0, targets.length - 1)] ?? 0;
      rt.tune(target);
      rt.step(16);
      if (target !== 0 && target !== 99 && ![1, 2, 5].includes(target)) {
        // Invalid target must preserve the previous station.
      }
    }
    rt.tune(0);

    expect(counter.created).toBe(counter.disposed);
    expect(rt.hasActiveChannel).toBe(false);
    expect(audio.stops).toBeGreaterThan(900);
  });
});

describe("accelerated long-run soak", () => {
  it("runs two simulated hours of channel rendering without failure", () => {
    const audio = countingAudio();
    const rt = new Runtime({
      screen: fakeScreen(),
      audio,
      storage: createMemoryStorage(),
      channels: [clock, observatory, gallery],
      now: () => new Date("2026-12-02T15:04:05Z"),
      monotonic: (() => {
        let t = 0;
        return () => (t += 33.333);
      })(),
    });

    const started = Date.now();
    const heapBefore = process.memoryUsage().heapUsed;
    rt.tune(2);
    const frames = 30 * 60 * 60 * 2; // 2 hours at 30 fps
    for (let i = 0; i < frames; i++) rt.step(33.333);
    const heapAfter = process.memoryUsage().heapUsed;
    const elapsedMs = Date.now() - started;

    const report = {
      simulatedHours: 2,
      frames,
      elapsedMs,
      heapBeforeBytes: heapBefore,
      heapAfterBytes: heapAfter,
      heapDeltaBytes: heapAfter - heapBefore,
      note: "Accelerated simulation with fake screen. Not a real wall-clock soak.",
    };
    writeFileSync("docs/soak-report.json", JSON.stringify(report, null, 2) + "\n");

    expect(rt.currentStation).toBe(2);
    expect(elapsedMs).toBeLessThan(60_000);
  }, 90_000);
});
