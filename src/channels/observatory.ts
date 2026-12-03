import { defineChannel } from "../sdk";
import { createRandom } from "../core/prng";
import { wrapText } from "../display/font";

/**
 * Approximate moon phase using a simple Julian-date model.
 * This is an illustration, not an astronomical ephemeris.
 */
export function moonPhase(date: Date): { ageDays: number; name: string; illumination: number } {
  const synodic = 29.530588853;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
  const days = date.getTime() / 86400000 - knownNewMoon;
  const age = ((days % synodic) + synodic) % synodic;
  const illumination = Math.round((1 - Math.cos((2 * Math.PI * age) / synodic)) * 50);
  const names = [
    "NEW MOON", "WAXING CRESCENT", "FIRST QUARTER", "WAXING GIBBOUS",
    "FULL MOON", "WANING GIBBOUS", "LAST QUARTER", "WANING CRESCENT",
  ];
  const index = Math.floor((age / synodic) * 8 + 0.5) % 8;
  return { ageDays: Math.round(age * 10) / 10, name: names[index] ?? "NEW MOON", illumination };
}

export default defineChannel({
  id: "observatory",
  number: 2,
  title: "THE OBSERVATORY",
  description: "Procedural stars and an illustrated moon.",
  sdk: 1,
  create(ctx) {
    return {
      render(frame) {
        const { screen } = ctx;
        const area = screen.safeArea();
        screen.clear("night");

        // Stable per-night sky: seeded by UTC date, not by tune event.
        const dayKey = Math.floor(frame.wallTime.getTime() / 86400000);
        const random = createRandom(dayKey ^ ctx.seed);
        for (let i = 0; i < 90; i++) {
          const x = area.x + Math.floor(random() * area.w);
          const y = area.y + 16 + Math.floor(random() * (area.h - 52));
          const phase = (frame.tick + i * 7) % 120;
          const bright = phase < 60;
          screen.pixel(x, y, bright ? "ice" : "slate");
        }

        const phase = moonPhase(frame.wallTime);
        const cx = area.x + area.w - 52;
        const cy = area.y + 46;
        // Simple illustrated disc: lit side grows with illumination.
        for (let dy = -16; dy <= 16; dy++) {
          for (let dx = -16; dx <= 16; dx++) {
            if (dx * dx + dy * dy > 256) continue;
            const lit = phase.illumination >= 50
              ? dx >= -16 + Math.round((100 - phase.illumination) / 6)
              : dx >= 16 - Math.round(phase.illumination / 3);
            screen.pixel(cx + dx, cy + dy, lit ? "cream" : "slate");
          }
        }

        screen.text(area.x, area.y, "THE OBSERVATORY", "mint");
        const lines = wrapText(
          `ILLUSTRATED MOON (NOT A LIVE SKY VIEW)\n${phase.name}  ${phase.illumination}% LIT  AGE ${phase.ageDays}D`,
          area.w,
        );
        lines.forEach((line, i) => {
          screen.text(area.x, area.y + area.h - 28 + i * 10, line, "ice");
        });
      },
    };
  },
});
