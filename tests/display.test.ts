import { describe, expect, it } from "vitest";
import { PALETTES } from "../src/display/palette";
import { Framebuffer } from "../src/display/screen";

describe("palette profiles", () => {
  it("defines all sixteen colors in every profile", () => {
    for (const [name, palette] of Object.entries(PALETTES)) {
      expect(Object.keys(palette).length, name).toBe(16);
      for (const [color, hex] of Object.entries(palette)) {
        expect(hex, `${name}.${color}`).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });
});

describe("framebuffer", () => {
  it("clips out-of-bounds primitives", () => {
    const fb = new Framebuffer({ overscanX: 8, overscanY: 8, palette: PALETTES.color });
    expect(() => {
      fb.pixel(-1, -1, "cream");
      fb.rect(-10, -10, 20, 20, "mint");
      fb.line(-50, 0, 500, 300, "sky");
      fb.text(310, 230, "CLIP ME", "amber", 2);
      fb.clear("ink");
    }).not.toThrow();
  });

  it("computes safe area from overscan percentages", () => {
    const fb = new Framebuffer({ overscanX: 10, overscanY: 5, palette: PALETTES.color });
    expect(fb.safeArea()).toEqual({ x: 32, y: 12, w: 256, h: 216 });
  });

  it("renders text into the buffer", () => {
    const fb = new Framebuffer({ overscanX: 0, overscanY: 0, palette: PALETTES.color });
    fb.clear("ink");
    fb.text(0, 0, "A", "cream");
    const data = fb.snapshot();
    let nonBackground = 0;
    for (let i = 0; i < data.length; i += 4) {
      if ((data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0) > 30) nonBackground++;
    }
    expect(nonBackground).toBeGreaterThan(0);
  });
});
