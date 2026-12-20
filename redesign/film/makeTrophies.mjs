// Render small turntables once, keeping WebGL and Three out of the page bundle.
import { chromium } from "playwright";
import sharp from "sharp";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const build = dirname(fileURLToPath(import.meta.resolve("three")));
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("console", (m) => console.log(m.text().slice(0, 400)));
  await page.route("http://studio.local/**", (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    return name.endsWith(".js")
      ? route.fulfill({
          path: join(build, name),
          contentType: "text/javascript",
        })
      : route.fulfill({ contentType: "text/html", body: "<html></html>" });
  });
  await page.goto("http://studio.local/");
  await page.evaluate(async () => {
    const T = await import("/three.module.js");
    const renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(640, 640);
    const camera = new T.PerspectiveCamera(20, 1, 1, 30);
    camera.position.set(0, 1.47, 10.9);
    camera.lookAt(0, 0, 0);
    const scene = new T.Scene();
    const metal = (color) =>
      new T.ShaderMaterial({
        uniforms: { tint: { value: new T.Vector3(...color) } },
        side: T.DoubleSide,
        vertexShader: `varying vec3 n,eye;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);eye=p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
        fragmentShader: `varying vec3 n,eye; uniform vec3 tint;
 float softbox(float a,float b,float k,float x){ return smoothstep(a-k,a+k,x)*(1.-smoothstep(b-k,b+k,x)); }
 void main(){
 vec3 N=normalize(n),I=normalize(eye),R=reflect(I,N);
 float x=atan(R.x,R.z),y=R.y;
 float rim=pow(1.-abs(dot(N,I)),3.);
 float L=.15+.29*(1.+y)+.16*cos(x*5.+y);
 L+=softbox(-1.6,-.72,.085,x)*1.7+softbox(.88,1.22,.04,x)*1.55+softbox(1.45,1.52,.04,x);
 L+=softbox(2.3,2.75,.08,abs(x))*2.4+softbox(-.38,-.28,.024,x)*.7;
 L*=.2+.8*smoothstep(-.13,.17,y)+.45*softbox(-.81,-.39,.15,y);
 L+=.22*softbox(-.25,-.23,.012,y)+1.55*smoothstep(.81,.99,y);
 L+=1.5*softbox(.55,.61,.035,y)*softbox(-1.85,.24,.18,x);
 vec3 rgb=tint*L+max(L-1.56,0.)*.48*tint.r+rim*vec3(.85,.59,.26);
 gl_FragColor=vec4(rgb,1.);
 }`,
      });
    const gold = metal([1, 0.71, 0.31]),
      black = metal([0.105, 0.088, 0.085]),
      bronze = metal([0.56, 0.27, 0.09]),
      silver = metal([0.84, 0.87, 0.89]);
    function model(i) {
      const g = new T.Group();
      function add(geo, mat, x = 0, y = 0, z = 0) {
        const obj = new T.Mesh(geo, mat);
        obj.position.set(x, y, z);
        g.add(obj);
        return obj;
      }
      function lathe(pts, m = gold) {
        add(
          new T.LatheGeometry(
            pts.map(([x, y]) => new T.Vector2(x, y)),
            128,
          ),
          m,
        );
      }
      function ring(r, w, y, m = gold) {
        add(new T.TorusGeometry(r, w, 12, 96), m, 0, y).rotation.x =
          Math.PI / 2;
      }
      function ball(x, y, z, r, m = gold) {
        return add(new T.SphereGeometry(r, 20, 12), m, x, y, z);
      }
      function wire(path, r, m = gold) {
        add(
          new T.TubeGeometry(
            new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v))),
            56,
            r,
            12,
          ),
          m,
        );
      }
      function emblem(y, z, r, m) {
        const pts = Array.from({ length: 10 }, (_, j) => {
          const a = (j * Math.PI) / 5,
            d = j % 2 ? r * 0.46 : r;
          return new T.Vector2(Math.sin(a) * d, Math.cos(a) * d);
        });
        add(
          new T.ExtrudeGeometry(new T.Shape(pts), {
            depth: 0.042,
            bevelSegments: 4,
            bevelThickness: 0.026,
            bevelSize: 0.022,
          }),
          m,
          0,
          y,
          z,
        );
      }
      if (i < 3) {
        lathe(
          [
            [0, -1.71],
            [0.79, -1.71],
            [0.82, -1.66],
            [0.82, -1.58],
            [0.73, -1.51],
            [0.7, -1.25],
            [0.65, -1.2],
            [0, -1.2],
          ],
          black,
        );
        ring(0.805, 0.024, -1.6);
        ring(0.71, 0.02, -1.28);
        lathe([
          [0.66, -1.21],
          [0.65, -1.14],
          [0.55, -1.1],
          [0.49, -1.02],
          [0.32, -0.96],
          [0.17, -0.76],
          [0.12, -0.51],
          [0.23, -0.38],
          [0.27, -0.32],
          [0.18, -0.24],
        ]);
        ring(0.51, 0.032, -1.05);
        ring(0.23, 0.047, -0.53);
        ring(0.24, 0.03, -0.42);
        for (let k = -1; k <= 1; k++)
          (emblem(-1.43, 0.726, k === 0 ? 0.073 : 0.044, gold),
            (g.children.at(-1).position.x = k * 0.24));
        const profiles = [
          [
            [0.2, -0.27],
            [0.52, -0.16],
            [0.78, 0.08],
            [0.92, 0.41],
            [0.96, 0.85],
            [1, 1.34],
            [1.06, 1.48],
          ],
          [
            [0.2, -0.27],
            [0.36, -0.16],
            [0.58, 0.08],
            [0.71, 0.41],
            [0.8, 0.85],
            [0.93, 1.34],
            [1.03, 1.51],
          ],
          [
            [0.2, -0.27],
            [0.38, -0.15],
            [0.72, 0.08],
            [0.98, 0.41],
            [1.06, 0.85],
            [0.96, 1.34],
            [1.05, 1.47],
          ],
        ];
        const curve = new T.SplineCurve(
          profiles[i].map((v) => new T.Vector2(...v)),
        )
          .getPoints(48)
          .map((p) => p.toArray());
        lathe([
          ...curve,
          ...curve
            .slice()
            .reverse()
            .map(([r, y]) => [r - 0.05, y]),
        ]);
        const [rim, top] = curve.at(-1);
        ring(rim, 0.05, top);
        ring(curve.at(-3)[0], 0.023, curve.at(-3)[1]);
        for (let j = 0; j < 44; j++) {
          const a = (j * Math.PI) / 22;
          wire(
            curve
              .slice(3, 20)
              .map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r]),
            0.022,
          );
        }
        for (const s of [-1, 1]) {
          const path = [
            [
              [0.84, 1.16],
              [1.25, 1.32],
              [1.58, 1.35],
              [1.55, 0.96],
              [1.34, 0.55],
              [0.88, 0.23],
            ],
            [
              [0.86, 1.24],
              [1.38, 1.6],
              [1.44, 1.34],
              [1.21, 0.49],
              [0.6, 0.17],
            ],
            [
              [1, 1.14],
              [1.39, 1.23],
              [1.58, 1.08],
              [1.59, 0.74],
              [1.37, 0.43],
              [0.76, 0.12],
            ],
          ][i];
          wire(
            path.map(([x, y]) => [s * x, y, 0]),
            0.069,
          );
          wire(
            path.slice(1).map(([x, y]) => [s * (x - 0.095), y - 0.105, 0]),
            0.025,
          );
        }
        const z = [0.96, 0.815, 1.07][i];
        add(
          new T.CylinderGeometry(0.335, 0.33, 0.075, 72),
          bronze,
          0,
          0.855,
          z,
        ).rotation.x = Math.PI / 2;
        add(
          new T.TorusGeometry(0.335, 0.026, 12, 72),
          gold,
          0,
          0.855,
          z + 0.04,
        );
        emblem(0.855, z + 0.052, 0.217, gold);
      } else {
        const m = i === 3 ? gold : silver;
        const r = 1.32;
        add(new T.CylinderGeometry(r, r, 0.2, 128), m).rotation.x = Math.PI / 2;
        add(new T.CylinderGeometry(1.11, 1.11, 0.215, 128), black).rotation.x =
          Math.PI / 2;
        for (const x of [1.31, 1.09, 0.95])
          add(new T.TorusGeometry(x, 0.032, 12, 96), m, 0, 0, 0.113);
        for (let j = 0; j < 96; j++) {
          const a = (j * Math.PI) / 48;
          ball(1.204 * Math.sin(a), 1.204 * Math.cos(a), 0.1, 0.029, m);
        }
        for (let j = 0; j < 14; j++) {
          const a = j * 0.142;
          for (const s of [-1, 1]) {
            const leaf = ball(
              s * 0.8 * Math.sin(a),
              -0.8 * Math.cos(a),
              0.12,
              0.095,
              m,
            );
            leaf.scale.set(0.47, 1.14, 0.43);
            leaf.rotation.z = s * (a - 0.88);
          }
        }
        emblem(0.07, 0.125, 0.59, m);
        g.rotation.x = 0.13;
      }
      return g;
    }
    window.render = (i, j, spin) => {
      if (j === 0) {
        scene.clear();
        scene.add(model(i));
      }
      scene.children[0].rotation.y = spin
        ? (j * Math.PI) / 32
        : Math.pow(j / 24, 1.55) * 1.46;
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL().split(",")[1];
    };
  });
  for (const spin of [true, false]) {
    if (!spin && process.argv.includes("--spin-only")) continue;
    const side = spin ? 8 : 5;
    for (let i = 0; i < 5; i++) {
      const frames = [],
        size = spin ? 280 : 360;
      for (let j = 0; j < side * side; j++) {
        const image = Buffer.from(
          await page.evaluate(
            ([i, j, spin]) => window.render(i, j, spin),
            [i, j, spin],
          ),
          "base64",
        );
        if (!j && !spin)
          await sharp(image)
            .webp({ quality: 94 })
            .toFile("public/fame/award-" + i + ".webp");
        frames.push({
          input: await sharp(image).resize(size).png().toBuffer(),
          left: (j % side) * size,
          top: Math.floor(j / side) * size,
        });
      }
      const sheet = sharp({
        create: {
          width: size * side,
          height: size * side,
          channels: 4,
          background: "#00000000",
        },
      }).composite(frames);
      const result = await sheet
        .webp({ quality: spin ? 80 : 88 })
        .toFile(
          (spin ? "public/fame/spin-" : "public/fame/turn-") + i + ".webp",
        );
      console.log(i, result.size);
    }
  }
} finally {
  await browser.close();
}
