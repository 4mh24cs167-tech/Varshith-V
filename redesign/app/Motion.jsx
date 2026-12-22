"use client";
import { useLayoutEffect, useRef } from "react";

const motionQuery = "(prefers-reduced-motion: reduce)";

export function changeTheme(button, commit) {
  if (!document.startViewTransition || matchMedia(motionQuery).matches)
    return commit();
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2,
    y = box.top + box.height / 2;
  const r = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  const transition = document.startViewTransition(commit);
  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [0, r].map(
            (size) => "circle(" + size + "px at " + x + "px " + y + "px)",
          ),
        },
        {
          duration: 580,
          easing: "cubic-bezier(.18,.66,.28,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* Superseded by a second toggle. */
    });
}

// Sample the same two V paths as the site icon. The walk can buffer while
// the particles converge and starts as the curtain lifts.
export function Monogram({ onReady }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    const el = canvas.current,
      motion = matchMedia(motionQuery);
    if (motion.matches || scrollY > 1 || location.hash) {
      onReady();
      return;
    }
    const ctx = el.getContext("2d");
    if (!ctx) {
      onReady();
      return;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    el.parentElement.classList.add("drawing");
    const marks = [
      new Path2D("M4 20h11l9 21 11-21h11L28 53h-9z"),
      new Path2D("M34 43l6-11 4 9 12-21h12L48 53h-9z"),
    ];
    const particles = [];
    marks.forEach((mark, i) => {
      for (let y = 20; y < 54; y += 1.25)
        for (let x = 4; x < 69; x += 1.25) {
          if (!ctx.isPointInPath(mark, x, y)) continue;
          const a = x * 18.7 + y * 4.23;
          particles.push([
            x,
            y,
            i,
            Math.cos(a) * 136,
            Math.sin(a) * 57,
            0.5 + 0.5 * Math.sin(a * 47),
          ]);
        }
    });
    const colors = ["#fff7ed", "#ff4739"];
    ctx.setTransform(2, 0, 0, 2, 248, 84);
    let start, frame;
    function draw(now) {
      start ??= now;
      const elapsed = now - start;
      el.style.transform =
        "scale(" +
        (0.86 +
          Math.min(1, elapsed / 650) * 0.32 +
          Math.max(0, (elapsed - 740) / 150) ** 2 * 1.55) +
        ")";
      el.parentElement.style.opacity = String(
        Math.min(1, Math.max(0, (890 - elapsed) / 170)),
      );
      ctx.clearRect(-124, -42, 320, 156);
      for (const [x, y, i, dx, dy, lag] of particles) {
        const f = Math.max(0, 1 - Math.max(0, elapsed - lag * 205) / 515) ** 2;
        ctx.globalAlpha = 1 - f * 0.72;
        ctx.fillStyle = colors[i];
        ctx.fillRect(x + dx * f, y + dy * f, 1.26 + f * 2.8, 1.26);
      }
      ctx.globalAlpha = Math.min(1, Math.max(0, (elapsed - 540) / 170));
      marks.forEach((path, i) => {
        ctx.fillStyle = colors[i];
        ctx.fill(path);
      });
      if (elapsed < 890) frame = requestAnimationFrame(draw);
      else onReady();
    }
    const stop = () => {
      if (scrollY > 1 || motion.matches) onReady();
    };
    const timeout = setTimeout(onReady, 1450);
    frame = requestAnimationFrame(draw);
    window.addEventListener("scroll", stop, { passive: true });
    motion.addEventListener("change", stop);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      window.removeEventListener("scroll", stop);
      motion.removeEventListener("change", stop);
    };
  }, [onReady]);
  return (
    <div className="intro-veil" aria-hidden="true">
      <canvas ref={canvas} width={640} height={312} />
    </div>
  );
}

