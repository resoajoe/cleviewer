import { describe, expect, it } from "vitest";
// @ts-expect-error — plain JS bridge module, intentionally dependency-free
import { cpuUsage, parseMeminfo, parseStat, parseTemperature, parseUptime, sampleStatus } from "../../bridge/status.mjs";
// @ts-expect-error — plain JS bridge module
import { safePath } from "../../bridge/paths.mjs";

const MEMINFO = `MemTotal:        8000000 kB
MemFree:         1000000 kB
MemAvailable:    5000000 kB
Buffers:          200000 kB
`;

const STAT_A = "cpu  100 0 50 850 0 0 0 0 0 0\n";
const STAT_B = "cpu  150 0 75 1275 0 0 0 0 0 0\n";

describe("bridge parsers", () => {
  it("parses memory and returns null for malformed input", () => {
    expect(parseMeminfo(MEMINFO)).toEqual({
      totalBytes: 8000000 * 1024,
      availableBytes: 5000000 * 1024,
    });
    expect(parseMeminfo("nonsense")).toBeNull();
  });

  it("parses uptime", () => {
    expect(parseUptime("12345.67 999.0\n")).toBe(12345.67);
    expect(parseUptime("bad")).toBeNull();
  });

  it("computes CPU usage from two /proc/stat samples", () => {
    const a = parseStat(STAT_A);
    const b = parseStat(STAT_B);
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(cpuUsage(a, b)).toBe(15);
    expect(cpuUsage(null, b)).toBeNull();
    expect(parseStat("cpu  bad data\n")).toBeNull();
  });

  it("parses temperature in millidegrees C", () => {
    expect(parseTemperature("48250\n")).toBe(48.3);
    expect(parseTemperature("unknown")).toBeNull();
  });

  it("samples a complete status payload with injected IO", async () => {
    let previous: unknown = null;
    const status = await sampleStatus({
      now: () => "2026-12-02T00:00:00.000Z",
      readText: async (p: string) => {
        if (p === "/proc/meminfo") return MEMINFO;
        if (p === "/proc/uptime") return "100.5 10.0";
        if (p === "/proc/stat") return STAT_B;
        if (p.endsWith("thermal_zone0/temp")) return "51000";
        return null;
      },
      diskUsage: async () => ({ totalBytes: 1000, freeBytes: 400 }),
      previousStat: () => previous,
      setPreviousStat: (v: unknown) => {
        previous = v;
      },
    });
    expect(status.simulated).toBe(false);
    expect(status.memory?.totalBytes).toBe(8000000 * 1024);
    expect(status.uptimeSeconds).toBe(100.5);
    expect(status.temperatureC).toBe(51);
    expect(status.disk?.freeBytes).toBe(400);
    expect(status.sampledAt).toBe("2026-12-02T00:00:00.000Z");
  });
});

describe("bridge static paths", () => {
  const dist = "/srv/cleviewer/dist";

  it("serves index at root and assets inside dist", () => {
    expect(safePath(dist, "/")).toBe("/srv/cleviewer/dist/index.html");
    expect(safePath(dist, "/assets/app.js")).toBe("/srv/cleviewer/dist/assets/app.js");
    expect(safePath(dist, "/assets/app.js?v=1")).toBe("/srv/cleviewer/dist/assets/app.js");
  });

  it("rejects traversal, encoded traversal, and null bytes", () => {
    expect(safePath(dist, "/../etc/passwd")).toBeNull();
    expect(safePath(dist, "/%2e%2e/%2e%2e/etc/passwd")).toBeNull();
    expect(safePath(dist, "/assets/%00.js")).toBeNull();
    expect(safePath(dist, "/assets/../../../etc/passwd")).toBeNull();
    expect(safePath(dist, "/....//secret")).toBe("/srv/cleviewer/dist/..../secret");
  });
});
