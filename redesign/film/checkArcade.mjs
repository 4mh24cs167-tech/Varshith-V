import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
const mobile = process.argv.includes("mobile"),
  web = process.argv.includes("webkit");
const browser = web
  ? await webkit.launch()
  : await chromium.launch({
      executablePath:
        process.env.CHROME ||
        "C:/Program Files/Google/Chrome/Application/chrome.exe",
    });
try {
  const p = await browser.newPage(
    mobile
      ? { ...devices["iPhone 13"], deviceScaleFactor: 1 }
      : { viewport: { width: 1440, height: 810 } },
  );
  p.setDefaultTimeout(45000);
  const problems = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    problems.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 350));
  });
  await p.goto(
    (process.env.PORTFOLIO_URL || "http://127.0.0.1:3001") + "/#journey",
    { timeout: 90000, waitUntil: "domcontentloaded" },
  );
  await p.waitForSelector("main.settled", { timeout: 60000 });
  await p.evaluate(() =>
    document.getElementById("journey").scrollIntoView({ behavior: "instant" }),
  );
  await p.waitForSelector(".journey-ready", { timeout: 45000 });
  const capture = async (s, wait = 200) => {
    if (web || process.argv.includes("fast")) return;
    await p.waitForTimeout(wait);
    await p.screenshot({
      path: "proofs/play-" + (mobile ? "phone" : "desk") + s + ".jpg",
      quality: 92,
      timeout: 60000,
    });
  };
  const tap = async (l) => (mobile ? l.tap() : l.click());
  const go = async (i) => {
    await tap(p.locator(".journey-nav button").nth(i));
    await p.waitForSelector('.journey-stage[data-page="' + i + '"]');
    await p.waitForTimeout(1350);
  };
  const btn = (i) => p.locator(".mini-game .zones button").nth(i);
  const close = () => tap(p.locator(".mini-game .close"));
  for (const n of [1, 2, 3]) {
    await go(n);
    await capture("teaser" + n);
    await tap(p.locator(".journey-action"));
    await p.waitForSelector(".mini-game[open]");
    await p.waitForTimeout(540);
    await capture(n, 70);
    if (n === 1) {
      await p.waitForSelector(".mini-game .arena[data-locked]");
      if (mobile) await tap(p.locator(".shoot"));
      else await p.keyboard.press("Space");
    } else await tap(btn(n === 3 ? 1 : 0));
    await p.waitForFunction(
      () =>
        !!document.querySelector(".callout") ||
        document.querySelector(".attempts span").innerText.includes("2 OF"),
    );
    console.log(n, await p.locator(".match-score").innerText());
    await capture("outcome" + n, n === 1 ? 930 : n === 2 ? 550 : 290);
    await close();
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.locator(".theme-toggle").click();
  for (const n of [1, 2, 3]) {
    await go(n);
    await tap(p.locator(".journey-action"));
    let round = 0;
    for (const lane of n === 3 ? [1, 0, 2, 0, 1, 2, 1, 0] : [0, 1, 0, 2, 2]) {
      await p.waitForSelector('.mini-game .live[data-fired="false"]');
      if (n === 1) {
        const control = p.getByRole("slider", { name: "Aim" });
        const target = (await control.locator("..").innerText()).match(
          /(\d+)$/,
        )[1];
        await control.fill(target);
        await tap(p.locator(".shoot"));
      } else if (mobile) await tap(btn(lane));
      else await p.keyboard.press(String(lane + 1));
      const outcome = p.locator(".attempts i").nth(round++);
      await p.waitForFunction(
        (i) =>
          ["yes", "no"].includes(
            document.querySelectorAll(".attempts i")[i].dataset.outcome,
          ),
        round - 1,
      );
      assert.equal(
        await outcome.getAttribute("data-outcome"),
        "yes",
        "game " + n + " shot " + round,
      );
    }
    await p.waitForSelector(".results");
    await capture("win" + n);
    assert.match(await p.locator(".results h3").textContent(), /Perfect/);
    await tap(p.locator(".rematch"));
    await p.waitForSelector(".live");
    await close();
    console.log("full game + replay passed", n);
  }
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
