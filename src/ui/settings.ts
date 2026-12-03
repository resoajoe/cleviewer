import type { InputAction, Screen } from "../sdk";
import type { PaletteProfile } from "../display/palette";
import type { BuiltInView } from "./types";

export interface SettingsState {
  overscanX: number;
  overscanY: number;
  palette: PaletteProfile;
  reduceMotion: boolean;
  idleMinutes: number;
}

export interface SettingsHooks {
  onExport?: () => void;
  onReset?: () => void;
}

const PALETTES: readonly PaletteProfile[] = ["color", "highContrast", "monochrome", "light"];
const IDLE_OPTIONS = [0, 1, 5, 10] as const;

const HELP_LINES = [
  "ARROWS  MOVE / CHANGE",
  "ENTER   OK / SELECT",
  "ESC     GUIDE / BACK",
  "0-9     CHANNEL DIGITS",
  "PGUP/DN CHANNEL CHANGE",
  "M       MUTE",
  "+ / -   VOLUME",
];

export class SettingsView implements BuiltInView {
  private selected = 0;
  private showGrid = false;
  private showHelp = false;
  private readonly rows = [
    "Overscan horizontal",
    "Overscan vertical",
    "Palette",
    "Reduce motion",
    "Idle dim",
    "Input help",
    "Calibration grid",
    "Export config",
    "Reset settings",
  ];

  constructor(
    private readonly state: SettingsState,
    private readonly onChange: (state: SettingsState) => void,
    private readonly hooks: SettingsHooks = {},
  ) {}

  get calibrationVisible(): boolean {
    return this.showGrid;
  }

  action(action: InputAction): void {
    if (this.showHelp) {
      if (action.type === "ok" || action.type === "back" || action.type === "up" || action.type === "down") {
        this.showHelp = false;
      }
      return;
    }

    if (action.type === "up") this.selected = (this.selected - 1 + this.rows.length) % this.rows.length;
    if (action.type === "down") this.selected = (this.selected + 1) % this.rows.length;
    if (action.type !== "left" && action.type !== "right" && action.type !== "ok") return;

    const direction = action.type === "left" ? -1 : 1;
    const next = { ...this.state };

    if (this.selected === 0) next.overscanX = clamp(this.state.overscanX + direction, 0, 15);
    else if (this.selected === 1) next.overscanY = clamp(this.state.overscanY + direction, 0, 15);
    else if (this.selected === 2) {
      const i = PALETTES.indexOf(this.state.palette);
      next.palette = PALETTES[(i + direction + PALETTES.length) % PALETTES.length] ?? "color";
    } else if (this.selected === 3) next.reduceMotion = !this.state.reduceMotion;
    else if (this.selected === 4) {
      const i = IDLE_OPTIONS.indexOf(this.state.idleMinutes as (typeof IDLE_OPTIONS)[number]);
      next.idleMinutes = IDLE_OPTIONS[(i + direction + IDLE_OPTIONS.length) % IDLE_OPTIONS.length] ?? 0;
    } else if (this.selected === 5 && action.type === "ok") this.showHelp = true;
    else if (this.selected === 6 && action.type === "ok") this.showGrid = !this.showGrid;
    else if (this.selected === 7 && action.type === "ok") this.hooks.onExport?.();
    else if (this.selected === 8 && action.type === "ok") this.hooks.onReset?.();

    this.onChange(next);
  }

  render(screen: Screen, _wallTime: Date): void {
    const area = screen.safeArea();
    screen.clear("ink");

    if (this.showGrid) {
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

    if (this.showHelp) {
      screen.text(area.x, area.y + 34, "INPUT HELP", "amber");
      HELP_LINES.forEach((line, i) => {
        screen.text(area.x, area.y + 52 + i * 14, line, "ice");
      });
      screen.text(area.x, area.y + area.h - 10, "OK / BACK TO CLOSE", "slate");
      return;
    }

    const values = [
      `${this.state.overscanX}%`,
      `${this.state.overscanY}%`,
      this.state.palette,
      this.state.reduceMotion ? "on" : "off",
      this.state.idleMinutes === 0 ? "off" : `${this.state.idleMinutes} min`,
      "",
      this.showGrid ? "shown" : "hidden",
      "save",
      "reset",
    ];

    const rowHeight = 14;
    const startY = area.y + 36;
    for (let i = 0; i < this.rows.length; i++) {
      const y = startY + i * rowHeight;
      const selected = i === this.selected;
      if (selected) screen.rect(area.x - 2, y - 1, area.w + 4, rowHeight, "night");
      screen.text(area.x + 4, y, this.rows[i] ?? "", selected ? "cream" : "ice");
      const value = values[i] ?? "";
      if (value) {
        screen.text(area.x + area.w - 4 - value.length * 8, y, value, selected ? "amber" : "slate");
      }
    }

    screen.text(area.x, area.y + area.h - 10, "UP/DOWN SELECT  LEFT/RIGHT CHANGE  OK", "slate");
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
