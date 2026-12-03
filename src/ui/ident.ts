import type { Screen } from "../sdk";

/**
 * Brief original station ident. No flashing: a border draws in, the wordmark
 * appears, then the tagline. Progress is 0..1 and clamped by the caller.
 */
export function renderIdent(screen: Screen, progress: number): void {
  const p = Math.max(0, Math.min(1, progress));
  screen.clear("ink");
  const area = screen.safeArea();

  const inset = Math.round(20 - p * 12);
  screen.rect(area.x + inset, area.y + inset, area.w - inset * 2, 1, "mint");
  screen.rect(area.x + inset, area.y + area.h - inset - 1, area.w - inset * 2, 1, "mint");
  screen.rect(area.x + inset, area.y + inset, 1, area.h - inset * 2, "mint");
  screen.rect(area.x + area.w - inset - 1, area.y + inset, 1, area.h - inset * 2, "mint");

  if (p > 0.2) {
    const title = "CLEVIEWER";
    const width = title.length * 8 * 3;
    screen.text(Math.round((320 - width) / 2), 88, title, "cream", 3);
  }
  if (p > 0.5) {
    const tag = "TURN ON SOMETHING NEW";
    const width = tag.length * 8;
    screen.text(Math.round((320 - width) / 2), 132, tag, "amber");
  }
  if (p > 0.75) {
    const hint = "PRESS ANY KEY";
    const width = hint.length * 8;
    screen.text(Math.round((320 - width) / 2), 168, hint, "slate");
  }
}
