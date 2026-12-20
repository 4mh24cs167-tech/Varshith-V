import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { once } from "node:events";
import { spawn } from "node:child_process";
await mkdir("previews", { recursive: true });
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
  await page.goto("http://127.0.0.1:3001/#journey", { timeout: 90000 });
  await page.waitForTimeout(1700);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const start =
      scrollY + document.getElementById("journey").getBoundingClientRect().top;
    window.goToFrame = (value) =>
      scrollTo({ top: start + value * innerHeight, behavior: "instant" });
    window.goToFrame(0);
    window.starts = new WeakMap();
  });
  await page.waitForTimeout(1400);
  const now = Date.now();
  await page.clock.install({ time: new Date(now) });
  await page.clock.pauseAt(new Date(now + 1500));
  const cdp = await page.context().newCDPSession(page);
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
      "previews/Journey-and-Contact.mp4",
    ],
    { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(ff, "exit");
  for (let n = 0; n < 430; n++) {
    await page.evaluate((n) => {
      const ease = (at, span) => {
        const t = Math.max(0, Math.min(1, (n - at) / span));
        return t * t * (3 - 2 * t);
      };
      window.goToFrame(
        0.7 * (ease(31, 24) + ease(116, 24) + ease(194, 24)) + ease(272, 40),
      );
      window.dispatchEvent(new Event("scroll"));
    }, n);
    await page.clock.runFor(
      Math.round(((n + 1) * 1000) / 30) - Math.round((n * 1000) / 30),
    );
    await page.evaluate((n) => {
      for (const a of [
        ...document.querySelectorAll("#journey,#contact"),
      ].flatMap((section) => section.getAnimations({ subtree: true }))) {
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
      console.log(n, await page.locator("header a[aria-current]").first().textContent());
  }
  ff.stdin.end();
  console.log("Exported", await done);
} finally {
  await browser.close();
}
