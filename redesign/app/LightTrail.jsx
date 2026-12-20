"use client";

import { useEffect, useRef } from "react";

// The path is sampled in screen pixels once per resize. Equal distances
// between samples keep the leading spark moving smoothly through turns.
function curve(width, height) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const points = [
    [-0.1, 0.82],
    [0.07, 0.58],
    [0.07, 1.03],
    [0.28, 0.72],
    [0.46, 0.44],
    [0.86, 0.09],
    [0.93, 0.31],
    [0.99, 0.55],
    [0.45, 0.78],
    [0.27, 0.56],
    [0.12, 0.37],
    [0.58, 0.23],
    [0.73, 0.51],
    [0.85, 0.74],
    [0.94, 0.91],
    [1.14, 0.66],
  ];
  path.setAttribute(
    "d",
    points
      .map(
        ([x, y], i) =>
          (i === 0 ? "M" : i % 3 === 1 ? "C" : " ") +
          x * width +
          " " +
          y * height,
      )
      .join(" "),
  );
  const length = path.getTotalLength();
  const count = Math.ceil(length / 3);
  const samples = Array.from({ length: count + 1 }, (_, i) =>
    path.getPointAtLength((length * i) / count),
  );
  return { length, samples };
}

export default function LightTrail() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scene = canvas.closest(".space");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let route, width, height, frame, start;
    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(
        width < 640 ? 1.2 : 1.5,
        1500 / width,
        devicePixelRatio,
      );
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      route = curve(width, height);
    }
    let previous = 0;
    function draw(now) {
      if (width < 720 && now - previous < 25) {
        frame = requestAnimationFrame(draw);
        return;
      }
      previous = now;
      if (!route) resize();
      if (!route) return;
      const { samples, length } = route;
      const tail = Math.min(width * 0.84, height * 1.45);
      const distance = (((now - start) % 6800) / 6800) * (length + tail);
      const scale = Math.min(1.45, Math.max(0.7, width / 1300));
      const point = (d) => {
        const index =
          Math.min(1, Math.max(0, d / length)) * (samples.length - 1);
        const i = Math.min(Math.floor(index), samples.length - 2);
        const a = samples[i],
          b = samples[i + 1];
        return [
          a.x + (b.x - a.x) * (index - i),
          a.y + (b.y - a.y) * (index - i),
        ];
      };
      ctx.clearRect(0, 0, width, height);
      // Fill one continuous tapered strip for each glow layer. This avoids
      // hundreds of overlapping strokes and bright seams along the curve.
      const first = Math.max(0, distance - tail);
      const end = Math.min(length, distance);
      const steps = Math.max(
        1,
        Math.ceil((end - first) / (width < 640 ? 8 : 5)),
      );
      const strip = [];
      for (let i = 0; i <= steps; i++) {
        const d = first + ((end - first) * i) / steps;
        const [x, y] = point(d);
        const [ax, ay] = point(d - 4);
        const [bx, by] = point(d + 4);
        const taper = Math.max(0, 1 - (distance - d) / tail) ** 1.45;
        const radius =
          (0.5 * scale * taper) / Math.max(1, Math.hypot(bx - ax, by - ay));
        strip.push([x, y, (ay - by) * radius, (bx - ax) * radius]);
      }
      ctx.globalAlpha = 1;
      for (const [size, color] of glow) {
        ctx.beginPath();
        for (const [x, y, nx, ny] of strip) {
          ctx.lineTo(x + nx * size, y + ny * size);
        }
        for (let i = steps; i >= 0; i--) {
          const [x, y, nx, ny] = strip[i];
          ctx.lineTo(x - nx * size, y - ny * size);
        }
        ctx.fillStyle = color;
        ctx.fill();
      }
      const [x, y] = point(distance);
      const radius = 28 * scale;
      const flare = ctx.createRadialGradient(x, y, 0, x, y, radius);
      flare.addColorStop(0, "#ffeed0");
      flare.addColorStop(0.13, "#ff6524bf");
      flare.addColorStop(0.4, "#ff32104a");
      flare.addColorStop(1, "#ff300000");
      ctx.globalAlpha = 1;
      ctx.fillStyle = flare;
      ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
      ctx.fillStyle = "#ffc791";
      for (let i = 0; i < 22; i++) {
        const age = ((now - start) / 760 + i * 0.618) % 1;
        const [px, py] = point(distance - age * 0.12 * length);
        ctx.globalAlpha = (1 - age) ** 2;
        ctx.fillRect(
          px + Math.cos(i * 23) * age * 55,
          py - age * (15 + i * 2),
          1.7,
          1.7,
        );
      }
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (
        scene.hasAttribute("data-live") &&
        !reduce.matches &&
        !document.hidden
      ) {
        start = performance.now();
        frame = requestAnimationFrame(draw);
      } else ctx.clearRect(0, 0, width, height);
    }
    const visibility = new MutationObserver(sync);
    visibility.observe(scene, {
      attributes: true,
      attributeFilter: ["data-live"],
    });
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <canvas ref={ref} className="trail" aria-hidden="true" />;
}

const glow = [
  [30, "#ff22060e"],
  [16, "#ff300c23"],
  [8, "#ff381642"],
  [4, "#ff562fa0"],
  [2.2, "#ffe4b8"],
];
