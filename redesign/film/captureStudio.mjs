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
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  await page.goto("http://127.0.0.1:3001/#about", { timeout: 90000 });
  await page.waitForSelector(".settled");
  const cdp = await page.context().newCDPSession(page);
  const range = await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    await document.fonts.ready;
    const track = document.querySelector(".company-reel");
    scrollTo(0, track.offsetTop);
    await Promise.all(
      [...document.querySelectorAll("#projects img,.company-stage img")].map(
        (el) => {
          el.loading = "eager";
          return el.decode();
        },
      ),
    );
    return [
      track.offsetTop,
      track.offsetHeight - innerHeight,
      document.querySelector("#projects").offsetTop,
    ];
  });
  await page.waitForTimeout(1100);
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
      "16",
      "-an",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-y",
      "Vovalyx-and-projects.mp4",
    ],
    { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
  );
  const complete = once(ff, "exit");
  const stops = [
    [0, 0],
    [15, 0],
    [46, 0.18],
    [87, 0.41],
    [104, 0.42],
    [130, 0.58],
    [149, 0.6],
    [190, 0.89],
    [226, 1],
    [264, 1 + (range[2] - range[0] - range[1]) / range[1]],
    [312, 1 + (range[2] - range[0] - range[1]) / range[1]],
  ];
  for (let n = 0; n < 312; n++) {
    let j = 1;
    while (n > stops[j][0]) j++;
    const [t, a] = stops[j - 1],
      [end, b] = stops[j];
    const p = (n - t) / (end - t);
    const fraction = a + (b - a) * p * p * (3 - 2 * p);
    await page.evaluate(
      async (y) => {
        scrollTo(0, y);
        await new Promise(requestAnimationFrame);
      },
      range[0] + range[1] * fraction,
    );
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 94,
    });
    if (!ff.stdin.write(Buffer.from(data, "base64")))
      await once(ff.stdin, "drain");
    if (n % 75 === 0) console.log("Captured", n);
  }
  ff.stdin.end();
  console.log("Export", await complete);
} finally {
  await browser.close();
}
