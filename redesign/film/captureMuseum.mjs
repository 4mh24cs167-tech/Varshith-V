import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const cdp = await p.context().newCDPSession(p);
  await p.goto("http://127.0.0.1:3001/#projects", { timeout: 90000 });
  await p.waitForSelector(".guide canvas.ready");
  const [top, step, n] = await p.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    await document.fonts.ready;
    const images = [...document.querySelectorAll(".display-frame img")];
    await Promise.all(
      images.map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
    const root = document.getElementById("projects");
    scrollTo(0, root.offsetTop);
    return [
      root.offsetTop,
      (root.offsetHeight - innerHeight) / (images.length - 1),
      images.length,
    ];
  });
  await p.waitForTimeout(650);
  const t = Date.now();
  await p.clock.install({ time: new Date(t) });
  await p.clock.pauseAt(new Date(t + 1500));
  const ff = spawn(
    process.env.FFMPEG || "ffmpeg",
    [
      "-v",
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
      "Project-museum.mp4",
    ],
    { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
  );
  const complete = once(ff, "exit");
  for (let i = 0; i < n * 36; i++) {
    const f = Math.max(0, Math.min(1, ((i % 36) - 12) / 24));
    const pos = Math.min(n - 1, Math.floor(i / 36) + f * f * (3 - 2 * f));
    await p.evaluate(
      (y) => {
        scrollTo(0, y);
        window.dispatchEvent(new Event("scroll"));
      },
      top + step * pos,
    );
    await p.clock.runFor(
      Math.round(((i + 1) * 1000) / 24) - Math.round((i * 1000) / 24),
    );
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 92,
    });
    if (!ff.stdin.write(Buffer.from(data, "base64")))
      await once(ff.stdin, "drain");
    if (i % 72 === 0)
      console.log(
        "Frame",
        i,
        await p.locator(".exhibit-detail h3").textContent(),
      );
  }
  ff.stdin.end();
  console.log("Exported", await complete);
} finally {
  await browser.close();
}
