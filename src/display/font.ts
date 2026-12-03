/**
 * Original Cleviewer bitmap font.
 *
 * 8x8 glyphs, ASCII 32–95 (uppercase, digits, punctuation), authored for this
 * project. Lowercase input is uppercased for the teletext-style display.
 * Unsupported characters render as '?'. Each glyph is eight hex bytes, one
 * per row, most significant bit on the left.
 */

const GLYPH_ROWS: Readonly<Record<string, string>> = {
  " ": "0000000000000000",
  "!": "1818181800001800",
  '"': "6666660000000000",
  "#": "24247e247e242400",
  $: "183e603c067c1800",
  "%": "62660c1830664600",
  "&": "386c38766c6c3a00",
  "'": "1818180000000000",
  "(": "0c18303030180c00",
  ")": "30180c0c0c183000",
  "*": "00663cff3c660000",
  "+": "0018187e18180000",
  ",": "0000000000181830",
  "-": "0000007e00000000",
  ".": "000000000000181800",
  "/": "060c183060c08000",
  "0": "3c666e7666663c00",
  "1": "1838181818187e00",
  "2": "3c66060c30607e00",
  "3": "3c66061c06663c00",
  "4": "0c1c3c6c7e0c0c00",
  "5": "7e607c0606663c00",
  "6": "1c30607c66663c00",
  "7": "7e060c1830303000",
  "8": "3c66663c66663c00",
  "9": "3c66663e060c3800",
  ":": "0018180018180000",
  ";": "0018180018183000",
  "<": "0c18306030180c00",
  "=": "00007e007e000000",
  ">": "30180c060c183000",
  "?": "3c66060c18001800",
  "@": "3c666e6e60623c00",
  A: "183c66667e666600",
  B: "7c66667c66667c00",
  C: "3c66606060663c00",
  D: "786c6666666c7800",
  E: "7e60607c60607e00",
  F: "7e60607c60606000",
  G: "3c66606e66663c00",
  H: "6666667e66666600",
  I: "3c18181818183c00",
  J: "1e0c0c0c0c6c3800",
  K: "666c7870786c6600",
  L: "6060606060607e00",
  M: "62767e7e62626200",
  N: "66767e7e6e666600",
  O: "3c66666666663c00",
  P: "7c66667c60606000",
  Q: "3c6666666e6c3a00",
  R: "7c66667c786c6600",
  S: "3c66603c06663c00",
  T: "7e18181818181800",
  U: "6666666666663c00",
  V: "666666663c181800",
  W: "6262627e7e766200",
  X: "66663c183c666600",
  Y: "66663c1818181800",
  Z: "7e060c1830607e00",
  "[": "3c30303030303c00",
  "\\": "c06030180c060200",
  "]": "3c0c0c0c0c0c3c00",
  "^": "10386c4400000000",
  _: "0000000000007e00",
};

export const GLYPH_WIDTH = 8;
export const GLYPH_HEIGHT = 8;

const FALLBACK = "?";
const cache = new Map<string, readonly number[]>();

export function normalizeText(value: string): string {
  return value.toUpperCase();
}

export function glyphRows(char: string): readonly number[] {
  const key = normalizeText(char).slice(0, 1) || " ";
  const cached = cache.get(key);
  if (cached) return cached;

  const hex = GLYPH_ROWS[key] ?? GLYPH_ROWS[FALLBACK]!;
  const rows: number[] = [];
  for (let i = 0; i < 16; i += 2) {
    rows.push(Number.parseInt(hex.slice(i, i + 2), 16));
  }
  cache.set(key, rows);
  return rows;
}

/** Measure text width in pixels for a given scale. */
export function measureText(value: string, scale = 1): number {
  return normalizeText(value).length * GLYPH_WIDTH * scale;
}

/** Word-wrap to a pixel width, preserving explicit newlines. */
export function wrapText(value: string, maxWidth: number, scale = 1): string[] {
  const lines: string[] = [];
  const maxChars = Math.max(1, Math.floor(maxWidth / (GLYPH_WIDTH * scale)));
  for (const rawLine of normalizeText(value).split("\n")) {
    if (rawLine.length <= maxChars) {
      lines.push(rawLine);
      continue;
    }
    let current = "";
    for (const word of rawLine.split(" ")) {
      const candidate = current.length === 0 ? word : `${current} ${word}`;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current.length > 0) lines.push(current);
        current = word.length > maxChars ? word.slice(0, maxChars) : word;
      }
    }
    if (current.length > 0) lines.push(current);
  }
  return lines;
}
