export function projectEffects(pen) {
  const { cos, sin, PI, pow } = Math;
  const sat = (x) => Math.max(0, Math.min(1, x)),
    lerp = (a, b, p) => a + (b - a) * p;
  function smooth(a, b, t) {
    const p = sat((t - a) / (b - a));
    return p * p * (3 - 2 * p);
  }
  const out = (a, b, t) => 1 - pow(1 - sat((t - a) / (b - a)), 3);
  let seed = 451;
  const random = () => (seed = (16807 * seed) % 2147483647) / 2147483647;
  const points = Array.from({ length: 800 }, () => [
    random(),
    random(),
    random(),
    random(),
  ]);
  const formats = ["PDF", "MP4", "JPG", "ZIP", "PNG", "MP3", "DOCX", "WEBP"];
  function path(coords, c, width = 0) {
    pen.beginPath();
    coords.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
    pen.strokeStyle = pen.fillStyle = c;
    if (width) {
      pen.lineWidth = width;
      pen.stroke();
    } else {
      pen.closePath();
      pen.fill();
    }
  }
  function glow(x, y, w, h, col, a = 1) {
    pen.save();
    pen.translate(x, y);
    pen.scale(w, h);
    let g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, col);
    g.addColorStop(1, col + "00");
    pen.globalAlpha *= a;
    pen.fillStyle = g;
    pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  }
  function border(x, y, w, h, stroke, color) {
    pen.strokeStyle = color;
    pen.lineWidth = stroke;
    pen.strokeRect(x, y, w, h);
  }
  function text(
    v,
    x,
    y,
    size,
    color,
    spacing = 0,
    align = "left",
    weight = 600,
  ) {
    pen.save();
    pen.fillStyle = color;
    pen.font = weight + " " + size + "px Arial";
    pen.textAlign = align;
    pen.letterSpacing = spacing + "px";
    pen.fillText(v, x, y);
    pen.restore();
  }
  // Each leaf is a bent sheet rotating about all three axes in camera space.
  function leaf(x, y, z, w, angle, yaw, pitch, curl, shade, opacity) {
    if (z < 0.35) return;
    const ca = cos(angle),
      sa = sin(angle),
      cb = cos(yaw),
      sb = sin(yaw),
      cc = cos(pitch),
      sc = sin(pitch);
    function project(u, v) {
      const X = w * u,
        Y = v * w * 1.38,
        Z = w * curl * (v * v - 0.12);
      const b = Y * cc - Z * sc,
        d = Y * sc + Z * cc,
        a = X * cb + d * sb;
      const k = 870 / Math.max(0.25, z + d * cb - X * sb);
      return [800 + (x + a * ca - b * sa) * k, 450 + (y + a * sa + b * ca) * k];
    }
    pen.save();
    pen.globalAlpha *= opacity;
    for (let i = 0; i < 7; i++) {
      const v = i / 7 - 0.5,
        end = (i + 1) / 7 - 0.5;
      const lum = Math.round(
        185 + 39 * cos(pitch + v * curl * 2) + 18 * cos(yaw),
      );
      const surface = [
        project(-0.5, v),
        project(0.5, v),
        project(0.5, end + 0.001),
        project(-0.5, end + 0.001),
      ];
      path(
        surface,
        "rgb(" +
          Math.round(lum * shade) +
          "," +
          Math.round(lum * 0.96) +
          ",255)",
      );
    }
    for (let i = 0; i < 9; i++) {
      const v = i * 0.078 - 0.31;
      path(
        [project(-0.38, v), project(i === 0 ? 0.04 : i === 8 ? 0.17 : 0.37, v)],
        i ? "#203b6c5e" : "#1165e8",
        Math.max(0.5, ((w * 870) / z) * (i ? 0.012 : 0.041)),
      );
    }
    pen.restore();
  }
  function fly(t) {
    const rush = smooth(0.95, 2.65, t),
      travel = 0.28 * t + 7.9 * Math.max(0, t - 1.19) ** 1.45;
    const arrival = smooth(3.27, 4.95, t);
    const roll = 0.21 * sin(t * 1.85) * rush * (1 - arrival);
    pen.save();
    pen.translate(800, 450);
    pen.rotate(roll);
    glow(0, 0, 1300, 760, "#03387e", 0.8);
    glow(0, 0, 515, 410, "#1382ff", 0.84);
    glow(0, 0, 190, 150, "#d8ffff", 0.8);
    for (let i = 32; i >= 0; i--) {
      const z = (i * 2.6 + 84.9 - travel) % 85.8;
      if (z <= 0.1) continue;
      const k = 900 / z,
        w = k * 4.24,
        h = k * 2.5;
      pen.save();
      pen.rotate(sin(z * 0.13 + t) * 0.075);
      pen.globalAlpha = sat(24 / z) * (0.55 + 0.45 * rush);
      const c = i % 4 ? "#257dff" : "#23fff1";
      border(-w, -h, w * 2, h * 2, k * 0.23, "#0b1b36");
      border(-w, -h, w * 2, h * 2, k * 0.074, c + "61");
      border(-w, -h, w * 2, h * 2, k * 0.019, c);
      for (let side of [-1, 1]) {
        path(
          [
            [w * side, -h * 0.64],
            [w * side, -h * 0.02],
          ],
          "#c4fdff",
          k * 0.038,
        );
        path(
          [
            [w * 0.32 * side, h],
            [w * 0.64 * side, h],
          ],
          "#c6edff",
          k * 0.054,
        );
      }
      pen.restore();
    }
    pen.globalCompositeOperation = "lighter";
    for (const [a, b, c, d] of points) {
      const z = 1 + ((b * 70 + 140 - travel) % 70);
      const r = ((2 + c * 5) * 860) / z;
      const angle = a * PI * 2 + 0.2 * sin(t + c * 5);
      const l = 0.1 + (r / z) * rush * (d * 0.93 + 0.1);
      pen.globalAlpha = (0.17 + 0.83 * d) * sat(34 / z);
      path(
        [
          [r * cos(angle), r * sin(angle)],
          [(r + l) * cos(angle), (r + l) * sin(angle)],
        ],
        a < 0.5 ? "#54ccff" : "#478cff",
        Math.min(3, 10 / z + 0.42),
      );
    }
    pen.restore();
    // Audio samples passing on the right side of the camera.
    pen.save();
    pen.globalAlpha = rush * 0.79;
    for (let i = 0; i < 120; i++) {
      const z = 0.9 + ((i * 0.26 + 93.6 - travel) % 31.2);
      const k = 900 / z,
        x = 800 + 4 * k,
        y = 450 + sin(t * 2 + z * 0.19) * k * 0.62;
      const h =
        (0.14 +
          Math.abs(0.5 * sin(i * 61 + t * 4) + 0.3 * cos(i * 81 + t * 7))) *
        k;
      path(
        [
          [x, y - h],
          [x, y + h],
        ],
        "#27f7f7",
        Math.max(1, k * 0.026),
      );
    }
    pen.restore();
    let layers = [];
    for (let i = 0; i < 95; i++) {
      const [a, b, c, d] = points[i];
      const z = 0.25 + ((a * 46 + 92 - travel) % 46);
      const angle = b * 6.283 + z * 0.09 + roll + t * 0.51;
      const x = (2.4 + c * 2.7) * cos(angle),
        y = (1.22 + d * 1.92) * sin(angle);
      layers.push({ x, y, z, angle, b, c, d, i });
    }
    layers.sort((a, b) => b.z - a.z);
    for (const { x, y, z, angle, b, c, d, i } of layers) {
      const k = 870 / z;
      if (t < 0.95) continue;
      if (i % 7 === 2) {
        pen.save();
        pen.translate(800 + x * k, 450 + y * k);
        pen.rotate(0.16 * sin(t * 2 + i));
        pen.scale(k / 160, k / 160);
        pen.globalAlpha = sat(25 / z) * smooth(0.95, 1.85, t);
        pen.fillStyle = "#12315ff0";
        pen.fillRect(-86, -41, 172, 82);
        border(-86, -41, 172, 82, 2, "#6cd6fe");
        text(formats[i % 8], 0, 15, 44, "#e5ffff", 1, "center", 700);
        pen.restore();
      } else
        leaf(
          x,
          y,
          z,
          0.35 + 0.61 * d,
          angle + 0.9 * t,
          sin(i + t * 2.5) * 1.19,
          cos(b * 5 + t * 2) * 0.93,
          cos(i + t * 2) * 0.6,
          0.82,
          sat(20 / z) * smooth(0.95, 1.85, t),
        );
    }
  }
  function destination(t) {
    const T = t - 5.26;
    pen.save();
    pen.globalAlpha = smooth(5.24, 5.7, t);
    pen.globalCompositeOperation = "lighter";
    const light =
      Math.exp(-Math.pow((T - 0.45) / 0.22, 2)) +
      0.24 * Math.exp(-Math.pow((T - 2.76) / 0.33, 2));
    for (let [x, y] of [
      [301, 513],
      [772, 541],
    ]) {
      glow(x, y, 166, 105, "#90c5ff", 0.12 + 0.7 * light);
      glow(x, y, 534, 3.2, "#b9edff", 0.07 + 0.89 * light);
      glow(x, 843, 142, 43, "#709eff", 0.24 * light);
    }
    for (let i = 0; i < 77; i++) {
      const x = 1240 + i * 4.8;
      const y = 264 - (x - 1240) * 0.16;
      const amp =
        3 +
        (x - 1240) *
          0.152 *
          Math.abs(
            0.57 + 0.35 * sin(x * 1.7 + T * 6) + 0.39 * sin(x * 0.133 + T * 8),
          );
      pen.globalAlpha = 0.46 * smooth(5.26, 5.8, t);
      path(
        [
          [x, y - amp],
          [x, y + amp],
        ],
        "#38fff4",
        2.3,
      );
    }
    for (let i = 0; i < 230; i++) {
      const [a, b, c, d] = points[i];
      const k = (a + T * (0.03 + c * 0.05)) % 1;
      const x = 40 + 800 * k,
        y =
          211 +
          169 * (1 - k) +
          (b - 0.5) * (110 + 58 * sin(c * 6 + T * 2)) * (1 - k);
      pen.globalAlpha =
        Math.sin(k * PI) *
        (0.44 + 0.36 * sin(t * 4 + d * 38)) *
        smooth(5.26, 5.6, t);
      pen.fillStyle = d > 0.35 ? "#61caff" : "#b3ecff";
      pen.fillRect(x, y, 1 + 2 * c, 1 + 2 * c);
    }
    pen.restore();
    for (let i = 0; i < 14; i++) {
      const [a, b, c, d] = points[i + 7];
      const f = (a + T * 0.096) % 1;
      const x = -110 + f * 811,
        y = 330 - 114 * f + 60 * sin(7 * f + i) + b * 50;
      const z = 1.2 + f * 2.5;
      leaf(
        ((x - 800) * z) / 870,
        ((y - 450) * z) / 870,
        z,
        0.047 + d * 0.06,
        0.45 * sin(i + T) + 0.41,
        cos(i + T * 2),
        sin(i + T * 2.2),
        0.7,
        0.81,
        smooth(5.22, 5.62, t) * sin(PI * f) * 0.86,
      );
    }
  }
  return { fly, destination };
}
