const frac = (v) => v - Math.floor(v);
const seed = (i) => frac(Math.sin(i * 17.425 + 3.52) * 4323.38);
const sat = (v) => Math.min(1, Math.max(0, v));
// The lighting follows the exhibition, mixing gently between neighbouring rooms.
const lamps = [
  0xff4930, 0xeebb44, 0x5695f2, 0xff8844, 0x6586ff, 0x35bfdf, 0x4ad89d,
  0xa179ff, 0x1cd9bc, 0x558aff, 0x8864e6, 0xff9140,
];
function lighting(p) {
  const a = lamps[Math.floor(p)],
    b = lamps[Math.ceil(p)];
  const f = sat((frac(p) - 0.18) / 0.64);
  return (
    "#" +
    [16, 8, 0]
      .map((shift) =>
        Math.round(((a >> shift) & 255) * (1 - f) + ((b >> shift) & 255) * f)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
const motes = Array.from({ length: 150 }, (_, i) => [
  seed(i) * 2 - 1,
  seed(i + 200) * 2 - 1,
  seed(i + 401),
]);

// Project the moving floor, the ribs of the vault and their reflections
// from a single vanishing point. Depth wraps behind the camera, out of view.
export function drawHall(ctx, w, h, p, day, portrait, enter) {
  const t = p * 1.65 + enter - 0.99;
  const centre = w * (portrait ? 0.809 : 0.5);
  const horizon = h * (portrait ? 0.618 : 0.495);
  const width = portrait ? w * 1.48 : w;
  const gold = day ? "#b03018" : "#ffab76";
  const tone = lighting(p);
  const red = day ? "#b52133" : tone;
  const steel = day ? "#beb5b0" : "#2e2228";
  const shadow = day ? "#807578" : "#080609";
  const hot = day ? "#fffaff" : "#ffdfcc";
  const haze = day ? "#fff8ee" : tone;
  function gradient(y1, y2, stops) {
    const g = ctx.createLinearGradient(0, y1, 0, y2);
    stops.forEach(([at, c]) => g.addColorStop(at, c));
    return g;
  }
  function line(x1, y1, x2, y2, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  function pool(x, y, rx, ry, c, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, c + "00");
    ctx.globalAlpha *= a;
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = gradient(
    0,
    horizon,
    day
      ? [
          [0, "#bbb5b2"],
          [0.4, "#eee6dc"],
          [1, "#fff9ef"],
        ]
      : [
          [0, "#0b090d"],
          [0.35, "#1e161b"],
          [0.8, "#29232a"],
          [1, "#3c2b31"],
        ],
  );
  ctx.fillRect(0, 0, w, h);
  const floor = gradient(
    horizon,
    h,
    day
      ? [
          [0, "#d9cbc0"],
          [0.12, "#fcf4eb"],
          [1, "#bcb2aa"],
        ]
      : [
          [0, "#140c0b"],
          [0.16, "#302429"],
          [0.45, "#170e10"],
          [1, "#0b090c"],
        ],
  );
  ctx.fillStyle = floor;
  ctx.fillRect(0, horizon, w, h - horizon);
  ctx.save();
  ctx.translate(centre, horizon);
  const base = h * 0.31;
  const half = width * 0.34;
  // Recessed ceiling strips and polished stone joints.
  for (const side of [-1, 1]) {
    for (const k of [0.18, 0.2, 0.46, 0.56, 0.92, 1, 1.37, 1.85]) {
      ctx.globalAlpha = k === 0.2 ? 0.66 : 0.4;
      line(
        0,
        0,
        side * half * k * 2,
        -base * 2,
        k === 0.2 ? hot : shadow,
        k === 0.2 ? 3 : 1.3,
      );
    }
    for (let i = 1; i <= 9; i++) {
      ctx.globalAlpha = 0.64;
      line(0, 0, side * half * i * 0.32, base * 2, shadow, 1.6);
      ctx.globalAlpha = 0.25;
      line(0, 0, side * half * i * 0.32 + 1, base * 2, hot, 0.65);
    }
  }
  // Architectural bays. More distant ones are smaller, closer together
  // and lose contrast in the haze. A new bay locks into place in sections.
  for (let i = 9; i >= -1; i--) {
    const z = 0.31 + (i + frac(t)) * 0.49;
    if (z < 0.25) continue;
    const s = 1 / z;
    const a = sat((s - 0.14) * 2.4);
    const x = s * half;
    const y = s * base;
    const rise = sat((s - 0.15) * 2.6);
    ctx.globalAlpha = a * 0.8;
    line(-x, y, x, y, shadow, 1.6 * s);
    line(-x, y + 1.2 * s, x, y + 1.2 * s, hot, 0.48 * s);
    if (y > horizon * 1.39) continue;
    ctx.globalAlpha = a;
    const lintel = -y * (0.64 + rise * 0.36);
    line(-x * 0.72, lintel, x * 0.72, lintel, shadow, Math.max(1, 15 * s));
    line(-x * 0.72, lintel - 3 * s, x * 0.72, lintel - 3 * s, steel, 7 * s);
    line(-x * 0.65, lintel + 5 * s, x * 0.65, lintel + 5 * s, hot, 1.4 * s);
    line(-x * 0.15, lintel + 6 * s, x * 0.15, lintel + 6 * s, hot, 4 * s);
    for (const side of [-1, 1]) {
      const edge = x * side,
        cap = edge * 0.71,
        shoulder = lintel * 0.59;
      ctx.beginPath();
      ctx.moveTo(edge, y);
      ctx.lineTo(edge, shoulder);
      ctx.lineTo(cap, lintel);
      ctx.strokeStyle = shadow;
      ctx.lineWidth = 18 * s;
      ctx.stroke();
      ctx.strokeStyle = steel;
      ctx.lineWidth = 10 * s;
      ctx.stroke();
      ctx.strokeStyle = day ? "#f5e9dc" : "#694342";
      ctx.lineWidth = 1.3 * s;
      ctx.stroke();
      const inner = edge - side * 8 * s;
      line(inner, y, inner, shoulder, red, 2 * s);
      line(inner, shoulder, cap, lintel + 5 * s, gold, 1.1 * s);
      ctx.globalAlpha = 0.45 * a;
      line(inner, y, inner, y * 1.94, red, 4 * s);
      ctx.globalAlpha = a;
      line(
        edge * 0.43,
        lintel + 8 * s,
        edge * 0.28,
        lintel + 8 * s,
        hot,
        2.2 * s,
      );
      pool(
        edge * 0.36,
        lintel + 10 * s,
        Math.max(2, 66 * s),
        Math.max(2, 23 * s),
        hot,
        0.28,
      );
      pool(inner, y, Math.max(2, 38 * s), Math.max(2, 100 * s), red, 0.27);
      const lamp = gradient(lintel, y * 0.65, [
        [0, hot + "36"],
        [1, hot + "00"],
      ]);
      ctx.fillStyle = lamp;
      ctx.beginPath();
      ctx.moveTo(edge * 0.34, lintel);
      ctx.lineTo(edge * 0.37, lintel);
      ctx.lineTo(edge * 0.84, y * 0.65);
      ctx.lineTo(edge * 0.25, y * 0.65);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  pool(0, 0, width * 0.28, h * 0.47, haze, 0.85);
  pool(0, -h * 0.05, width * 0.16, h * 0.35, hot, 0.76);
  pool(0, base * 0.7, width * 0.12, h * 0.34, haze, 0.6);
  pool(0, base * 0.93, width * 0.23, h * 0.06, tone, day ? 0.2 : 0.42);
  // Paired inset runners and their reflected highlights.
  for (const side of [-1, 1]) {
    const end = side * width * 0.32;
    for (const [weight, opacity] of [
      [18, 0.08],
      [8, 0.2],
      [3, 0.94],
      [1, 0.94],
    ]) {
      ctx.globalAlpha = opacity;
      line(0, 0, end, 2 * base, weight === 1 ? hot : red, weight);
    }
  }
  // Miniature architectural elements reassemble from the floor by each exhibit.
  const next = Math.round(p);
  const assemble = 1 - Math.sin(Math.abs(p - next) * Math.PI) ** 4;
  for (let j = 0; j < 76; j++) {
    const side = j % 2 ? 1 : -1;
    const x = side * width * (0.117 + seed(j) * 0.29);
    const y = h * (0.148 + seed(j + 43) * 0.093);
    const ww = width * (0.004 + seed(j + 6) * 0.013);
    const u = Math.abs(x) / width;
    const skyline = seed(103 * next + j);
    // Data columns, terraces and paired city blocks rise out of the walkway.
    const profile =
      next === 3
        ? 2.7 * u
        : next === 6
          ? 0.55 + 0.4 * Math.sin(u * 31)
          : next === 7
            ? Math.abs(Math.sin(u * 39 + p)) * skyline
            : skyline;
    const height =
      h * (0.016 + profile * 0.121) * sat(assemble * 1.7 - seed(j + 2) * 0.7);
    if (height < 1) continue;
    ctx.globalAlpha = day ? 0.14 : 0.44;
    ctx.fillStyle = shadow;
    ctx.fillRect(x, y - height, ww, height);
    const depth = ww * 0.42;
    ctx.fillStyle = tone;
    ctx.globalAlpha = day ? 0.11 : 0.25;
    ctx.beginPath();
    ctx.moveTo(x, y - height);
    ctx.lineTo(x + depth, y - height - depth * 0.55);
    ctx.lineTo(x + ww + depth, y - height - depth * 0.55);
    ctx.lineTo(x + ww, y - height);
    ctx.fill();
    ctx.globalAlpha = day ? 0.2 : 0.45;
    line(
      x + ww,
      y - height,
      x + ww + depth,
      y - height - depth * 0.55,
      tone,
      0.8,
    );
    line(
      x + ww + depth,
      y - height - depth * 0.55,
      x + ww + depth,
      y - depth * 0.55,
      tone,
      0.65,
    );
    line(x, y - height, x + ww, y - height, gold, 1);
    line(x, y - height, x, y, red, 0.9);
    ctx.globalAlpha = 0.13;
    line(x, y, x, y + height * 0.75, red, 2);
  }
  for (const [ax, ay, depth] of motes) {
    const z = frac(depth + t * 0.22);
    const d = 0.35 + z * z * 1.65;
    const x = width * ax * 0.38 * d,
      y = h * ay * 0.4 * d;
    ctx.globalAlpha = Math.sin(z * Math.PI) * 0.75;
    ctx.fillStyle = depth > 0.6 ? red : gold;
    ctx.fillRect(x, y, d * 1.45, d * 1.45);
  }
  ctx.restore();
}
