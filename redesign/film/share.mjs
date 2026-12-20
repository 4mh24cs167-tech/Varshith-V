// Render an original share layout using the same local type and portrait as the site.
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const encode = async (path) =>
    (await readFile("public/" + path)).toString("base64");
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(`<style>
 @font-face{font-family:Barlow;src:url(data:font/woff2;base64,${await encode("fonts/barlow-condensed-latin-700-normal.woff2")})}
 body{background:radial-gradient(ellipse at 80% 45%,#731719,#19080e 48%,#0c090d 73%);font:28px Barlow;color:#fff5ea;margin:0;text-transform:uppercase;overflow:hidden}
 main{padding:58px 64px;border-top:5px solid #ff383b}
 header{font-size:23px;letter-spacing:6px;color:#ffbc9b}
 h1{margin:76px 0 17px -7px;font:191px/.9 Barlow;letter-spacing:-8px;color:#ff3637}
 p{font:51px Barlow;letter-spacing:1px;margin:0}
 footer{position:absolute;bottom:52px;letter-spacing:4px;font-size:21px}
 img{position:absolute;right:-38px;top:17px;width:544px;filter:drop-shadow(-3px 0 2px #ee3b31)}
 </style><main><header>Portfolio &nbsp; / &nbsp; Mysuru, India</header><h1>Varshith V</h1><p>Full-stack developer</p><footer>Co-founder &amp; CTO &nbsp; · &nbsp; Vovalyx</footer></main><img src="data:image/webp;base64,${await encode("pockets.webp")}">`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.images[0].decode();
  });
  await page.screenshot({ path: "public/share.jpg", quality: 93 });
} finally {
  await browser.close();
}
