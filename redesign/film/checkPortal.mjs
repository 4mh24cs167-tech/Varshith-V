import { chromium } from "playwright";
import { strict as assert } from "node:assert";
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
    viewport: { width: 1280, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:3001/", {
    waitUntil: "load",
    timeout: 90000,
  });
  await page.waitForSelector(".settled", { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const at = async (progress, name) => {
    await page.evaluate(
      (p) => scrollTo({ top: p * innerHeight, behavior: "instant" }),
      progress,
    );
    await page.waitForTimeout(750);
    const state = await page.evaluate(() => {
      const portrait = document.querySelector(".portrait");
      const world = document.querySelector(".stack-world");
      const box = portrait.getBoundingClientRect();
      return {
        center: (box.left + box.width / 2) / innerWidth,
        top: box.top / innerHeight,
        bottom: box.bottom / innerHeight,
        position: world.getBoundingClientRect().top,
        opacity: Number(getComputedStyle(world).opacity),
        hero: document.querySelector(".hero").inert,
        removed: !document.querySelector(
          ".signature, .scanner, .landing, .projection",
        ),
      };
    });
    assert.ok(state.removed);
    assert.ok(Math.abs(state.center - 0.5) < 0.01);
    if (progress === 1)
      assert.ok(
        state.opacity === 1 && state.top > 0 && state.bottom < 1 && state.hero,
      );
    if (progress === 0) assert.ok(state.position >= 0 && !state.hero);
    await page.screenshot({
      path: "proofs/portal-" + name + ".jpg",
      quality: 91,
    });
    return state;
  };
  const timing = await page.evaluate(async () => {
    const deltas = [];
    const start = performance.now();
    let last = start;
    while (last - start < 1800) {
      const t = await new Promise(requestAnimationFrame);
      scrollTo({
        top: (innerHeight * 0.87 * (t - start)) / 1800,
        behavior: "instant",
      });
      deltas.push(t - last);
      last = t;
    }
    deltas.sort((a, b) => a - b);
    return [
      deltas.length,
      deltas[Math.floor(deltas.length / 2)],
      deltas[Math.floor(deltas.length * 0.95)],
    ];
  });
  console.log("Frames, median ms, p95 ms", timing);
  await at(0, "start");
  await at(0.31, "feet");
  const forward = await at(0.5, "middle");
  await at(0.67, "head");
  await at(1, "land");
  const reverse = await at(0.5, "reverse");
  assert.equal(reverse.position, forward.position);
  await at(0, "home");
  await page.setViewportSize({ width: 390, height: 844 });
  await at(0.5, "mobile-middle");
  await at(1, "mobile-land");
  await page.waitForTimeout(1800);
  await at(1, "trail");
  assert.deepEqual(errors, []);
  console.log("Transition checks passed");
} finally {
  await browser.close();
}
