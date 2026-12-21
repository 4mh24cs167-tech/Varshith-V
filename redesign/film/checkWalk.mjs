import { chromium } from "playwright";
import assert from "node:assert/strict";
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
    viewport: { width: 1440, height: 900 },
  });
  page.on("response", (r) => {
    if (r.status() >= 400) console.log("bad", r.status(), r.url());
  });
  page.on("pageerror", (e) => console.log("error", String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 250));
  });
  await page.goto("http://127.0.0.1:3001/", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  const shot = async (name) =>
    page.screenshot({ path: "proofs/walk-" + name + ".jpg", quality: 93 });
  const checkWalk = async () => {
    const result = await page.locator(".walker video").evaluate((video) => {
      const el = document.createElement("canvas");
      el.width = video.videoWidth;
      el.height = video.videoHeight;
      const ctx = el.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(video, 0, 0);
      const pixel = (x, y) =>
        ctx.getImageData(el.width * x, el.height * y, 1, 1).data[3];
      return [pixel(0.5, 0.37), pixel(0.968, 0.907), pixel(0.02, 0.2)];
    });
    assert.ok(
      result[0] > 245 && result[1] < 8 && result[2] < 8,
      result.join(","),
    );
  };
  await page.waitForSelector(".settled", { timeout: 25000 });
  await page.evaluate(() => document.fonts.ready);
  await shot("desktop");
  await page.locator(".play").click();
  await page.waitForSelector('[data-playback="native"]');
  await page.waitForTimeout(100);
  await shot("silhouette");
  await page.waitForTimeout(650);
  await checkWalk();
  await shot("step");
  await page.waitForTimeout(940);
  await shot("entry");
  await page.waitForTimeout(1250);
  await checkWalk();
  await shot("stride");
  console.log(
    "Desktop video",
    await page.locator(".walker video").evaluate((el) => {
      const { totalVideoFrames, droppedVideoFrames } =
        el.getVideoPlaybackQuality();
      return { time: el.currentTime, totalVideoFrames, droppedVideoFrames };
    }),
  );
  await page.waitForSelector(".settled");
  await page.locator(".scroll").click();
  await page.waitForTimeout(1800);
  await shot("space");
  const checkStack = async () => {
    assert.equal(
      await page.locator(".signature, .scanner, .landing, .projection").count(),
      0,
    );
    assert.equal(await page.locator(".stack-world .portrait").count(), 0);
    assert.equal(await page.locator(".tools .block").count(), 12);
    assert.equal(
      await page
        .locator(".stack-world")
        .evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
  };
  await checkStack();
  const light = () =>
    page.locator(".trail").evaluate((el) => el.toDataURL().slice(-1500));
  const first = await light();
  await page.waitForTimeout(340);
  assert.notEqual(await light(), first);
  await page.getByRole("button", { name: "Development" }).click();
  await page.waitForTimeout(1850);
  await shot("code");
  await checkStack();
  await page.getByRole("button", { name: "Platforms" }).click();
  await page.waitForTimeout(1850);
  await shot("platforms");
  await checkStack();
  await page.locator(".tools .up").click();
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await page.locator(".scroll").click();
  await page.waitForTimeout(1550);
  await checkStack();
  await shot("return");
  await page.locator(".tools .up").click();
  await page.waitForTimeout(1100);
  await page.getByRole("button", { name: "Contact", exact: true }).click();
  await shot("contact");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1280, 720],
    [844, 390],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(130);
    await shot("home-" + width);
    await page.locator(".menu-toggle").click();
    await page.locator("nav a[href='#stack']").click();
    await page.waitForTimeout(180);
    await shot("stack-" + width);
    await checkStack();
    assert.equal(await page.locator(".point").count(), 12);
  }
  console.log("Checks done");
} finally {
  await browser.close();
}
