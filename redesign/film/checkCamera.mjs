import { chromium } from "playwright";
import assert from "node:assert/strict";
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
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.addInitScript(() => localStorage.setItem('varshith-theme', 'dark'));
  await page.goto("http://127.0.0.1:3001/", { timeout: 90000 });
  await page.waitForSelector(".settled");
  const shot = (name) =>
    page.screenshot({ path: "proofs/camera-" + name + ".jpg", quality: 89 });
  async function at(p, label) {
    await page.evaluate(
      (n) => scrollTo({ top: innerHeight * n, behavior: "instant" }),
      p,
    );
    await page.waitForTimeout(p % 1 === 0 ? 1500 : 240);
    await shot(label);
  }
  await shot("home");
  await page.getByLabel("Switch to light mode").click();
  await at(1, "creative");
  await at(2, "dev");
  await at(3, "platforms");
  for (const p of [3.26, 3.41, 3.59, 3.7, 4]) await at(p, p);
  await page.locator(".awards-open").click();
  await page.keyboard.press("Escape");
  await page.getByLabel("Switch to dark mode").click();
  await at(3.48, "reverse");
  await at(3, "back");
  await page.locator('.primary-links [href="#about"]').click();
  await page.waitForTimeout(1900);
  await shot("end");
  assert.equal(
    await page.locator(".primary-links .current").getAttribute("href"),
    "#about",
  );
  await page.getByLabel("Switch to light mode").click();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const p of [1, 3, 3.42, 3.58, 4]) await at(p, "phone-" + p);
  assert.deepEqual(errors, []);
  console.log("Camera checks passed");
} finally {
  await browser.close();
}
