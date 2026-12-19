import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  await p.goto("http://127.0.0.1:3001/drive", { timeout: 60000 });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode()));
  });
  const shot = async (n) =>
    p.screenshot({ path: "proofs/drive-" + n + ".jpg", quality: 93 });
  const link = () => p.locator(".drive-actions a").getAttribute("href");
  await p.waitForTimeout(1100);
  await shot("first");
  assert.equal(await link(), "https://uniconv-psi.vercel.app");
  await p.locator(".drive-shot").click();
  await shot("preview");
  await p.keyboard.press("Escape");
  await p.locator(".drive-next").click();
  await p.waitForTimeout(430);
  await shot("flight");
  await p.waitForTimeout(1100);
  await shot("second");
  assert.equal(await link(), "https://mitm-rd.vercel.app");
  await p.mouse.wheel(0, -120);
  await p.waitForTimeout(1700);
  assert.equal(await link(), "https://uniconv-psi.vercel.app");
  for (const [w, h] of [
    [390, 844],
    [320, 568],
    [768, 1024],
    [1280, 720],
    [844, 390],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(250);
    await shot(w);
    console.log(
      w,
      await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
        ...[".drive-art", ".drive-text", ".drive-foot"].map((s) => {
          let b = document.querySelector(s).getBoundingClientRect();
          return [Math.round(b.top), Math.round(b.bottom)];
        }),
      ]),
    );
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(150);
  assert.equal(await link(), "https://mitm-rd.vercel.app");
  await p.locator(".drive-top button").click();
  await p.locator(".drive-menu button:not(.close)").first().click();
  assert.equal(await link(), "https://uniconv-psi.vercel.app");
  assert.deepEqual(errors, []);
  console.log("Preview tests passed");
} finally {
  await browser.close();
}
