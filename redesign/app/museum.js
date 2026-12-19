import { drawHall } from "./hall";

const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const smooth = (v) => {
  const x = clamp(v, 0, 1);
  return x * x * (3 - 2 * x);
};

export function mountMuseum(root, count, select) {
  const stage = root.querySelector(".museum");
  const room = stage.querySelector(".hall");
  const guide = stage.querySelector(".guide canvas");
  const screen = room.getContext("2d", { alpha: false });
  const actor = guide.getContext("2d");
  const frames = [...stage.querySelectorAll(".display-frame")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const strip = new Image();
  let width,
    height,
    offset,
    step,
    light,
    visible = false,
    loaded = false,
    stopped = false;
  let target = 0,
    position = 0,
    display = 0,
    current = 0,
    last = 0,
    tick = 0,
    phase = 9,
    foot = 9;
  let lastDraw = -1,
    lastPhase = -1,
    compact;

  // The sprite sheet contains a continuous two-step passage from the
  // supplied video. The same decoded source also supplies the reflection.
  function drawPerson() {
    const frame = Math.floor(phase) % 36;
    if (!loaded || frame === lastPhase) return;
    lastPhase = frame;
    const sx = (frame % 6) * 256,
      sy = Math.floor(frame / 6) * 640;
    actor.clearRect(0, 0, 256, 810);
    actor.drawImage(strip, sx, sy, 256, 640, 0, 0, 256, 640);
    actor.save();
    actor.translate(0, 1240);
    actor.scale(1, -1);
    actor.globalAlpha = light ? 0.14 : 0.33;
    actor.drawImage(strip, sx, sy + 428, 256, 212, 0, 428, 256, 212);
    actor.restore();
    guide.classList.add("ready");
  }

  function render() {
    const index = Math.round(display);
    if (current !== index) {
      current = index;
      select(index);
    }
    const travel = Math.abs(display - index);
    const dissolve = smooth((travel - 0.16) / 0.34);
    const intro = reduce.matches
      ? 1
      : smooth((scrollY - offset + height * 0.9) / (height * 0.87));
    stage.style.setProperty("--reveal", 1 - dissolve * 0.88);
    stage.style.setProperty("--entry", intro);
    frames.forEach((frame, i) => {
      const d = i - display;
      const distance = Math.abs(d);
      if (distance > 0.82) {
        if (frame.style.visibility !== "hidden")
          frame.style.visibility = "hidden";
        return;
      }
      frame.style.visibility = "visible";
      const t = smooth((distance - 0.1) / 0.68);
      const z = d > 0 ? 1 + t * 0.4 : 1 - t * 0.46;
      const side = d > 0 ? 1 : -1;
      const x = (compact ? 96 : 53) * t * side;
      const angle = (compact ? 0 : -17) + side * t * 32;
      frame.style.opacity = 1 - smooth((distance - 0.24) / 0.46);
      frame.style.transform =
        "perspective(1150px) translate3d(" +
        x +
        "%," +
        t * side * 12 +
        "%,0) rotateY(" +
        angle +
        "deg) scale(" +
        z +
        ")";
    });
    drawHall(screen, width, height, position, light, compact, intro);
    lastDraw = position;
  }

  function update(now) {
    tick = 0;
    if (!visible || stopped) return;
    const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 1 / 60;
    last = now;
    const delta = target - position;
    // A short, time-based camera ease absorbs wheel notches without
    // interfering with native scrolling, touch scrolling or anchor jumps.
    position += delta * (reduce.matches ? 1 : 1 - Math.exp(-dt * 17));
    if (Math.abs(target - position) < 0.00045) position = target;
    // Keep the floor continuous but land each case cleanly, even when a
    // wheel or trackpad stops halfway between two exhibits.
    const destination = Math.round(position);
    const previous = display;
    if (Math.abs(destination - display) > 1.4) display = position;
    display +=
      (destination - display) * (reduce.matches ? 1 : 1 - Math.exp(-dt * 10));
    if (Math.abs(destination - display) < 0.001) display = destination;
    if (lastDraw !== position || display !== previous) render();
    if (!reduce.matches) {
      if (Math.abs(delta) > 0.001) {
        phase += dt * clamp(20 + Math.abs(delta) * 44, 20, 29);
        foot = 9 + 18 * Math.ceil((phase - 9) / 18);
      } else if (phase < foot) {
        phase = Math.min(
          foot,
          phase + dt * clamp(7 + (foot - phase) * 2, 9, 25),
        );
      }
    } else {
      phase = foot = 9;
    }
    drawPerson();
    if (position !== target || phase < foot || display !== destination)
      schedule();
    else last = 0;
  }
  function schedule() {
    if (visible && !tick && !stopped) tick = requestAnimationFrame(update);
  }
  function read() {
    if (!visible) return;
    if (!reduce.matches) {
      target = clamp((scrollY - offset) / step, 0, count - 1);
      if (target === 0) lastDraw = -1;
    }
    schedule();
  }
  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    compact = matchMedia(
      "(max-aspect-ratio: 1/1), (max-width: 680px) and (orientation: portrait)",
    ).matches;
    offset = root.offsetTop;
    step = Math.max(1, (root.offsetHeight - height) / (count - 1));
    const ratio = Math.min(1.4, 1600 / width, devicePixelRatio);
    room.width = Math.round(width * ratio);
    room.height = Math.round(height * ratio);
    screen.setTransform(ratio, 0, 0, ratio, 0, 0);
    light = document.documentElement.dataset.theme === "light";
    lastDraw = lastPhase = -1;
    read();
  }
  function go(i) {
    if (reduce.matches) {
      target = i;
      schedule();
      return;
    }
    const far = Math.abs(i - position) > 2;
    if (far) position = i - Math.sign(i - position) * 0.27;
    window.scrollTo({
      top: offset + i * step,
      behavior: far ? "instant" : "smooth",
    });
    read();
  }

  const visibility = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        last = 0;
        return;
      }
      if (!strip.src) strip.src = "/work/stride.webp";
      read();
      if (!reduce.matches) {
        position = target;
        display = Math.round(target);
      }
      lastDraw = -1;
    },
    { rootMargin: "55% 0px" },
  );
  strip.onload = () => {
    loaded = true;
    schedule();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(stage);
  resize.observe(root);
  resize.observe(root.parentElement);
  const theme = new MutationObserver(measure);
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  window.addEventListener("scroll", read, { passive: true });
  reduce.addEventListener("change", measure);
  measure();
  visibility.observe(root);
  return {
    go,
    destroy() {
      stopped = true;
      cancelAnimationFrame(tick);
      theme.disconnect();
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", read);
      reduce.removeEventListener("change", measure);
    },
  };
}
