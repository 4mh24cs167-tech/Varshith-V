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
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  const site = process.env.PORTFOLIO_URL || "http://127.0.0.1:3001";
  await page.goto(site + "/#journey", { timeout: 90000 });
  const shot = async (name, wait = 900) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: "proofs/end-" + name + ".jpg", quality: 91 });
  };
  const go = async (id) =>
    page.evaluate(
      (id) =>
        document.getElementById(id).scrollIntoView({ behavior: "instant" }),
      id,
    );
  const stop = (i) => page.locator(".journey-nav button").nth(i);
  await page.waitForSelector(".journey-ready", { timeout: 30000 });
  await shot("start", 1650);
  assert.deepEqual(await page.locator("[data-grade]").allTextContents(), [
    "94.72",
    "93.83",
    "8.74",
  ]);
  assert.match(await page.locator(".school-line").innerText(), /Jnana Bandhu/);
  for (let i = 1; i <= 3; i++) {
    await stop(i).click();
    await shot(i, 1450);
    console.log(await page.locator(".journey-copy h2").innerText());
    await page.locator(".journey-action").click();
    await page.locator(".mini-game[open] .close").click();
  }
  await page.locator(".journey-nav a").click();
  await shot("contact", 4050);
  assert.equal(await page.locator("header .contact-link[aria-current]").innerText(), "CONTACT");
  assert.equal(
    await page.locator('.end-email > a[href^="mailto:"]').getAttribute("href"),
    "mailto:varshithv252@gmail.com",
  );
  assert.equal(await page.locator(".end-links a").count(), 3);
  const file = await page.request.get(site + "/resume.pdf");
  assert.equal(file.status(), 200);
  assert.equal(await page.locator("#contact .autograph").count(), 0);
  assert.doesNotMatch(await page.locator("main").textContent(), /scene\s*\d+/i);
  await page.locator(".theme-toggle").click();
  await shot("light", 450);
  await go("journey");
  await shot("light-study", 1550);
  await page.locator(".theme-toggle").click();
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(140);
    await go("journey");
    await shot("study-" + width, 1550);
    const size = () =>
      page.evaluate(() => {
        const b = (s) => document.querySelector(s).getBoundingClientRect();
        return [
          document.documentElement.scrollWidth,
          Math.min(b("nav").left,b(".socials").left) - b(".brand").right,
          Math.max(b(".socials").left - b("nav").right,b("nav").left - b(".socials").right),
          b(".journey-nav").top - b(".journey-copy").bottom,
          b(".journey-copy").top - b("header").bottom,
        ].map(Math.round);
      });
    const metrics = await size();
    console.log(width, metrics);
    assert.equal(metrics[0], width);
    assert.ok(metrics.slice(1).every((v) => v >= 0));
    await go("contact");
    await shot("final-" + width, 300);
    if (width === 390) {
      await page.locator(".menu-toggle").click();
      await page.locator('.section-shortcuts a[href="#journey"]').click();
      await page.waitForTimeout(1350);
      assert.equal(
        await page.locator("nav .current").getAttribute("href"),
        "#journey",
      );
      await go("contact");
      assert.equal(await page.locator("#contact .autograph").count(), 0);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("journey");
  await stop(2).click();
  await page.waitForTimeout(250);
  assert.equal(await stop(2).getAttribute("aria-current"), "step");
  await go("contact");
  await shot("reduced", 300);
  assert.deepEqual(errors, []);
  console.log("Journey and contact checks passed");
} finally {
  await browser.close();
}
