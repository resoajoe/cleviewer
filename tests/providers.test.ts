import { describe, expect, it } from "vitest";
import { createSystemProvider, formatBytes, formatUptime, simulatedStatus } from "../src/providers/system";

describe("system provider", () => {
  it("returns a clearly simulated fixture when the bridge is unavailable", async () => {
    const provider = createSystemProvider(async () => {
      throw new Error("offline");
    });
    const status = await provider.read();
    expect(status.simulated).toBe(true);
    expect(status.temperatureC).toBeNull();
    expect(status.memory?.totalBytes).toBeGreaterThan(0);
  });

  it("returns real data when the bridge responds", async () => {
    const payload = { ...simulatedStatus(), simulated: false, sampledAt: new Date().toISOString() };
    const provider = createSystemProvider(async () =>
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    const status = await provider.read();
    expect(status.simulated).toBe(false);
  });

  it("falls back when the bridge returns invalid JSON shape", async () => {
    const provider = createSystemProvider(async () =>
      new Response(JSON.stringify({ hello: "world" }), { status: 200 }),
    );
    const status = await provider.read();
    expect(status.simulated).toBe(true);
  });

  it("falls back on non-OK responses", async () => {
    const provider = createSystemProvider(async () => new Response("no", { status: 503 }));
    expect((await provider.read()).simulated).toBe(true);
  });
});

describe("formatters", () => {
  it("formats bytes and uptime", () => {
    expect(formatBytes(8 * 1024 ** 3)).toBe("8.0 GiB");
    expect(formatBytes(512 * 1024 ** 2)).toBe("512 MiB");
    expect(formatUptime(3 * 3600 + 7 * 60)).toBe("3h 07m");
  });
});
