import { chromium, webkit, firefox, devices } from "playwright";
import { strict as assert } from "node:assert";
const engine = process.argv[2] || "chrome",
  mobile = ["webkit", "android"].includes(engine);
const driver =
  engine === "webkit" ? webkit : engine === "firefox" ? firefox : chromium;
const browser = await driver.launch(
  driver === chromium
    ? {
        executablePath:
          process.env.CHROME ||
          "C:/Program Files/Google/Chrome/Application/chrome.exe",
      }
    : {},
);
try {
  const p = await browser.newPage(
    mobile
      ? {
          ...devices[engine === "webkit" ? "iPhone 13" : "Pixel 7"],
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1366, height: 768 } },
  );
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("error", e.message.slice(0, 250));
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log("console", m.text().slice(0, 180));
  });
  p.setDefaultTimeout(9000);
  const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3001";
  const wait = (t) => p.waitForTimeout(t);
  const shot = async (name, t = 0) => {
    await wait(t);
    await p.screenshot({
      path: "proofs/motion-" + engine + "-" + name + ".jpg",
      quality: 90,
      scale: "css",
      timeout: 45000,
    });
  };
  const go = async (id) => {
    await p.evaluate(
      (id) =>
        document.getElementById(id).scrollIntoView({ behavior: "instant" }),
      id,
    );
    await wait(975);
  };
  await p.goto(url, { waitUntil: "domcontentloaded", timeout: 75000 });
  await p.waitForFunction(
    () =>
      document.querySelector("main.settled") ||
      document
        .querySelector(".intro-veil canvas")
        ?.getContext("2d")
        .getImageData(270, 85, 100, 150)
        .data.some((x) => x) ||
      document.querySelector("main[data-playback]"),
    null,
    { timeout: 30000 },
  );
  await shot("start", 330);
  await p.waitForSelector("main.settled", { timeout: 18000 });
  await shot("home");
  assert.ok(
    (
      await p.locator('meta[property="og:image"]').getAttribute("content")
    ).endsWith("share.jpg"),
  );
  console.log(engine, "intro and metadata");
  if (!mobile) {
    await p.mouse.move(175, 300);
    await wait(220);
    assert.equal(await p.locator(".pointer-halo").isVisible(), true);
  }
  await p.locator(".theme-toggle").click();
  await wait(950);
  assert.equal(await p.locator("html").getAttribute("data-theme"), "light");
  await p.locator(".theme-toggle").click();
  await wait(900);
  await go("stack");
  const first = await p.locator(".block").first().boundingBox();
  const hit = [first.x + first.width / 2, first.y + first.height / 2];
  if (mobile) await p.touchscreen.tap(...hit);
  else await p.mouse.click(...hit);
  await shot("stack", 420);
  assert.ok(await p.locator(".skill-note").isVisible());
  await go("about");
  await shot("desk");
  await p.evaluate(() => {
    const c = document.querySelector(".company-reel");
    scrollTo({
      top: c.offsetTop + 0.305 * (c.offsetHeight - innerHeight),
      behavior: "instant",
    });
  });
  await shot("code", 420);
  await go("projects");
  await p.locator(".display-frame[data-current=true] button").click();
  await shot("project", 740);
  await p.keyboard.press("Escape");
  console.log(engine, "project zoom");
  await go("awards");
  await p.locator(".fame-item").click();
  await p.waitForSelector(".award-spin img.loaded");
  await p.locator(".award-viewer input").focus();
  await p.keyboard.press("End");
  await p.keyboard.press("PageDown");
  await shot("spin", 380);
  console.log(
    engine,
    "spin",
    await p.locator(".award-viewer output").textContent(),
  );
  await p.locator(".fame-card .close").click();
  await go("journey");
  for (let i = 1; i <= 3; i++) {
    await p.locator(".journey-nav button").nth(i).click();
    await wait(810);
    await p.locator(".journey-action").click();
    await p.waitForSelector(".mini-game[open]");
    await shot("arcade" + i, 480);
    await p
      .locator(".mini-game .zones button")
      .nth(i === 1 ? 0 : 1)
      .click();
    await p.waitForSelector(".callout");
    await shot("impact" + i, i === 1 ? 870 : 380);
    await p.locator(".mini-game .close").click();
  }
  console.log(engine, "games passed");
  await go("contact");
  await shot("contact", 820);
  await wait(2930);
  assert.equal(await p.locator("#contact .exit-walk").count(), 0);
  for (const selector of [".end-person", "#final-title"]) {
    assert.equal(await p.locator(selector).evaluate(el => getComputedStyle(el).opacity), "1");
  }
  await p.locator(".closing-credits a").click();
  await wait(2150);
  await shot("rewound");
  console.log(
    engine,
    "rewound",
    await p.evaluate(() => [
      scrollY,
      document.documentElement.scrollWidth,
      innerWidth,
    ]),
  );
  assert.ok(
    await p.evaluate(
      () => scrollY < 2 && document.documentElement.scrollWidth === innerWidth,
    ),
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await go("journey");
  await p.locator(".journey-nav button").nth(1).click();
  await p.locator(".journey-action").click();
  await p.waitForSelector(".mini-game input");
  await p.locator(".mini-game .close").click();
  assert.deepEqual(errors, []);
  console.log(engine, "passed");
} finally {
  await browser.close();
}
