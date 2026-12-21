import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3001";
  const p = await browser.newPage({ viewport: { width: 1440, height: 830 } });
  const errors = [];
  fs.mkdirSync("proofs", { recursive: true });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 250));
  });
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url());
  });
  p.setDefaultTimeout(40000);
  const l = (s) => p.locator(s);
  const shot = async (file, wait = 400) => {
    await p.waitForTimeout(wait);
    await p.screenshot({
      path: "proofs/vv-" + file + ".jpg",
      quality: 90,
      timeout: 60000,
    });
  };
  const go = async (s, position = "center") =>
    l(s)
      .first()
      .evaluate(
        (e, block) => e.scrollIntoView({ behavior: "instant", block }),
        position,
      );
  const check = async () =>
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  await p.goto(url + "/vovalyx", { timeout: 90000, waitUntil: "load" });
  await p.waitForSelector(".vv-opening");
  await p.waitForFunction(
    () =>
      getComputedStyle(document.querySelector(".vv-doors")).visibility ===
      "hidden",
  );
  await shot("opening", 650);
  await check();
  await go("#founders", "start");
  await shot("team", 1300);
  for (let i = 0; i < 6; i++) {
    await l(".vv-portraits button").nth(i).click();
    assert.equal(
      await l(".vv-profile h3").textContent(),
      await l(".vv-portraits strong").nth(i).textContent(),
    );
  }
  assert.ok(
    await l(".vv-portraits img").evaluateAll((items) =>
      items.every((x) => x.naturalWidth > 0),
    ),
  );
  console.log("Team passed");
  await go(".vv-board");
  await shot("boardroom", 2000);
  await go(".vv-method");
  for (let i = 0; i < 4; i++) {
    await l(".vv-process button").nth(i).click();
    assert.equal(await l(".vv-phases [data-built=true]").count(), i + 1);
  }
  await go(".vv-exhibition");
  await shot("gallery", 870);
  for (let i = 0; i < 6; i++) {
    await l(".vv-exhibition button").nth(i).click();
    assert.ok(
      (await l(".vv-display a").getAttribute("href")).startsWith("https://"),
    );
  }
  console.log("Process and products passed");
  await go(".vc-stage");
  await shot("city", 1600);
  for (let i = 0; i < 16; i++) {
    await l(".vc-map button").nth(i).click();
    assert.equal(
      await l(".vc-info h3").textContent(),
      await l(".vc-map button").nth(i).getAttribute("aria-label"),
    );
  }
  for (let i = 1; i <= 4; i++) {
    await l(".vc-controls [role=group] button").nth(i).click();
    assert.equal(await l(".vc-map button").count(), 4);
    await l(".vc-step button").last().click();
  }
  await shot("filtered");
  await l(".vc-show-grid").click();
  assert.equal(await l(".vc-grid article:visible").count(), 4);
  await l(".vc-controls [role=group] button").first().click();
  assert.equal(await l(".vc-grid article:visible").count(), 16);
  await l(".vc-show-city").click();
  console.log("City passed");
  await go("#careers");
  await shot("careers", 1600);
  await l(".theme-toggle").click();
  await go(".vv-portraits");
  await shot("day", 900);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await l(".theme-toggle").click();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(url + "/vovalyx", { timeout: 90000 });
  await shot("mobile");
  await check();
  await go("#founders", "start");
  await shot("mobile-team", 650);
  await go("#solutions", "start");
  await shot("mobile-grid");
  assert.equal(await l(".vc-grid article:visible").count(), 16);
  await l(".vc-show-city").click();
  await shot("mobile-city");
  await l(".vc-map button").nth(3).click();
  await p.goto(url + "/#stack", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await p.waitForSelector("main.settled");
  await go("#stack", "start");
  for (const width of [390, 1440, 320, 844, 768]) {
    await p.setViewportSize({
      width,
      height:
        width === 844 ? 390 : width === 320 ? 568 : width === 768 ? 1024 : 840,
    });
    await go("#stack", "start");
    await p.waitForTimeout(350);
    assert.equal(await l(".stack-world .portrait").count(), 0);
    assert.equal(await l(".block").count(), 12);
    if (width === 390 || width === 1440) await shot("stack-" + width);
    await go("#contact", "start");
    await shot("footer-" + width);
    await check();
    assert.equal(await l(".studio-links a").count(), 3);
  }
  console.log("Stack and contact passed");
  await l(".menu-toggle").click();
  await l("a[href='/vovalyx']:visible").first().click();
  await p.waitForURL("**/vovalyx");
  assert.deepEqual(errors, []);
  console.log("story passed");
} finally {
  await browser.close();
}
