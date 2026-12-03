// Read-only Linux system status sampling. No shell, no privileged calls.
// Parsing functions are pure and tested with fixtures.

export function parseMeminfo(text) {
  const values = {};
  for (const line of text.split("\n")) {
    const match = /^([A-Za-z]+):\s+(\d+)\s+kB/.exec(line);
    if (match) values[match[1]] = Number(match[2]) * 1024;
  }
  const total = values.MemTotal;
  const available = values.MemAvailable;
  if (!Number.isFinite(total) || !Number.isFinite(available)) return null;
  return { totalBytes: total, availableBytes: available };
}

export function parseUptime(text) {
  const first = Number.parseFloat(text.split(/\s+/)[0] ?? "");
  return Number.isFinite(first) && first >= 0 ? first : null;
}

export function parseStat(text) {
  const line = text.split("\n").find((l) => l.startsWith("cpu "));
  if (!line) return null;
  const parts = line.trim().split(/\s+/).slice(1).map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return null;
  const [user = 0, nice = 0, system = 0, idle = 0, iowait = 0, irq = 0, softirq = 0, steal = 0] = parts;
  const idleAll = idle + iowait;
  const total = user + nice + system + idle + iowait + irq + softirq + steal;
  return { idleAll, total };
}

export function cpuUsage(previous, current) {
  if (!previous || !current) return null;
  const totalDelta = current.total - previous.total;
  const idleDelta = current.idleAll - previous.idleAll;
  if (totalDelta <= 0) return null;
  return Math.max(0, Math.min(100, Math.round((1 - idleDelta / totalDelta) * 100)));
}

export function parseTemperature(text) {
  const raw = Number.parseInt(text.trim(), 10);
  if (!Number.isFinite(raw)) return null;
  return Math.round(raw / 100) / 10;
}

export async function sampleStatus(io) {
  const now = io.now();
  const [memText, uptimeText, statText, tempText, disk] = await Promise.all([
    io.readText("/proc/meminfo"),
    io.readText("/proc/uptime"),
    io.readText("/proc/stat"),
    io.readText("/sys/class/thermal/thermal_zone0/temp"),
    io.diskUsage("/"),
  ]);
  const stat = statText ? parseStat(statText) : null;
  const previous = io.previousStat();
  const usage = stat && previous ? cpuUsage(previous, stat) : null;
  if (stat) io.setPreviousStat(stat);

  return {
    simulated: false,
    sampledAt: now,
    cpu: { usagePercent: usage },
    memory: memText ? parseMeminfo(memText) : null,
    uptimeSeconds: uptimeText ? parseUptime(uptimeText) : null,
    disk,
    temperatureC: tempText ? parseTemperature(tempText) : null,
  };
}
