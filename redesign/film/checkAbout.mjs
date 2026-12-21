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
    viewport: { width: 1440, height: 900 },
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
    page.screenshot({ path: "proofs/about-" + name + ".jpg", quality: 90 });
  await page.locator(".primary-links a[href='#about']").click();
  await page.waitForSelector(".primary-links a.current[href='#about']");
  await page.waitForTimeout(1400);
  await shot("dark");
  assert.equal(await page.locator(".figures b").first().innerText(), "8.74");
  assert.equal(await page.locator(".space[data-live]").count(), 0);
  await page.locator(".awards-open").click();
  assert.equal(await page.locator("dialog[open] li").count(), 3);
  await shot("awards");
  await page.keyboard.press("Escape");
  await page.getByLabel("Switch to light mode").click();
  await page.waitForTimeout(700);
  await shot("light");
  for (const [width, height] of [
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [541, 700],
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() =>
      document.getElementById("about").scrollIntoView({ behavior: "instant" }),
    );
    await page.waitForTimeout(350);
    await shot(width);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Overflow at " + width,
    );
    const fits = await page.evaluate(() => {
      const [a, b, c] = [".brand", "nav", ".socials"].map((s) =>
        document.querySelector(s).getBoundingClientRect(),
      ).sort((x,y)=>x.left-y.left);
      return a.right <= b.left && b.right <= c.left && c.right <= innerWidth;
    });
    assert.ok(fits, "Header overlap at " + width);
    await page.locator(".awards-open").click();
    await page.getByLabel("Close awards").click();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("a.brand").click();
  await page.locator(".primary-links a[href='#about']").click();
  await page.waitForSelector(".primary-links a.current[href='#about']");
  assert.deepEqual(errors, []);
  console.log("About checks passed");
} finally {
  await browser.close();
}