export function Motion() {
  const pointer = useRef(null),
    progress = useRef(null);
  useLayoutEffect(() => {
    const dot = pointer.current,
      bar = progress.current,
      main = dot.closest("main");
    const portrait = main.querySelector(".end-person img");
    const word = main.querySelector("h1 svg");
    const mouse = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const reduced = matchMedia(motionQuery);
    let cursorFrame,
      progressFrame,
      rewind,
      focus,
      box,
      x = 0,
      y = 0,
      max = 1;
    const clear = () => {
      dot.hidden = true;
      focus = null;
      box = null;
      word.style.removeProperty("transform");
      portrait?.style.removeProperty("transform");
      magnet?.style.removeProperty("translate");
      magnet = null;
    };
    let magnet = null;
    function paint() {
      cursorFrame = 0;
      if (dot.hidden) return;
      const dx = box ? box.left + box.width * 0.5 - x : 0,
        dy = box ? box.top + box.height * 0.5 - y : 0;
      dot.style.transform =
        "translate3d(" + (x + dx * 0.27) + "px," + (y + dy * 0.27) + "px,0)";
      dot.classList.toggle("at-link", !!focus);
      const link = focus?.matches(".end-links a") ? focus : null;
      if (magnet !== link) magnet?.style.removeProperty("translate");
      magnet = link;
      if (link) link.style.translate = -dx * 0.065 + "px " + -dy * 0.21 + "px";
      if (portrait && scrollY + innerHeight > max - 50) {
        const u = x / innerWidth - 0.5,
          v = y / innerHeight - 0.5;
        portrait.style.transform =
          "perspective(1100px) translate3d(" +
          u * 16 +
          "px," +
          v * 8 +
          "px,0) rotateY(" +
          u * 9 +
          "deg) rotateX(" +
          -v * 5 +
          "deg)";
      }
      if (scrollY < innerHeight * 0.55)
        word.style.transform =
          "perspective(1600px) translate3d(" +
          (x / innerWidth - 0.5) * 20 +
          "px," +
          (y / innerHeight - 0.5) * 10 +
          "px,10px) rotateY(" +
          (x / innerWidth - 0.5) * 11 +
          "deg) rotateX(" +
          (0.5 - y / innerHeight) * 13 +
          "deg)";
    }
    function track(e) {
      if (
        !mouse.matches ||
        e.pointerType !== "mouse" ||
        e.target.closest("dialog")
      )
        return clear();
      dot.hidden = false;
      x = e.clientX;
      y = e.clientY;
      const hit = e.target.closest("a,button,[role=slider]");
      if (focus !== hit) {
        focus = hit;
        box = hit?.getBoundingClientRect();
      }
      if (!cursorFrame) cursorFrame = requestAnimationFrame(paint);
    }
    function update() {
      progressFrame = 0;
      bar.style.transform =
        "scaleX(" + Math.max(0, Math.min(1, scrollY / max)) + ")";
    }
    function measure() {
      max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      update();
    }
    function scroll() {
      if (!progressFrame) progressFrame = requestAnimationFrame(update);
      if (focus) clear();
    }
    function cancel() {
      if (!rewind) return;
      cancelAnimationFrame(rewind);
      rewind = 0;
      main.removeAttribute("data-rewinding");
    }
    function back(e) {
      const link = e.target.closest('a[href="#home"]');
      if (
        !link ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        reduced.matches ||
        scrollY < innerHeight * 1.5
      )
        return;
      e.preventDefault();
      cancel();
      const from = scrollY,
        begin = performance.now();
      const length = Math.min(1850, 690 + (from / innerHeight) * 53);
      main.toggleAttribute("data-rewinding", true);
      const tick = (now) => {
        const t = Math.min(1, (now - begin) / length);
        scrollTo({
          top: from * (1 - t * t * (3 - 2 * t)),
          behavior: "instant",
        });
        if (t < 1) rewind = requestAnimationFrame(tick);
        else {
          cancel();
          history.replaceState(history.state, "", "#home");
          main.querySelector(".brand").focus({ preventScroll: true });
        }
      };
      rewind = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(measure);
    resize.observe(main);
    measure();
    const controller = new AbortController(),
      signal = controller.signal;
    window.addEventListener("pointermove", track, { passive: true, signal });
    window.addEventListener("scroll", scroll, { passive: true, signal });
    window.addEventListener("resize", measure, { signal });
    document.addEventListener("pointerleave", clear, { signal });
    window.addEventListener("blur", clear, { signal });
    main.addEventListener("click", back, { signal });
    for (const name of ["wheel", "keydown", "touchstart", "pointerdown"])
      window.addEventListener(name, cancel, { passive: true, signal });
    mouse.addEventListener("change", clear, { signal });
    reduced.addEventListener("change", cancel, { signal });
    return () => {
      controller.abort();
      resize.disconnect();
      cancel();
      cancelAnimationFrame(cursorFrame);
      cancelAnimationFrame(progressFrame);
      clear();
    };
  }, []);
  return (
    <>
      <div ref={pointer} hidden className="pointer-halo" aria-hidden="true" />
      <div ref={progress} className="read-progress" aria-hidden="true" />
    </>
  );
}
