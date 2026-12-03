import { expect, test } from "@playwright/test";
import { writeFileSync } from "node:fs";

test("records browser frame timing and tune latency", async ({ page }) => {
  await page.goto("/");
  await page.waitForSelector("#screen");
  await page.keyboard.press("0");
  await page.keyboard.press("2");
  await page.waitForTimeout(500);

  const frameStats = await page.evaluate(async () => {
    const samples: number[] = [];
    let last = performance.now();
    const start = last;
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        samples.push(now - last);
        last = now;
        if (now - start >= 2000) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    samples.sort((a, b) => a - b);
    const pct = (p: number) => samples[Math.min(samples.length - 1, Math.floor(samples.length * p))] ?? 0;
    return { count: samples.length, p50: pct(0.5), p95: pct(0.95), p99: pct(0.99) };
  });

  const tuneStats = await page.evaluate(() => {
    const api = (window as unknown as {
      __cleviewer: { tune(n: number): void; station(): number };
    }).__cleviewer;
    const samples: number[] = [];
    for (let i = 0; i < 100; i++) {
      const target = i % 2 === 0 ? 1 : 2;
      const start = performance.now();
      api.tune(target);
      samples.push(performance.now() - start);
    }
    samples.sort((a, b) => a - b);
    const pct = (p: number) => samples[Math.min(samples.length - 1, Math.floor(samples.length * p))] ?? 0;
    return { count: samples.length, p50: pct(0.5), p95: pct(0.95), p99: pct(0.99) };
  });

  const report = {
    recordedAt: new Date().toISOString(),
    environment: "Playwright Chromium via installed Google Chrome, macOS arm64",
    canvas: "320x240 logical, 4:3",
    frameMs: frameStats,
    tuneCallMs: tuneStats,
    note: "Browser-only measurement. Not Raspberry Pi data. Tune measures synchronous tune() call, not event-to-first-drawn-frame.",
  };
  writeFileSync("docs/perf-browser.json", JSON.stringify(report, null, 2) + "\n");

  expect(frameStats.p95).toBeGreaterThan(0);
  expect(tuneStats.p95).toBeGreaterThan(0);
});
