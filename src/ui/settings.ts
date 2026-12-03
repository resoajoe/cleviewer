import type { InputAction, Screen } from "../sdk";
import type { PaletteProfile } from "../display/palette";
import type { BuiltInView } from "./types";

export interface SettingsState {
  overscanX: number;
  overscanY: number;
  palette: PaletteProfile;
  reduceMotion: boolean;
}

const PALETTES: readonly PaletteProfile[] = ["color", "highContrast", "monochrome", "light"];

export class SettingsView implements BuiltInView {
  private selected = 0;
  private readonly rows = ["Overscan horizontal", "Overscan vertical", "Palette", "Reduce motion", "Calibration grid"];
  private showGrid = false;

  constructor(
    private readonly state: SettingsState,
    private readonly onChange: (state: SettingsState) => void,
  ) {}

  get calibrationVisible(): boolean {
    return this.showGrid;
  }

  action(action: InputAction): void {
    if (action.type === "up") this.selected = (this.selected - 1 + this.rows.length) % this.rows.length;
    if (action.type === "down") this.selected = (this.selected + 1) % this.rows.length;
    if (action.type !== "left" && action.type !== "right" && action.type !== "ok") return;

    const direction = action.type === "left" ? -1 : 1;
    const next = { ...this.state };

    if (this.selected === 0) next.overscanX = clamp(this.state.overscanX + direction, 0, 15);
    if (this.selected === 1) next.overscanY = clamp(this.state.overscanY + direction, 0, 15);
    if (this.selected === 2) {
      const i = PALETTES.indexOf(this.state.palette);
      next.palette = PALETTES[(i + direction + PALETTES.length) % PALETTES.length] ?? "color";
    }
    if (this.selected === 3) next.reduceMotion = !this.state.reduceMotion;
    if (this.selected === 4 && action.type === "ok") this.showGrid = !this.showGrid;

    this.onChange(next);
  }

  render(screen: Screen, _wallTime: Date): void {
    const area = screen.safeArea();
    screen.clear("ink");

    if (this.showGrid) {
      // Calibration geometry: safe-area frame, center cross and circle.
      screen.rect(area.x, area.y, area.w, 1, "slate");
      screen.rect(area.x, area.y + area.h - 1, area.w, 1, "slate");
      screen.rect(area.x, area.y, 1, area.h, "slate");
      screen.rect(area.x + area.w - 1, area.y, 1, area.h, "slate");
      const cx = 160;
      const cy = 120;
      screen.line(cx - 40, cy, cx + 40, cy, "slate");
      screen.line(cx, cy - 40, cx, cy + 40, "slate");
      for (let deg = 0; deg < 360; deg += 5) {
        const r = (deg * Math.PI) / 180;
        screen.pixel(Math.round(cx + Math.cos(r) * 48), Math.round(cy + Math.sin(r) * 48), "amber");
      }
    }

    screen.text(area.x, area.y, "SETTINGS", "mint", 2);
    const values = [
      `${this.state.overscanX}%`,
      `${this.state.overscanY}%`,
      this.state.palette,
      this.state.reduceMotion ? "on" : "off",
      this.showGrid ? "shown" : "hidden",
    ];

    for (let i = 0; i < this.rows.length; i++) {
      const y = area.y + 42 + i * 18;
      const selected = i === this.selected;
      if (selected) screen.rect(area.x - 2, y - 2, area.w + 4, 16, "night");
      screen.text(area.x + 4, y, this.rows[i] ?? "", selected ? "cream" : "ice");
      const value = values[i] ?? "";
      screen.text(area.x + area.w - 4 - value.length * 8, y, value, selected ? "amber" : "slate");
    }

    screen.text(area.x, area.y + area.h - 10, "LEFT/RIGHT CHANGE  OK TOGGLE", "slate");
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
