import { defineChannel, type Color } from "../sdk";
import { createRandom } from "../core/prng";

const COMPOSITIONS = ["TIDAL GRID", "ORBITAL", "DUNES"] as const;
const PALETTES: readonly (readonly Color[])[] = [
  ["mint", "sky", "ice", "cream"],
  ["amber", "coral", "gold", "rose"],
  ["violet", "sky", "ice", "white"],
  ["moss", "mint", "cream", "amber"],
];

export default defineChannel({
  id: "gallery",
  number: 5,
  title: "THE GALLERY",
  description: "Generative compositions, never the same twice.",
  sdk: 1,
  create(ctx) {
    let composition = 0;
    let paletteIndex = 0;
    let motionPaused = false;
    let reduceMotion = false;
    let daySeed = 0;

    void ctx.data.provider("settings")?.read().then((value) => {
      if (isSettings(value)) reduceMotion = value.reduceMotion;
    });

    return {
      action(action) {
        if (action.type === "up" || action.type === "down") {
          const dir = action.type === "up" ? 1 : -1;
          composition = (composition + dir + COMPOSITIONS.length) % COMPOSITIONS.length;
        } else if (action.type === "left" || action.type === "right") {
          const dir = action.type === "left" ? -1 : 1;
          paletteIndex = (paletteIndex + dir + PALETTES.length) % PALETTES.length;
        } else if (action.type === "ok") {
          motionPaused = !motionPaused;
        }
      },
      render(frame) {
        const { screen } = ctx;
        const area = screen.safeArea();
        const colors = PALETTES[paletteIndex] ?? PALETTES[0]!;
        daySeed = Math.floor(frame.wallTime.getTime() / 86400000);
        const random = createRandom((daySeed ^ ctx.seed) >>> 0);
        const t = motionPaused || reduceMotion ? 0 : frame.tick * 0.015;

        screen.clear("ink");
        screen.text(area.x, area.y, "THE GALLERY", "mint");
        screen.text(area.x + area.w - 8 * 12, area.y, COMPOSITIONS[composition] ?? "", "amber");

        if (composition === 0) {
          // Tidal grid: horizontal lines displaced by travelling waves.
          for (let row = 0; row < 12; row++) {
            const baseY = area.y + 30 + row * 12;
            let prevX = area.x;
            let prevY = baseY;
            for (let x = 0; x <= area.w; x += 6) {
              const wave = Math.sin(x * 0.045 + t * 2 + row * 0.7) * 5;
              const y = Math.round(baseY + wave);
              if (x > 0) screen.line(prevX, prevY, area.x + x, y, colors[row % colors.length] ?? "cream");
              prevX = area.x + x;
              prevY = y;
            }
          }
        } else if (composition === 1) {
          // Orbital: bodies on seeded circular paths.
          const cx = area.x + area.w / 2;
          const cy = area.y + area.h / 2 + 8;
          for (let i = 0; i < 9; i++) {
            const radius = 18 + i * 9;
            const speed = 0.3 + random() * 0.7;
            const phase = random() * Math.PI * 2;
            const angle = t * speed + phase;
            const x = Math.round(cx + Math.cos(angle) * radius);
            const y = Math.round(cy + Math.sin(angle) * radius * 0.6);
            const color = colors[i % colors.length] ?? "cream";
            screen.rect(x - 2, y - 2, 5, 5, color);
            screen.line(cx, cy, x, y, "night");
          }
        } else {
          // Dunes: layered bands with seeded offsets.
          for (let band = 0; band < 6; band++) {
            const color = colors[band % colors.length] ?? "cream";
            const baseY = area.y + 42 + band * 22;
            const drift = Math.sin(t + band) * 6;
            for (let x = 0; x < area.w; x += 4) {
              const height = 8 + Math.round(6 * Math.sin(x * 0.03 + band * 1.3 + drift));
              screen.rect(area.x + x, baseY - height, 4, height + 22, color);
            }
          }
        }

        const status = motionPaused || reduceMotion ? "STILL" : "IN MOTION";
        screen.text(area.x, area.y + area.h - 10, `UP/DOWN FORM  LEFT/RIGHT COLOR  OK ${status}`, "slate");
      },
    };
  },
});

function isSettings(value: unknown): value is { reduceMotion: boolean } {
  return typeof value === "object" && value !== null && "reduceMotion" in value;
}

export { COMPOSITIONS, PALETTES };
