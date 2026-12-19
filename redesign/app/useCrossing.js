"use client";

import { useLayoutEffect } from "react";

// Map the monitor bezel in the square studio photograph to viewport pixels.
// Both layers use the same easing so the live scene follows the screen.
function alignMonitor(stage, studio, width, height) {
  const w = studio.offsetWidth,
    h = studio.offsetHeight;
  if (!w || !h) return;
  const size = Math.max(w, h);
  const left = studio.offsetLeft + (w - size) * (w === width ? 0.5 : 0.74);
  const x = left + size * 0.503;
  const y = (h - size) / 2 + size * 0.524;
  const sx = (size * 0.409) / width;
  const sy = (size * 0.237) / height;
  // Crop to the screen's aspect ratio before pulling back, preserving
  // the aspect ratio of the portrait even on a tall phone.
  const scale = Math.max(sx, sy);
  const cropX = 50 * (1 - sx / scale);
  const cropY = 50 * (1 - sy / scale);
  const main = stage.closest("main");
  main.style.setProperty("--screen-x", x - width / 2 + "px");
  main.style.setProperty("--screen-y", y - height / 2 + "px");
  stage.style.setProperty("--screen-scale", scale);
  main.style.setProperty("--zoom", 1 / scale);
  stage.style.setProperty("--crop-x", cropX + "%");
  stage.style.setProperty("--crop-y", cropY + "%");
  stage.style.setProperty("--bezel-top", cropY + (3 * sy) / scale + "%");
  stage.style.setProperty("--bezel-bottom", cropY + (10 * sy) / scale + "%");
}

// The browser handles the entire hero-to-stack motion. Only discrete
// accessibility, ambient effects and tool group changes need JavaScript.
export function useCrossing(host, count, setActive, onScene) {
  useLayoutEffect(() => {
    const root = host.current;
    const stage = root.querySelector(".space");
    const hero = root.querySelector(".hero");
    const tools = root.querySelector(".tools");
    const studio = root.querySelector(".desk-frame .studio");
    const about = document.getElementById("about");
    const company = document.querySelector(".company-reel");
    const projects = document.getElementById("projects");
    const journey = document.getElementById("journey");
    const contact = document.getElementById("contact");
    const animated = matchMedia("(prefers-reduced-motion: no-preference)");
    const supportsCamera = CSS.supports("animation-timeline: scroll()");
    let height,
      offset,
      companyStart,
      galleryStart,
      awardsStart,
      journeyStart,
      contactStart,
      group = -1,
      scene,
      live,
      away;
    function scroll() {
      const p = (window.scrollY - offset) / height;
      const section =
        window.scrollY >= contactStart
          ? "contact"
          : window.scrollY >= journeyStart
            ? "journey"
            : window.scrollY >= awardsStart
              ? "awards"
              : window.scrollY >= galleryStart
                ? "projects"
                : window.scrollY >= companyStart
                  ? "vovalyx"
                  : p >= count + 0.55
                    ? "about"
                    : p > 0.65
                      ? "stack"
                      : "home";
      if (scene !== section) {
        scene = section;
        onScene(scene);
      }
      const next = Math.min(count - 1, Math.max(0, Math.round(p - 1)));
      if (group !== next) {
        group = next;
        setActive(group);
      }
      if (away !== p > 0.38) {
        away = p > 0.38;
        hero.inert = away;
      }
      const camera = supportsCamera && animated.matches;
      const visible = p > 0.94 && p < count + (camera ? 0.73 : 0.97);
      const hidden =
        camera && (p < count + 0.54 || window.scrollY >= companyStart);
      if (about.inert !== hidden) about.inert = hidden;
      if (live !== visible) {
        live = visible;
        stage.toggleAttribute("data-live", live);
        tools.inert = !live;
      }
    }
    function measure() {
      height = hero.offsetHeight;
      offset = root.offsetTop;
      companyStart =
        company.offsetTop +
        (company.offsetHeight > 2 * height ? 0.25 : -0.4) * height;
      galleryStart = projects.offsetTop - height * 0.42;
      awardsStart = projects.offsetTop + projects.offsetHeight - height * 0.66;
      journeyStart = journey.offsetTop - height * 0.42;
      contactStart = contact.offsetTop - height * 0.42;
      alignMonitor(stage, studio, hero.offsetWidth, height);
      scroll();
    }
    function track(e) {
      if (!live || e.pointerType !== "mouse") return;
      tools.style.setProperty("--mx", e.clientX / window.innerWidth - 0.5);
      tools.style.setProperty("--my", e.clientY / height - 0.5);
    }
    const resize = new ResizeObserver(measure);
    resize.observe(hero);
    resize.observe(studio);
    resize.observe(about);
    resize.observe(company);
    resize.observe(projects);
    resize.observe(journey);
    resize.observe(contact);
    resize.observe(document.querySelector(".fame-reel"));
    animated.addEventListener("change", measure);
    measure();
    window.addEventListener("scroll", scroll, { passive: true });
    stage.addEventListener("pointermove", track);
    return () => {
      resize.disconnect();
      animated.removeEventListener("change", measure);
      window.removeEventListener("scroll", scroll);
      stage.removeEventListener("pointermove", track);
    };
  }, [host, count, setActive, onScene]);
}
