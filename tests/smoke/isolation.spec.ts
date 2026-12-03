import { expect, test } from "@playwright/test";

async function waitReady(page: import("@playwright/test").Page): Promise<void> {
  await page.waitForFunction(() =>
    (window as unknown as { __cleviewer?: { identDone(): boolean } }).__cleviewer?.identDone() === true,
  );
}

test("makes no external requests and keeps working offline", async ({ page, context }) => {
  const external: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
      external.push(request.url());
    }
  });

  await page.goto("/");
  await waitReady(page);

  for (const [a, b] of [["0", "1"], ["0", "2"], ["0", "3"], ["0", "4"], ["0", "5"], ["4", "2"]] as const) {
    await page.keyboard.press(a);
    await page.keyboard.press(b);
    await page.waitForTimeout(120);
  }
  expect(external).toEqual([]);

  await context.setOffline(true);
  await page.keyboard.press("0");
  await page.keyboard.press("1");
  await expect(page.locator("#channel-title")).toHaveText("THE CLOCK");
  await page.keyboard.press("PageUp");
  await expect(page.locator("#channel-title")).toHaveText("THE OBSERVATORY");
});
