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
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.addInitScript(() => localStorage.setItem('varshith-theme', 'dark'));
  await page.goto("http://127.0.0.1:3001/", { timeout: 90000 });
  await page.waitForSelector(".settled");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
  const shot = async (name) => {
    await page.waitForTimeout(280);
    await page.screenshot({
      path: "proofs/studio-" + name + ".jpg",
      quality: 89,
    });
  };
  async function seek(p, name) {
    await page.evaluate((p) => {
      const reel = document.querySelector(".company-reel");
      window.scrollTo(
        0,
        reel.offsetTop + (reel.offsetHeight - innerHeight) * p,
      );
    }, p);
    await shot(name);
  }
  const go = async (id) => {
    if (id === "vovalyx")
      return page.evaluate(() =>
        document
          .getElementById("vovalyx")
          .scrollIntoView({ behavior: "instant" }),
      );
    const link = page.locator('nav a[href="#' + id + '"]:visible');
    if (!(await link.count())) await page.locator(".menu-toggle").click();
    await link.click();
  };
  await go("about");
  await shot("about");
  for (const p of [0.11, 0.25, 0.41, 0.6, 0.86]) await seek(p, p);
  await go("vovalyx");
  await shot("company");
  console.log(
    "Company checked",
    await page
      .locator(".company-copy")
      .evaluate((el) => [el.inert, getComputedStyle(el).opacity, scrollY]),
  );
  await go("projects");
  await shot("projects");
  await page.getByLabel("Next project").click();
  await page.waitForTimeout(850);
  assert.equal(await page.locator(".exhibit-detail h3").innerText(), "MRF R&D");
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(950);
  assert.equal(await page.locator(".exhibit-detail h3").innerText(), "UniConv");
  await page.getByLabel("Switch to light mode").click();
  await go("vovalyx");
  await shot("day");
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const fits = await page.evaluate(() => {
      const [a, b, c] = [".brand", "nav", ".socials"]
        .map((s) => document.querySelector(s).getBoundingClientRect())
        .sort((x, y) => x.left - y.left);
      return (
        a.right <= b.left &&
        b.right <= c.left &&
        c.right <= innerWidth &&
        document.documentElement.scrollWidth <= innerWidth
      );
    });
    console.log("header", width, fits);
    await go("vovalyx");
    await shot("company-" + width);
    if (width === 390) await seek(0.59, "mobile-role");
    await go("projects");
    await shot("projects-" + width);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("vovalyx");
  await shot("still");
  assert.equal(
    await page.locator(".company-copy").evaluate((el) => el.inert),
    false,
  );
  assert.deepEqual(errors, []);
  console.log("Studio checks passed");
} finally {
  await browser.close();
}
