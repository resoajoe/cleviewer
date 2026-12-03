export interface SystemStatus {
  readonly simulated: boolean;
  readonly sampledAt: string;
  readonly cpu: { readonly usagePercent: number | null };
  readonly memory: { readonly totalBytes: number; readonly availableBytes: number } | null;
  readonly uptimeSeconds: number | null;
  readonly disk: { readonly totalBytes: number; readonly freeBytes: number } | null;
  readonly temperatureC: number | null;
}

/**
 * Reads the optional loopback bridge. If it is not present, returns a
 * deterministic fixture that is unmistakably marked simulated.
 */
export function createSystemProvider(fetchImpl: typeof fetch = fetch): {
  id: string;
  read(): Promise<SystemStatus>;
} {
  return {
    id: "system",
    async read() {
      try {
        const response = await fetchImpl("/api/status", {
          headers: { accept: "application/json" },
          signal: AbortSignal.timeout(1500),
        });
        if (!response.ok) throw new Error("bridge unavailable");
        const data: unknown = await response.json();
        if (!isSystemStatus(data)) throw new Error("invalid status payload");
        return { ...data, simulated: false };
      } catch {
        return simulatedStatus();
      }
    },
  };
}

function isSystemStatus(value: unknown): value is SystemStatus {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.sampledAt !== "string") return false;
  if (typeof v.cpu !== "object" || v.cpu === null) return false;
  const cpu = v.cpu as Record<string, unknown>;
  if (cpu.usagePercent !== null && typeof cpu.usagePercent !== "number") return false;
  if (v.uptimeSeconds !== null && typeof v.uptimeSeconds !== "number") return false;
  if (v.temperatureC !== null && typeof v.temperatureC !== "number") return false;
  if (v.memory !== null) {
    if (typeof v.memory !== "object") return false;
    const m = v.memory as Record<string, unknown>;
    if (typeof m.totalBytes !== "number" || typeof m.availableBytes !== "number") return false;
  }
  if (v.disk !== null) {
    if (typeof v.disk !== "object") return false;
    const d = v.disk as Record<string, unknown>;
    if (typeof d.totalBytes !== "number" || typeof d.freeBytes !== "number") return false;
  }
  return true;
}

export function simulatedStatus(): SystemStatus {
  return {
    simulated: true,
    sampledAt: new Date(0).toISOString(),
    cpu: { usagePercent: 12 },
    memory: { totalBytes: 8 * 1024 ** 3, availableBytes: 5.25 * 1024 ** 3 },
    uptimeSeconds: 3 * 3600 + 17 * 60,
    disk: { totalBytes: 64 * 1024 ** 3, freeBytes: 41 * 1024 ** 3 },
    temperatureC: null,
  };
}

export function formatBytes(bytes: number): string {
  const gib = bytes / 1024 ** 3;
  if (gib >= 1) return `${gib.toFixed(1)} GiB`;
  return `${Math.round(bytes / 1024 ** 2)} MiB`;
}

export function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}
