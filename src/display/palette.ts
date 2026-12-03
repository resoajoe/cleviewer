import type { Color } from "../sdk";

export type PaletteProfile = "color" | "highContrast" | "monochrome" | "light";

export type Palette = Readonly<Record<Color, string>>;

/**
 * Original curated palette for Cleviewer. Not copied from any console or
 * broadcast system. Profiles remap names to preserve channel code.
 */
export const PALETTES: Readonly<Record<PaletteProfile, Palette>> = {
  color: {
    ink: "#101018",
    paper: "#f4f1de",
    cream: "#f2e8c9",
    mint: "#7bd88f",
    sky: "#6ec6e8",
    amber: "#f2b134",
    coral: "#ef6461",
    violet: "#b497d6",
    slate: "#5d6b7a",
    moss: "#7f9c5a",
    rose: "#e58aa5",
    gold: "#e0a458",
    ice: "#cfe8ef",
    ember: "#d95d39",
    night: "#1b1b2f",
    white: "#ffffff",
  },
  highContrast: {
    ink: "#000000",
    paper: "#ffffff",
    cream: "#ffffff",
    mint: "#00ff88",
    sky: "#66ddff",
    amber: "#ffcc00",
    coral: "#ff5555",
    violet: "#ddaaff",
    slate: "#aaaaaa",
    moss: "#aaff66",
    rose: "#ff99bb",
    gold: "#ffdd88",
    ice: "#ffffff",
    ember: "#ff7744",
    night: "#000000",
    white: "#ffffff",
  },
  monochrome: {
    ink: "#0a0a0a",
    paper: "#f5f5f5",
    cream: "#e8e8e8",
    mint: "#cccccc",
    sky: "#bbbbbb",
    amber: "#dddddd",
    coral: "#aaaaaa",
    violet: "#bbbbbb",
    slate: "#777777",
    moss: "#999999",
    rose: "#bbbbbb",
    gold: "#cccccc",
    ice: "#eeeeee",
    ember: "#888888",
    night: "#141414",
    white: "#ffffff",
  },
  light: {
    ink: "#1d1d1d",
    paper: "#f7f3e8",
    cream: "#2a2a2a",
    mint: "#2f7a4a",
    sky: "#2a6f8e",
    amber: "#9a6a00",
    coral: "#b03030",
    violet: "#6b4a8e",
    slate: "#4a5663",
    moss: "#4f6b33",
    rose: "#a04360",
    gold: "#8a5a10",
    ice: "#24434d",
    ember: "#a83c1f",
    night: "#e8e2d2",
    white: "#111111",
  },
};

export function colorHex(palette: Palette, color: Color): string {
  return palette[color];
}
