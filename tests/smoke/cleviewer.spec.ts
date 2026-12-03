import { expect, test } from "@playwright/test";

test.describe("cleviewer browser prototype", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector("#screen");
    // Wait for the station ident to finish before sending input.
    await page.waitForFunction(() =>
      (window as unknown as { __cleviewer?: { identDone(): boolean } }).__cleviewer?.identDone() === true,
    );
    await expect(page.locator("#channel-title")).toHaveText("THE GUIDE");
  });

  test("boots into the guide with a live picture", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await expect(page).toHaveTitle(/cleviewer/);
    await expect(page.locator("#channel-title")).toHaveText("THE GUIDE");

    const nonBlack = await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>("#screen");
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return 0;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if ((data[i] ?? 0) + (data[i + 1] ?? 0) + (data[i + 2] ?? 0) > 30) count++;
      }
      return count;
    });
    expect(nonBlack).toBeGreaterThan(1000);
    expect(errors).toEqual([]);
  });

  test("numeric tuning reaches channels and guide", async ({ page }) => {
    await page.keyboard.press("0");
    await page.keyboard.press("1");
    await expect(page.locator("#channel-title")).toHaveText("THE CLOCK");

    await page.keyboard.press("0");
    await page.keyboard.press("2");
    await expect(page.locator("#channel-title")).toHaveText("THE OBSERVATORY");

    await page.keyboard.press("4");
    await page.keyboard.press("2");
    await expect(page.locator("#channel-title")).toHaveText("HELLO WORLD");

    await page.keyboard.press("0");
    await page.keyboard.press("3");
    await expect(page.locator("#channel-title")).toHaveText("THE JUKEBOX");
    await page.keyboard.press("0");
    await page.keyboard.press("4");
    await expect(page.locator("#channel-title")).toHaveText("THE ARCADE");
    await page.keyboard.press("0");
    await page.keyboard.press("5");
    await expect(page.locator("#channel-title")).toHaveText("THE GALLERY");
    await page.keyboard.press("0");
    await page.keyboard.press("6");
    await expect(page.locator("#channel-title")).toHaveText("THE LAB");

    await page.keyboard.press("Escape");
    await expect(page.locator("#channel-title")).toHaveText("THE GUIDE");
  });

  test("channel up/down wraps and remote buttons work", async ({ page }) => {
    await page.keyboard.press("PageDown");
    await expect(page.locator("#channel-title")).toHaveText("SETTINGS");
    await page.keyboard.press("PageUp");
    await expect(page.locator("#channel-title")).toHaveText("THE GUIDE");

    await page.getByRole("button", { name: "CH ▲" }).click();
    await expect(page.locator("#channel-title")).toHaveText("THE CLOCK");
    await page.getByRole("button", { name: "Guide" }).click();
    await expect(page.locator("#channel-title")).toHaveText("THE GUIDE");
  });

  test("settings expose overscan and calibration", async ({ page }) => {
    await page.keyboard.press("9");
    await page.keyboard.press("9");
    await expect(page.locator("#channel-title")).toHaveText("SETTINGS");
    // Move to calibration grid row and toggle it.
    for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.locator("#channel-title")).toHaveText("SETTINGS");
  });

  test("mute is global and reported", async ({ page }) => {
    await page.keyboard.press("m");
    await expect(page.locator("#status")).toContainText("Sound off");
    await page.keyboard.press("m");
    await expect(page.locator("#status")).toContainText("Sound on");
  });

  test("canvas preserves 4:3 aspect", async ({ page }) => {
    const box = await page.locator("#screen").boundingBox();
    expect(box).not.toBeNull();
    if (box) expect(Math.abs(box.width / box.height - 4 / 3)).toBeLessThan(0.02);
  });

  test("preserves 4:3 on a 16:9 viewport", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(200);
    const box = await page.locator("#screen").boundingBox();
    expect(box).not.toBeNull();
    if (box) expect(Math.abs(box.width / box.height - 4 / 3)).toBeLessThan(0.02);
  });

  test("captures reference screenshots from the running app", async ({ page }) => {
    await page.screenshot({ path: "docs/screenshots/guide.png" });
    for (const [a, b, name] of [
      ["0", "1", "clock"],
      ["0", "2", "observatory"],
      ["0", "3", "jukebox"],
      ["0", "4", "arcade"],
      ["0", "5", "gallery"],
      ["0", "6", "lab"],
      ["9", "9", "settings"],
    ] as const) {
      await page.keyboard.press(a);
      await page.keyboard.press(b);
      await page.waitForTimeout(400);
      await page.locator("#screen").screenshot({ path: `docs/screenshots/${name}.png` });
    }
  });
});
