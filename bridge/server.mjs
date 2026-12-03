// Minimal loopback static server + read-only system status API.
// No shell, no process control, no arbitrary file access.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { statfs } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sampleStatus } from "./status.mjs";
import { safePath } from "./paths.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = process.env.CLEVIEWER_DIST
  ? path.resolve(process.env.CLEVIEWER_DIST)
  : path.resolve(ROOT, "..", "dist");
const HOST = "127.0.0.1";
const PORT = Number(process.env.CLEVIEWER_BRIDGE_PORT ?? 8787);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
  ".ico": "image/x-icon",
  ".map": "application/json; charset=utf-8",
};

let previousStat = null;
let previousOsCpu = null;
let previousSampleAt = 0;
let latest = null;

function osCpuSnapshot() {
  let idle = 0;
  let total = 0;
  for (const cpu of os.cpus()) {
    idle += cpu.times.idle;
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.idle + cpu.times.irq;
  }
  return { idle, total };
}

function osCpuUsage() {
  const current = osCpuSnapshot();
  const previous = previousOsCpu;
  previousOsCpu = current;
  if (!previous) return null;
  const totalDelta = current.total - previous.total;
  if (totalDelta <= 0) return null;
  return Math.max(0, Math.min(100, Math.round((1 - (current.idle - previous.idle) / totalDelta) * 100)));
}

async function status() {
  const now = Date.now();
  // Sample at most every 500 ms; CPU usage needs two /proc/stat reads.
  if (!latest || now - previousSampleAt > 500) {
    latest = await sampleStatus({
      now: () => new Date().toISOString(),
      readText: async (p) => {
        try {
          return await readFile(p, "utf8");
        } catch {
          return null;
        }
      },
      diskUsage: async (p) => {
        try {
          const s = await statfs(p);
          return {
            totalBytes: Number(s.blocks) * Number(s.bsize),
            freeBytes: Number(s.bavail) * Number(s.bsize),
          };
        } catch {
          return null;
        }
      },
      previousStat: () => previousStat,
      setPreviousStat: (value) => {
        previousStat = value;
      },
    });

    // Standard OS API fallbacks for non-Linux hosts (e.g. macOS demo).
    if (!latest.memory) {
      latest.memory = { totalBytes: os.totalmem(), availableBytes: os.freemem() };
    }
    if (latest.uptimeSeconds === null) latest.uptimeSeconds = os.uptime();
    if (latest.cpu.usagePercent === null) {
      latest.cpu = { usagePercent: osCpuUsage() };
    }
    previousSampleAt = now;
  }
  return latest;
}

const server = createServer(async (req, res) => {
  const url = req.url ?? "/";
  if (url.startsWith("/api/status")) {
    if (req.method !== "GET") {
      res.writeHead(405).end();
      return;
    }
    try {
      const body = JSON.stringify(await status());
      res.writeHead(200, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      });
      res.end(body);
    } catch {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "status unavailable" }));
    }
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405).end();
    return;
  }

  const filePath = safePath(DIST, url);
  if (!filePath) {
    res.writeHead(400).end("Bad request");
    return;
  }
  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error("not a file");
    const body = await readFile(filePath);
    res.writeHead(200, {
      "content-type": TYPES[path.extname(filePath)] ?? "application/octet-stream",
      "x-content-type-options": "nosniff",
      "cache-control": "no-store",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`cleviewer bridge on http://${HOST}:${PORT} (static + read-only /api/status)`);
});
