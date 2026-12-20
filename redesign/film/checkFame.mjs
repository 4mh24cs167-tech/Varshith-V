import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 810 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await page.goto("http://127.0.0.1:3001/#awards", { timeout: 90000 });
  page.setDefaultTimeout(7000);
  const shot = async (key) => {
    await page.waitForTimeout(800);
    await page.screenshot({ path: "proofs/fame-" + key + ".jpg", quality: 90 });
  };
  await page.waitForTimeout(2200);
  await shot("start");
  const status = () =>
    page.evaluate(() => [
      scrollY,
      document.querySelector("#awards").getBoundingClientRect().top,
      document.querySelector(".fame-doors").style.getPropertyValue("--swing"),
      document.querySelector(".fame-description strong").textContent,
      document.querySelector("header a[aria-current]")?.textContent,
    ]);
  console.log(await status());
  const to = async (f) =>
    page.evaluate((f) => {
      const y =
        scrollY + document.getElementById("awards").getBoundingClientRect().top;
      scrollTo({
        top: y + f * document.querySelector(".fame-stage").offsetHeight,
        behavior: "instant",
      });
    }, f);
  await to(-1.6);
  await shot("gallery");
  await page.locator(".exhibit-controls a").click();
  await page.waitForTimeout(650);
  await shot("doors");
  assert.equal((await status())[2], "0deg");
  await page.locator(".fame-enter").click();
  await page.waitForTimeout(1350);
  assert.equal((await status())[2], "92deg");
  await to(-0.56);
  await shot("opening");
  assert.match((await status())[2], /^\d+\.\d+deg$/);
  await to(0);
  await shot("first");
  await page.locator(".fame-steps button").last().click();
  await shot("second");
  console.log(await status());
  await page.locator(".fame-item").click();
  await shot("detail");
  await page.keyboard.press("Escape");
  await page.locator(".fame-intro button").click();
  await shot("list");
  await page.locator(".fame-row").last().click();
  await shot("final");
  console.log(await status());
  await to(0);
  await page.locator(".theme-toggle").click();
  await shot("light");
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [768, 1024],
    [844, 390],
    [1280, 720],
    [1024, 768],
    [375, 667],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(200);
    await to(0);
    if (width === 390) {
      await shot("dayphone");
      await to(-1.17);
      await shot("door-phone");
      await to(-0.56);
      await shot("open-phone");
      await to(0);
      await page.locator(".theme-toggle").click();
    }
    await shot(width);
    console.log(
      width,
      await page.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        return [
          document.documentElement.scrollWidth,
          Math.min(box("nav").left,box(".socials").left) - box(".brand").right,
          Math.max(box(".socials").left - box("nav").right,box("nav").left - box(".socials").right),
          box(".fame-footer").top - box(".fame-display").bottom,
        ];
      }),
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(300);
  await to(0);
  await shot("reduce");
  await page.locator(".fame-steps button").nth(4).click();
  assert.equal((await status())[3], "BYJU’S");
  assert.deepEqual(errors, []);
  console.log("Fame checks passed");
} finally {
  await browser.close();
}
