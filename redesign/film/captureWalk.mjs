// Capture the real page while advancing its animation and scroll clocks together.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  const cdp = await page.context().newCDPSession(page);
  const time = new Date("2026-12-16T08:00:00Z");
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(+time + 10000));
  // The browser's media clock is independent of Playwright's virtual clock.
  // Step the decoded video with the capture clock for a frame-accurate export.
  await page.addInitScript(() => {
    HTMLVideoElement.prototype.play = function () {
      window.walk = this;
      this.requestVideoFrameCallback = undefined;
      if (this.readyState >= 2) return Promise.resolve();
      return new Promise((resolve) =>
        this.addEventListener("loadeddata", resolve, { once: true }),
      );
    };
  });
  await page.goto("http://127.0.0.1:3001/", {
    waitUntil: "load",
    timeout: 90000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector(".walker img").decode();
    document.documentElement.style.scrollBehavior = "auto";
    window.starts = new WeakMap();
  });
  await page.waitForSelector(".walker video");
  await page.waitForFunction(
    () => document.querySelector(".walker video")?.readyState >= 4,
    {},
    { polling: 50, timeout: 20000 },
  );
  for (let i = 0; i < 120; i++) {
    await page.clock.runFor(50);
    if (await page.evaluate(() => Boolean(window.walk))) break;
  }
  if (!(await page.locator('[data-playback="native"]').count()))
    throw Error("Could not start native video preview");
  const ff = spawn(
    process.env.FFMPEG || "ffmpeg",
    [
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      "24",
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
      "17",
      "-an",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-y",
      "Varshith-walk-in.mp4",
    ],
    { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(ff, "exit");
  for (let n = 0; n < 483; n++) {
    if (n)
      await page.evaluate(async (n) => {
        const video = window.walk;
        if (!video.isConnected) return;
        if (n / 24 >= video.duration) {
          video.dispatchEvent(new Event("ended"));
        } else {
          await new Promise((resolve) => {
            video.addEventListener("seeked", resolve, { once: true });
            video.currentTime = n / 24;
          });
        }
      }, n);
    if (n)
      await page.clock.fastForward(
        Math.round((n * 1000) / 24) - Math.round(((n - 1) * 1000) / 24),
      );
    await page.evaluate((n) => {
      const ease = (a, b) => {
        let p = Math.max(0, Math.min(1, (n - a) / (b - a)));
        return p * p * (3 - 2 * p);
      };
      window.scrollTo(
        0,
        innerHeight *
          (ease(132, 201) + ease(247, 272) + ease(312, 337) + ease(382, 442)),
      );
      for (const a of document.getAnimations()) {
        if (a.timeline !== document.timeline) continue;
        if (!window.starts.has(a)) {
          a.pause();
          window.starts.set(a, n);
        }
        a.currentTime = ((n - window.starts.get(a)) * 1000) / 24;
      }
    }, n);
    if (n === 203) {
      await page.locator(".theme-toggle").evaluate((el) => el.click());
      await page.evaluate(() =>
        Promise.all(
          ["/sunrise.webp", "/studio-day.webp"].map((src) => {
            const img = new Image();
            img.src = src;
            return img.decode();
          }),
        ),
      );
    }
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 94,
    });
    if (!ff.stdin.write(Buffer.from(data, "base64")))
      await once(ff.stdin, "drain");
    if (n % 60 === 0)
      console.log("frame", n, await page.locator("main").getAttribute("class"));
  }
  ff.stdin.end();
  console.log("encoded", await done);
} finally {
  await browser.close();
}
