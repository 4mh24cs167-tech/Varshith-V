// Coordinates come from the filled paths of the official wordmark. Use
// deterministic sampling so a reverse scroll retraces the same particles.
function logoPoints(image) {
  const mask = document.createElement("canvas");
  mask.width = 840;
  mask.height = 80;
  const ctx = mask.getContext("2d");
  ctx.drawImage(image, 0, 0, mask.width, mask.height);
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  let seed = 617;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const points = [];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 150 || random() > 0.095) continue;
    const x = ((i / 4) % 840) / 840;
    const y = Math.floor(i / 4 / 840) / 80;
    points.push({
      x,
      y,
      a: random(),
      b: random() - 0.5,
      drift: random() - 0.5,
    });
  }
  return points;
}

function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

export function drawStudio(reel) {
  const canvas = reel.querySelector(".wave");
  const copy = reel.querySelector(".company-copy");
  const context = canvas.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const supported = CSS.supports("animation-timeline: view()");
  const image = reel.querySelector("h2 img");
  let width,
    height,
    start,
    distance,
    frame,
    last,
    points = [],
    enabled;

  function render() {
    frame = 0;
    if (!enabled || !width || !height) return;
    const p = Math.min(1, Math.max(0, (scrollY - start) / distance));
    if (last === p) return;
    last = p;
    copy.inert = p < 0.69;
    if (p === 0) {
      context.clearRect(0, 0, width, height);
      return;
    }
    const ctx = context;
    const light = document.documentElement.dataset.theme === "light";
    const form = smooth((p - 0.19) / 0.2);
    const settle = smooth((p - 0.4) / 0.33);
    const center = height * (0.49 + settle * 0.29);
    const size = Math.min(width * 0.77, height * 1.44);
    ctx.clearRect(0, 0, width, height);

    // A projected wire surface continues beneath the portrait after the
    // wordmark has formed. It only redraws when the scroll position changes.
    const phase = p * 7;
    const rows = width < 700 ? 26 : 44;
    const amp = Math.min(height * 0.16, width * 0.19);
    for (let row = 0; row < rows; row++) {
      const depth = row / rows;
      ctx.beginPath();
      for (let col = 0; col <= 152; col++) {
        const x = col / 152;
        const ridge =
          Math.sin(9 * x + phase + depth * 2) * 0.55 +
          Math.sin(16 * x - phase + depth) * 0.34 +
          Math.cos(27 * x + phase) * 0.12;
        const y =
          center +
          height * (depth ** 1.8 - 0.2) * 0.26 +
          amp * ridge * (1 - depth * 0.72) +
          Math.sin(x * 12 - depth * 4 + phase) * amp * 0.23;
        ctx.lineTo(x * width, y);
      }
      ctx.globalAlpha =
        (0.12 + 0.44 * (1 - depth)) * (1 - 0.52 * form + 0.14 * settle);
      ctx.lineWidth = row % 9 === 0 ? 1.45 : 0.65;
      ctx.strokeStyle = light
        ? "#c32235"
        : row % 9 === 0
          ? "#ff7962"
          : "#ff2936";
      ctx.stroke();
    }
    if (p < 0.49 && points.length) {
      const fade = 1 - smooth((p - 0.395) / 0.07);
      ctx.globalAlpha = fade;
      const code = [
        "const",
        "</>",
        "=>",
        "{ }",
        "async",
        "()",
        "git",
        "++",
        "&&",
        "[ ]",
        "fn",
        "0x",
      ];
      ctx.font = (width < 700 ? 11 : 14) + "px monospace";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      for (let i = 0; i < points.length; i++) {
        const dot = points[i];
        const f = smooth((p - 0.145 - 0.067 * dot.a - 0.035 * dot.x) / 0.17);
        const spread = Math.sin(f * Math.PI);
        const x =
          width * (0.5 + (dot.x - 0.5) * 1.24 * (1 - f)) +
          size * (dot.x - 0.5) * f +
          dot.drift * width * 0.35 * spread;
        const y =
          center +
          (dot.y - 0.5) * size * 0.095 * f +
          (1 - f) * amp * Math.sin(dot.x * 10 + phase) +
          dot.b * (height * 0.91 * spread + (1 - f) * amp);
        const r = (1.05 + dot.a * 1.9) * Math.min(1.4, 0.8 + width / 2400);
        ctx.fillStyle =
          i % 4
            ? light
              ? "#bc1029"
              : "#ff4936"
            : light
              ? "#423539"
              : "#fff3db";
        if (f < 0.94 && i % (width < 700 ? 22 : 12) === 0) {
          ctx.globalAlpha = fade * Math.min(1, (1 - f) * 4);
          ctx.shadowColor = light ? "#c4331f" : "#ff4529";
          ctx.shadowBlur = 5;
          ctx.fillText(code[(i / (width < 700 ? 22 : 12)) % code.length], x, y);
          ctx.shadowBlur = 0;
          ctx.globalAlpha = fade;
        } else ctx.fillRect(x, y, r, r);
      }
    }
    ctx.globalAlpha = 1;
  }
  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(render);
  }
  function measure() {
    enabled = motion.matches && supported;
    if (!enabled) {
      copy.inert = false;
      return;
    }
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(1.4, 1550 / width, devicePixelRatio);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    start = reel.offsetTop;
    distance = Math.max(1, reel.offsetHeight - innerHeight);
    reel.toggleAttribute(
      "data-compact",
      document.getElementById("about").offsetHeight > height + 2,
    );
    last = null;
    schedule();
  }
  function prepare() {
    if (image.naturalWidth) points = logoPoints(image);
    last = null;
    schedule();
  }
  if (image.complete) prepare();
  else image.addEventListener("load", prepare);
  const sizing = new ResizeObserver(measure);
  sizing.observe(reel);
  sizing.observe(document.getElementById("about"));
  const theme = new MutationObserver(() => {
    last = null;
    schedule();
  });
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  motion.addEventListener("change", measure);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", schedule, { passive: true });
  measure();
  return () => {
    cancelAnimationFrame(frame);
    image.removeEventListener("load", prepare);
    sizing.disconnect();
    theme.disconnect();
    motion.removeEventListener("change", measure);
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", schedule);
  };
}
