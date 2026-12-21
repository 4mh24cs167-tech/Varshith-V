import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({viewport:{width:1280,height:720},colorScheme:"dark"});
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", msg => { if(msg.type()==="error") errors.push(msg.text().slice(0,200)) });
  await page.goto("http://127.0.0.1:3001/", {timeout:90000});
  await page.waitForSelector(".settled");
  const shot = async name => page.screenshot({path:"proofs/theme-"+name+".jpg",quality:92});
  const mode = () => page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme);
  assert.equal(await mode(), "light");
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.getByRole("button",{name:"Switch to dark mode"}).click();
  await page.goto("http://127.0.0.1:3001/vovalyx");
  assert.equal(await mode(),"dark");
  await page.goto("http://127.0.0.1:3001/");
  await page.waitForSelector(".settled");
  assert.equal(await mode(), "dark");
  await shot("dark");
  await page.getByRole("button",{name:"Switch to light mode"}).click();
  assert.equal(await mode(), "light");
  await page.reload();
  await page.waitForSelector(".settled");
  assert.equal(await mode(),"light");
  await page.evaluate(()=>document.fonts.ready);
  await shot("light");
  await page.locator('nav button').click();
  await shot("menu");
  await page.keyboard.press("Escape");
  for (const [width,height] of [[1280,720],[768,1024],[440,800],[390,844],[320,568]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForTimeout(200);
    const fits = await page.evaluate(()=>{
      const [a,b,c]=[".brand","nav",".socials"].map(s=>document.querySelector(s).getBoundingClientRect()).sort((x,y)=>x.left-y.left);
      return a.right<=b.left && b.right<=c.left && c.right<=innerWidth;
    });
    assert.ok(fits,"Header overlap at "+width);
    await shot("light-"+width);
    await page.locator(".menu-toggle").click();
    await page.locator('nav a[href="#stack"]').click();
    await page.waitForTimeout(340);
    await shot("stack-"+width);
    assert.equal(await page.locator(".point").count(),12);
  }
  await page.getByRole("button",{name:"Switch to dark mode"}).click();
  assert.equal(await mode(), "dark");
  assert.deepEqual(errors, []);
  console.log("Theme, navigation, responsive header and persistence checks passed");
} finally {
  await browser.close();
}
