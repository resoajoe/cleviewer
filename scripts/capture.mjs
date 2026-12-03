// Records a short demo video from the running app.
// Usage: npm run build && node scripts/capture.mjs
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}`;
mkdirSync("docs/captures", { recursive: true });

const server = spawn("npm", ["run", "preview", "--", "--port", String(PORT)], {
  stdio: "ignore",
  detached: false,
});

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(URL);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("preview server did not start");
}

try {
  await waitForServer();
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({
    viewport: { width: 960, height: 720 },
    recordVideo: { dir: "docs/captures", size: { width: 960, height: 720 } },
  });
  const page = await context.newPage();
  await page.goto(URL);
  await page.waitForSelector("#screen");
  await page.waitForTimeout(1600);

  const tune = async (a, b, waitMs) => {
    await page.keyboard.press(a);
    await page.keyboard.press(b);
    await page.waitForTimeout(waitMs);
  };

  await tune("0", "1", 1800);
  await tune("0", "2", 1800);
  await tune("0", "3", 1800);
  await tune("0", "4", 400);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(2000);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowRight");
  await tune("0", "5", 1800);
  await tune("0", "6", 1800);
  await tune("9", "9", 1800);

  const video = page.video();
  await context.close();
  if (video) await video.saveAs("docs/captures/cleviewer-demo.webm");
  await browser.close();
  console.log("saved docs/captures/cleviewer-demo.webm");
} finally {
  server.kill();
}
