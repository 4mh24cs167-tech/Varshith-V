import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3001";
  await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForSelector(".settled");
  await p.addScriptTag({
    path:
      process.env.AXE || "../.reference-tools/node_modules/axe-core/axe.min.js",
  });
  const report = {};
  for (const theme of ["dark", "light"]) {
    if (theme === "light") await p.locator(".theme-toggle").click();
    await p.evaluate(() =>
      document.getElementById("stack").scrollIntoView({ behavior: "instant" }),
    );
    await p.waitForTimeout(500);
    const errors = await p.evaluate(async () => {
      const { violations } = await window.axe.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"],
        },
      });
      return violations.map((e) => [
        e.id,
        e.nodes.map((n) => [n.target.join(" "), n.failureSummary]),
      ]);
    });
    report[theme] = errors;
    console.log(
      theme,
      JSON.stringify(
        errors.map(([id, nodes]) => [id, nodes.length, nodes[0]]),
      ).slice(0, 1300),
    );
  }
  await writeFile("proofs/audit-motion.json", JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
