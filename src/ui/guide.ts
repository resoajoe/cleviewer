import type { InputAction, Screen } from "../sdk";
import type { BuiltInView, StationId } from "./types";

export interface GuideItem {
  number: StationId;
  title: string;
  description: string;
}

export class GuideView implements BuiltInView {
  private selected = 0;

  constructor(
    private readonly items: () => readonly GuideItem[],
    private readonly tune: (station: StationId) => void,
  ) {}

  action(action: InputAction): void {
    const items = this.items();
    if (items.length === 0) return;
    if (action.type === "up") {
      this.selected = (this.selected - 1 + items.length) % items.length;
    } else if (action.type === "down") {
      this.selected = (this.selected + 1) % items.length;
    } else if (action.type === "ok") {
      const item = items[this.selected];
      if (item) this.tune(item.number);
    } else if (action.type === "left" || action.type === "right") {
      const item = items[this.selected];
      if (item) this.tune(item.number);
    }
  }

  render(screen: Screen, wallTime: Date): void {
    const area = screen.safeArea();
    screen.clear("ink");
    screen.text(area.x, area.y, "CLEVIEWER", "mint", 2);
    screen.text(area.x, area.y + 20, "EVERY SCREEN DESERVES A SECOND LIFE", "cream");

    const items = this.items();
    const rowHeight = 16;
    const startY = area.y + 44;
    const visibleRows = Math.max(1, Math.floor((area.h - 70) / rowHeight));
    const start = Math.max(0, Math.min(this.selected - Math.floor(visibleRows / 2), items.length - visibleRows));

    for (let row = 0; row < visibleRows; row++) {
      const index = start + row;
      const item = items[index];
      if (!item) break;
      const y = startY + row * rowHeight;
      const isSelected = index === this.selected;
      if (isSelected) screen.rect(area.x - 2, y - 2, area.w + 4, rowHeight, "night");
      const number = String(item.number).padStart(2, "0");
      screen.text(area.x + 4, y, number, isSelected ? "amber" : "slate", 1);
      screen.text(area.x + 32, y, item.title, isSelected ? "cream" : "ice", 1);
    }

    const selected = items[this.selected];
    if (selected) {
      screen.text(area.x, area.y + area.h - 24, selected.description, "sky");
    }
    const clock = wallTime.toISOString().slice(11, 19);
    screen.text(area.x, area.y + area.h - 10, `${clock}  UP/DOWN SELECT  OK TUNE`, "slate");
  }
}
