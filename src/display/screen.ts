import {
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  type Color,
  type Screen,
} from "../sdk";
import { glyphRows, GLYPH_WIDTH, normalizeText } from "./font";
import { colorHex, type Palette } from "./palette";

export interface DisplayProfile {
  /** Horizontal margin per edge, 0–15 percent. */
  readonly overscanX: number;
  /** Vertical margin per edge, 0–15 percent. */
  readonly overscanY: number;
  readonly palette: Palette;
}

/**
 * Owns the single logical framebuffer. Drawing is integer-coordinate and
 * clipped. The canvas is scaled with nearest-neighbor; aspect is preserved
 * with letter/pillarboxing.
 */
export class Framebuffer implements Screen {
  readonly width = SCREEN_WIDTH;
  readonly height = SCREEN_HEIGHT;
  private readonly pixels: Uint8ClampedArray;
  private profile: DisplayProfile;

  constructor(profile: DisplayProfile) {
    this.profile = profile;
    this.pixels = new Uint8ClampedArray(SCREEN_WIDTH * SCREEN_HEIGHT * 4);
  }

  setProfile(profile: DisplayProfile): void {
    this.profile = profile;
  }

  safeArea(): { x: number; y: number; w: number; h: number } {
    const mx = Math.round((SCREEN_WIDTH * this.profile.overscanX) / 100);
    const my = Math.round((SCREEN_HEIGHT * this.profile.overscanY) / 100);
    return {
      x: mx,
      y: my,
      w: SCREEN_WIDTH - mx * 2,
      h: SCREEN_HEIGHT - my * 2,
    };
  }

  private setPixel(x: number, y: number, color: Color): void {
    if (x < 0 || y < 0 || x >= SCREEN_WIDTH || y >= SCREEN_HEIGHT) return;
    const hex = colorHex(this.profile.palette, color);
    const i = (y * SCREEN_WIDTH + x) * 4;
    this.pixels[i] = Number.parseInt(hex.slice(1, 3), 16);
    this.pixels[i + 1] = Number.parseInt(hex.slice(3, 5), 16);
    this.pixels[i + 2] = Number.parseInt(hex.slice(5, 7), 16);
    this.pixels[i + 3] = 255;
  }

  clear(color: Color = "ink"): void {
    for (let y = 0; y < SCREEN_HEIGHT; y++) {
      for (let x = 0; x < SCREEN_WIDTH; x++) this.setPixel(x, y, color);
    }
  }

  pixel(x: number, y: number, color: Color): void {
    this.setPixel(Math.trunc(x), Math.trunc(y), color);
  }

  rect(x: number, y: number, w: number, h: number, color: Color): void {
    const x0 = Math.trunc(x);
    const y0 = Math.trunc(y);
    const x1 = x0 + Math.trunc(w);
    const y1 = y0 + Math.trunc(h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) this.setPixel(xx, yy, color);
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: Color): void {
    let ax = Math.trunc(x0);
    let ay = Math.trunc(y0);
    const bx = Math.trunc(x1);
    const by = Math.trunc(y1);
    const dx = Math.abs(bx - ax);
    const dy = -Math.abs(by - ay);
    const sx = ax < bx ? 1 : -1;
    const sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.setPixel(ax, ay, color);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ax += sx;
      }
      if (e2 <= dx) {
        err += dx;
        ay += sy;
      }
    }
  }

  text(x: number, y: number, value: string, color: Color = "cream", scale = 1): void {
    const s = Math.max(1, Math.trunc(scale));
    let cursor = Math.trunc(x);
    const top = Math.trunc(y);
    for (const char of normalizeText(value)) {
      for (let row = 0; row < GLYPH_WIDTH; row++) {
        const bits = glyphRows(char)[row] ?? 0;
        for (let col = 0; col < GLYPH_WIDTH; col++) {
          if ((bits & (0x80 >> col)) !== 0) {
            if (s === 1) this.setPixel(cursor + col, top + row, color);
            else this.rect(cursor + col * s, top + row * s, s, s, color);
          }
        }
      }
      cursor += GLYPH_WIDTH * s;
    }
  }

  /** Blit to a visible canvas, preserving 4:3 with nearest-neighbor scaling. */
  present(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): void {
    const image = new ImageData(new Uint8ClampedArray(this.pixels), SCREEN_WIDTH, SCREEN_HEIGHT);
    const offscreen = document.createElement("canvas");
    offscreen.width = SCREEN_WIDTH;
    offscreen.height = SCREEN_HEIGHT;
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) throw new Error("2D canvas unavailable");
    offCtx.putImageData(image, 0, 0);

    const scale = Math.max(
      1,
      Math.floor(Math.min(canvas.width / SCREEN_WIDTH, canvas.height / SCREEN_HEIGHT)),
    );
    const drawW = SCREEN_WIDTH * scale;
    const drawH = SCREEN_HEIGHT * scale;
    const dx = Math.floor((canvas.width - drawW) / 2);
    const dy = Math.floor((canvas.height - drawH) / 2);

    context.imageSmoothingEnabled = false;
    context.fillStyle = colorHex(this.profile.palette, "ink");
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(offscreen, dx, dy, drawW, drawH);
  }

  /** Test/debug access to the raw RGBA buffer. */
  snapshot(): Uint8ClampedArray {
    return new Uint8ClampedArray(this.pixels);
  }
}
