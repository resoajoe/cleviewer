import { defineChannel } from "../sdk";
import {
  formatBytes,
  formatUptime,
  type SystemStatus,
} from "../providers/system";

export default defineChannel({
  id: "lab",
  number: 6,
  title: "THE LAB",
  description: "Read-only local machine telemetry.",
  sdk: 1,
  create(ctx) {
    let status: SystemStatus | null = null;
    let nextRefresh = 0;
    let loading = false;

    async function refresh(): Promise<void> {
      if (loading) return;
      loading = true;
      try {
        const provider = ctx.data.provider("system");
        const value = provider ? await provider.read() : null;
        if (ctx.signal.aborted) return;
        if (value && typeof value === "object" && "simulated" in value) {
          status = value as SystemStatus;
        }
      } finally {
        loading = false;
      }
    }

    return {
      activate() {
        nextRefresh = 0;
      },
      action(action) {
        if (action.type === "ok") void refresh();
      },
      render(frame) {
        const { screen } = ctx;
        const area = screen.safeArea();
        screen.clear("ink");
        screen.text(area.x, area.y, "THE LAB", "mint");
        screen.text(area.x, area.y + 14, status?.simulated ? "SIMULATED DATA - NO LOCAL BRIDGE" : "LIVE LOCAL BRIDGE - READ ONLY", status?.simulated ? "amber" : "sky");

        if (frame.monoMs >= nextRefresh && !loading) {
          nextRefresh = frame.monoMs + 2000;
          void refresh();
        }

        if (!status) {
          screen.text(area.x, area.y + 48, "SAMPLING LOCAL STATUS...", "ice");
        } else {
          const rows: Array<[string, string]> = [
            ["CPU", status.cpu.usagePercent === null ? "unknown" : `${status.cpu.usagePercent}%`],
            ["MEMORY", status.memory
              ? `${formatBytes(status.memory.totalBytes - status.memory.availableBytes)} / ${formatBytes(status.memory.totalBytes)}`
              : "unknown"],
            ["UPTIME", status.uptimeSeconds === null ? "unknown" : formatUptime(status.uptimeSeconds)],
            ["DISK FREE", status.disk ? formatBytes(status.disk.freeBytes) : "unknown"],
            ["TEMP", status.temperatureC === null ? "unknown" : `${status.temperatureC.toFixed(1)} C`],
            ["SAMPLED", status.sampledAt.slice(11, 19)],
          ];
          rows.forEach(([label, value], i) => {
            const y = area.y + 42 + i * 18;
            screen.text(area.x, y, label, "slate");
            screen.text(area.x + 88, y, value, "cream");
          });
        }

        screen.text(area.x, area.y + area.h - 10, "OK REFRESH", "slate");
      },
    };
  },
});
