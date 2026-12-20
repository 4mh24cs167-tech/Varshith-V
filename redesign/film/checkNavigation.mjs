import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 850 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(36000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const site = process.env.PORTFOLIO_URL || "http://127.0.0.1:3001";
  const snap = async (key) =>
    page.screenshot({
      path: "proofs/review-" + key + ".jpg",
      quality: 91,
      timeout: 60000,
    });
  // No real email. Exercise the form against local HTTP responses only.
  let requests = 0;
  await page.route("https://formsubmit.co/**", (route) => {
    if (route.request().method() === "OPTIONS")
      return route.fulfill({
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
        },
      });
    requests++;
    return route.fulfill({
      status: requests === 1 ? 503 : 200,
      json: { success: requests === 1 ? false : "true" },
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  await page.goto(site + "/", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await page.waitForSelector("main.settled");
  await page.evaluate(() => document.fonts.ready);
  const toggle = page.locator(".menu-toggle"),
    panel = page.locator("#portfolio-menu");
  await snap("home");
  for (const [width, height] of [
    [1440, 850],
    [1024, 768],
    [844, 390],
    [781, 760],
    [768, 1024],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(240);
    const fits = await page.evaluate(() => {
      const boxes = Array.from(document.querySelector("header").children, (n) =>
        n.getBoundingClientRect(),
      ).sort((a, b) => a.left - b.left);
      return (
        boxes.every(
          (box, i) =>
            box.left >= 0 &&
            box.right <= innerWidth &&
            (!i || box.left >= boxes[i - 1].right),
        ) && document.documentElement.scrollWidth === innerWidth
      );
    });
    assert(fits, "navbar overlap " + width);
    await toggle.click();
    await panel.waitFor({ state: "visible" });
    assert.equal(
      await panel.locator("a:visible").count(),
      width <= 780 ? 9 : 6,
    );
    const r = await panel.boundingBox();
    assert(
      r.x >= 0 && r.x + r.width <= width + 1 && r.y + r.height <= height + 1,
    );
    if ([1440, 390].includes(width)) await snap("menu-" + width);
    await page.keyboard.press("Escape");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    console.log("navbar", width);
  }
  await toggle.click();
  await panel.locator("a[href='#journey']").click();
  await page.waitForSelector("#journey.journey-ready");
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  await page.locator("header .contact-link").click();
  await page.waitForSelector("#contact.on-screen");
  const cta = page.locator(".end-buttons>.send-cta");
  await cta.click();
  const form = page.locator(".message-dialog form"),
    submit = form.locator("button");
  await submit.click();
  assert.equal(requests, 0);
  await form.locator("[name=name]").fill("Local preview");
  await form.locator("[name=email]").fill("preview@example.com");
  await form.locator("[name=message]").fill("A local test message");
  await snap("form-mobile");
  await submit.click();
  await form.getByText(/confirm submission/).waitFor();
  assert.equal(
    await form.locator("[name=message]").inputValue(),
    "A local test message",
  );
  await submit.click();
  await page.locator(".message-sent").waitFor();
  assert.equal(requests, 2);
  await page.getByRole("button", { name: "Done" }).click();
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.evaluate(() =>
    document.getElementById("contact").scrollIntoView({ behavior: "instant" }),
  );
  await page.waitForTimeout(500);
  await snap("contact");
  await cta.click();
  await snap("form-desktop");
  await page.keyboard.press("Escape");
  console.log("form validation, failure, draft, success");
  await page.locator(".theme-toggle").click();
  await cta.click();
  await snap("form-light");
  await page.keyboard.press("Escape");
  await toggle.click();
  await snap("menu-light");
  await page.keyboard.press("Escape");
  await page.locator(".theme-toggle").click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const missing = await page.goto(site + "/lost-frame", {
    waitUntil: "domcontentloaded",
    timeout: 85000,
  });
  assert.equal(missing.status(), 404);
  await page.waitForSelector(".missing-frame");
  await page.waitForTimeout(1800);
  await snap("404");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("404-mobile");
  await page.locator(".frame-copy a[href='/#projects']").click();
  await page.waitForSelector("#projects .display-frame[data-current=true]");
  assert.equal(new URL(page.url()).hash, "#projects");
  assert.deepEqual(errors, []);
  console.log("404 and return link passed");
} finally {
  await browser.close();
}
