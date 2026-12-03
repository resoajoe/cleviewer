import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const PORT = 8899;
const BASE = `http://127.0.0.1:${PORT}`;
let child: ChildProcess;
let dist: string;

beforeAll(async () => {
  dist = mkdtempSync(path.join(tmpdir(), "cleviewer-dist-"));
  writeFileSync(path.join(dist, "index.html"), "<h1>cleviewer test</h1>");
  child = spawn(process.execPath, ["bridge/server.mjs"], {
    cwd: process.cwd(),
    env: { ...process.env, CLEVIEWER_BRIDGE_PORT: String(PORT), CLEVIEWER_DIST: dist },
    stdio: "ignore",
  });
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("bridge did not start");
});

afterAll(() => {
  child?.kill();
  if (dist) rmSync(dist, { recursive: true, force: true });
});

describe("bridge server", () => {
  it("serves the static app from the configured dist", async () => {
    const res = await fetch(`${BASE}/`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("cleviewer test");
  });

  it("returns JSON system status", async () => {
    const res = await fetch(`${BASE}/api/status`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body = await res.json();
    expect(body.simulated).toBe(false);
    expect(typeof body.sampledAt).toBe("string");
    expect(body).toHaveProperty("cpu");
    expect(body).toHaveProperty("memory");
    expect(body).toHaveProperty("uptimeSeconds");
  });

  it("rejects non-GET API methods", async () => {
    const res = await fetch(`${BASE}/api/status`, { method: "POST" });
    expect(res.status).toBe(405);
  });

  it("does not serve files outside dist", async () => {
    const res = await fetch(`${BASE}/..%2f..%2f..%2fetc/passwd`);
    expect([400, 404]).toContain(res.status);
  });
});
