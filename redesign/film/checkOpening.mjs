import { chromium } from "playwright";
import { strict as assert } from "node:assert";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3001";
  await p.clock.install({ time: new Date(2030, 1, 1) });
  await p.clock.pauseAt(new Date(2030, 1, 1, 0, 0, 10));
  await p.goto(url, { timeout: 50000, waitUntil: "load" });
  await p.waitForTimeout(900);
  await p.clock.runFor(655);
  await p.screenshot({ path: "proofs/monogram.jpg", quality: 94 });
  assert.ok(await p.locator(".intro-veil.drawing").count());
  await p.clock.runFor(270);
  assert.equal(await p.locator(".intro-veil").count(), 0);
  // Sample the CSS title shot before letting the walking video advance.
  await p.evaluate(() => {
    for (const a of document
      .querySelector(".hero")
      .getAnimations({ subtree: true })) {
      if (["title-rays", "title-flare", "type-in"].includes(a.animationName))
        a.currentTime = 2010;
    }
  });
  assert.ok(
    await p
      .locator(".title-impact i")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).opacity) > 0.08),
  );
  await p.screenshot({ path: "proofs/title-impact.jpg", quality: 92 });
  await p.clock.resume();
  await p.waitForSelector(".settled", { timeout: 25000 });
  await p.evaluate(() =>
    scrollTo({ top: innerHeight * 0.66, behavior: "instant" }),
  );
  await p.waitForTimeout(300);
  assert.equal(
    await p
      .locator(".point")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "launch-tools",
  );
  await p.screenshot({ path: "proofs/launch-tools.jpg", quality: 92 });
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.mouse.move(193, 300);
  await p.waitForTimeout(550);
  assert.match(
    await p.locator("h1 svg").evaluate((el) => el.style.transform),
    /rotateY/,
  );
  await p.locator(".theme-toggle").click();
  await p.waitForTimeout(180);
  await p.screenshot({ path: "proofs/wipe.jpg", quality: 89 });
  await p.waitForTimeout(620);
  await p.setViewportSize({ width: 390, height: 844 });
  const transferred = await p.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((e) => e.name.includes("/fame/spin-")),
  );
  assert.equal(transferred.length, 0);
  await p.evaluate(() => scrollTo({ top: innerHeight, behavior: "instant" }));
  await p.waitForTimeout(600);
  console.log("No 360° atlases downloaded during initial visit");
  await p.evaluate(() =>
    scrollTo({
      top:
        document.querySelector("#awards").getBoundingClientRect().top + scrollY,
      behavior: "instant",
    }),
  );
  await p.waitForTimeout(1300);
  await p.locator(".fame-item").click();
  await p.waitForSelector(".award-spin img.loaded");
  const box = await p.locator(".award-spin").boundingBox();
  await p.mouse.move(box.x + 8, box.y + box.height / 2);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, {
    steps: 9,
  });
  await p.mouse.up();
  const value = await p.locator(".award-viewer input").inputValue();
  assert.ok(+value > 20);
  console.log("Drag rotation", value);
} finally {
  await browser.close();
}
