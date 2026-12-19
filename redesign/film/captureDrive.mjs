import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { once } from "node:events";
import { spawn } from "node:child_process";
await mkdir("previews/uniconv", { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 810 },
  });
  await page.clock.install({ time: new Date(2030, 1, 1) });
  await page.clock.pauseAt(new Date(2030, 1, 1, 0, 0, 10));
  const cdp = await page.context().newCDPSession(page);
  await page.goto("http://127.0.0.1:3001/drive", { timeout: 70000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((x) => x.decode()));
    window.starts = new WeakMap();
  });
  await page.waitForTimeout(750);
  await page.clock.runFor(1000);
  const ff = spawn(
    process.env.FFMPEG || "ffmpeg",
    [
      "-y",
      "-v",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      "30",
      "-vcodec",
      "mjpeg",
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-preset",
      "veryfast",
      "-crf",
      "16",
      "-an",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "previews/uniconv/Projects.mp4",
    ],
    { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(ff, "exit");
  for (let n = 0; n < 240; n++) {
    if (n === 93)
      await page.locator(".drive-next").evaluate((el) => el.click());
    await page.clock.runFor(
      Math.round(((n + 1) * 1000) / 30) - Math.round((n * 1000) / 30),
    );
    await page.evaluate((n) => {
      for (const a of document.getAnimations()) {
        if (!window.starts.has(a)) {
          a.pause();
          window.starts.set(a, n === 0 ? -60 : n);
        }
        a.currentTime = ((n - window.starts.get(a)) * 1000) / 30;
      }
    }, n);
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 94,
    });
    if (!ff.stdin.write(Buffer.from(data, "base64")))
      await once(ff.stdin, "drain");
    if (n % 40 === 0)
      console.log(n, await page.locator(".drive-text h1").innerText());
  }
  ff.stdin.end();
  console.log("Exported", await done);
} finally {
  await browser.close();
}
