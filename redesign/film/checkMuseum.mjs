import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.url(), r.status());
  });
  await p.addInitScript(() => localStorage.setItem('varshith-theme', 'dark'));
  await p.goto("http://127.0.0.1:3001/#projects", { timeout: 90000 });
  await p.waitForSelector(".guide canvas.ready", { timeout: 30000 });
  const shot = async (n) => {
    await p.waitForTimeout(500);
    await p.screenshot({ path: "proofs/gallery-" + n + ".jpg", quality: 92 });
  };
  const to = async (i) =>
    await p.evaluate((i) => {
      const r = document.querySelector("#projects");
      scrollTo({
        top:
          r.offsetTop +
          (i *
            (r.offsetHeight - document.querySelector(".museum").clientHeight)) /
            11,
        behavior: "instant",
      });
    }, i);
  await to(0);
  await shot("start");
  const title = () => p.locator(".exhibit-detail h3").textContent();
  console.log("first", await title());
  await p.getByRole("button", { name: "Next project" }).click();
  await p.waitForTimeout(1400);
  console.log("second", await title());
  await shot("second");
  await p.keyboard.press("ArrowLeft");
  await p.waitForTimeout(1100);
  await shot("reverse");
  await p.locator(".museum-top button").click();
  await shot("list");
  assert.equal(await p.locator(".project-choices button").count(), 12);
  await p.locator(".project-choices button").nth(4).click();
  await shot("code");
  await p.locator(".display-frame[data-current=true] button").click();
  await shot("big");
  await p.keyboard.press("Escape");
  const perf = await p.evaluate(async () => {
    const r = document.querySelector("#projects"),
      h =
        (r.offsetHeight - document.querySelector(".museum").clientHeight) / 11;
    const t0 = performance.now();
    let t = t0;
    const dt = [];
    while (t - t0 < 1700) {
      let next = await new Promise(requestAnimationFrame);
      dt.push(next - t);
      t = next;
      scrollTo({
        top: r.offsetTop + h * (4 + Math.min(1, (t - t0) / 1700)),
        behavior: "instant",
      });
    }
    dt.sort((a, b) => a - b);
    return [
      dt.length,
      dt[Math.floor(dt.length * 0.5)],
      dt[Math.floor(dt.length * 0.95)],
    ];
  });
  console.log("timing frames median p95", perf);
  await p.getByLabel("Switch to light mode").click();
  await shot("day");
  for (const [w, h, i] of [
    [390, 844, 5],
    [320, 568, 4],
    [768, 1024, 11],
    [844, 390, 1],
    [1280, 720, 11],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(300);
    await to(i);
    await p.waitForTimeout(450);
    await shot(w);
    console.log(w, await title());
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForTimeout(350);
  await to(0);
  await p.locator(".project-choices").count();
  await p.locator(".museum-top button").click();
  await p.locator(".project-choices button").first().click();
  await shot("reduce");
  assert.ok((await title()).includes("UniConv"));
  console.log("errors", errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
