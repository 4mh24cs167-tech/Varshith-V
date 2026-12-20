"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  List,
  X,
} from "lucide-react";
import AwardViewer from "./AwardViewer";
import { achievements } from "./achievements";

const total = achievements.length;
const number = (n) => String(n + 1).padStart(2, "0");
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const artPath = (art, turn = false) =>
  "/fame/" + (turn ? "turn-" : "award-") + art + ".webp";

// Only the on-screen turntable needs a running clock. The still remains
// available for slow connections, reduced motion and the detail view.
function Turntable({ art, direction, live }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    const el = canvas.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!live || motion.matches) return;
    const image = new Image();
    const ctx = el.getContext("2d");
    let frame,
      start,
      cancelled = false;
    function draw(now) {
      start ??= now;
      const t = clamp((now - start) / 590);
      if (t === 1 || motion.matches) {
        el.removeAttribute("data-turning");
        return;
      }
      const j = Math.round((1 - t) * 24);
      const size = image.width / 5;
      ctx.setTransform(direction, 0, 0, 1, direction === 1 ? 0 : el.width, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.drawImage(
        image,
        (j % 5) * size,
        Math.floor(j / 5) * size,
        size,
        size,
        0,
        0,
        360,
        360,
      );
      el.toggleAttribute("data-turning", true);
      frame = requestAnimationFrame(draw);
    }
    image.src = artPath(art, true);
    const requested = performance.now();
    image
      .decode()
      .then(() => {
        if (!cancelled && performance.now() - requested < 220)
          frame = requestAnimationFrame(draw);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      el.removeAttribute("data-turning");
    };
  }, [art, live, direction]);
  return (
    <div className="turntable">
      <canvas ref={canvas} width="360" height="360" aria-hidden="true" />
      <img src={artPath(art)} alt="" decoding="async" loading="lazy" />
    </div>
  );
}

export default function HallOfFame() {
  const reel = useRef(null),
    controller = useRef(null),
    index = useRef(null),
    details = useRef(null),
    touch = useRef(null);
  const [inspecting, setInspecting] = useState(false);
  const [live, setLive] = useState(false);
  const [{ current, direction }, setSelection] = useState({
    current: 0,
    direction: 1,
  });
  const entry = achievements[current];
  useLayoutEffect(() => {
    const el = reel.current;
    const stage = el.querySelector(".fame-stage"),
      enter = el.querySelector(".fame-enter"),
      doors = el.querySelector(".fame-doors"),
      anchor = el.querySelector("#awards"),
      gallery = document.querySelector(".museum");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let top,
      height,
      approach,
      step,
      active = 0,
      frame = 0,
      last = 0,
      open = -1,
      target,
      near = false,
      playing,
      previousShift;
    const cache = new Map();
    function warm(i) {
      const art = achievements[i]?.art;
      if (art == null || motion.matches || cache.has(art)) return;
      const image = new Image();
      image.decoding = "async";
      image.src = artPath(art, true);
      cache.set(art, image);
      image.decode().catch(() => cache.delete(art));
    }
    function select(i) {
      if (i !== active) {
        setSelection({ current: i, direction: i > active ? 1 : -1 });
        active = i;
      }
      if (near) {
        for (const key of cache.keys())
          if (Math.abs(key - achievements[i].art) > 1) cache.delete(key);
        warm(i);
        warm(i + 1);
      }
    }
    function draw(now) {
      frame = 0;
      const dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      open += (target - open) * (1 - Math.exp(-dt / 65));
      if (Math.abs(open - target) < 0.001) open = target;
      // Approach the closed doors first, then pivot them on their outer
      // hinges. All three phases run backwards on the same scroll track.
      const approachOpacity = smooth(open / 0.21);
      const reveal = smooth((open - 0.34) / 0.61);
      const inside = motion.matches || open > 0.74;
      gallery.inert = open > 0.14 && !motion.matches;
      stage.inert = open <= 0.14;
      enter.inert = open < 0.15 || open > 0.44;
      enter.style.opacity =
        smooth((open - 0.12) / 0.09) * (1 - smooth((open - 0.33) / 0.12));
      stage.style.opacity = approachOpacity;
      doors.hidden = reveal === 1;
      doors.style.transform =
        "scale(" + (1 + 0.03 * smooth(open / 0.34) + 0.12 * reveal) + ")";
      doors.style.setProperty("--swing", reveal * 92 + "deg");
      if (playing !== inside) {
        playing = inside;
        setLive(inside);
      }
      stage.style.setProperty("--unveil", reveal);
      stage.style.setProperty("--appear", smooth((open - 0.69) / 0.28));
      if (open !== target) frame = requestAnimationFrame(draw);
      else last = 0;
    }
    function read() {
      const p = scrollY - top;
      // Hold the final project only until the doors fill the screen.
      const next = approach ? clamp(1 + p / approach) : 1;
      const shift = approach ? clamp((p + approach) / height) : 0;
      const distance = shift * height;
      if (distance !== previousShift) {
        previousShift = distance;
        gallery.style.transform = distance
          ? "translate3d(0," + distance + "px,0)"
          : "";
      }
      if (next !== target) {
        target = next;
        if (open < 0 || motion.matches) open = target;
        if (!frame) frame = requestAnimationFrame(draw);
      }
      if (!motion.matches)
        select(Math.min(total - 1, Math.max(0, Math.round(p / step))));
    }
    function measure() {
      height = stage.offsetHeight;
      approach = anchor.offsetTop;
      top = el.offsetTop + approach;
      step = Math.max(1, (el.offsetHeight - approach - height) / (total - 1));
      target = null;
      read();
    }
    controller.current = (i) => {
      const to = Math.max(0, Math.min(total - 1, i));
      if (motion.matches) {
        select(to);
        return;
      }
      window.scrollTo({
        top: top + step * to,
        behavior: Math.abs(to - active) > 1 ? "instant" : "smooth",
      });
    };
    const observer = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        el.toggleAttribute("data-near", near);
        if (near) {
          warm(active);
          warm(active + 1);
        } else cache.clear();
      },
      { rootMargin: "100% 0px" },
    );
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(el.parentElement);
    resize.observe(stage);
    observer.observe(el);
    measure();
    window.addEventListener("scroll", read, { passive: true });
    motion.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", read);
      motion.removeEventListener("change", measure);
      gallery.inert = false;
      gallery.style.transform = "";
    };
  }, []);
  const go = (i) => controller.current?.(i);
  const dismiss = (e) => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  };
  return (
    <section
      ref={reel}
      className="fame-reel"
      style={{ "--steps": total - 1 }}
      aria-labelledby="fame-title"
    >
      <div id="hall-entry" tabIndex={-1} />
      <div id="awards" tabIndex={-1} />
      <div
        className="fame-stage"
        onKeyDown={(e) => {
          if (!live) return;
          if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
            e.preventDefault();
            go(current + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onTouchStart={(e) => {
          touch.current = e.touches[0];
        }}
        onTouchEnd={(e) => {
          if (!live || !touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.clientX,
            dy = e.changedTouches[0].clientY - touch.current.clientY;
          if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy))
            go(current - Math.sign(dx));
          touch.current = null;
        }}
      >
        <div className="fame-doors" aria-hidden="true">
          <div className="door-left">
            <img
              src="/fame/doors.webp"
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="door-right">
            <img
              src="/fame/doors.webp"
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <a
          className="fame-enter"
          href="#awards"
          aria-label="Open the Hall of Fame doors"
        >
          Scroll to open <ArrowDown size={16} />
        </a>
        <div className="fame-back" aria-hidden="true">
          <img src="/fame/black.webp" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="fame-dust" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 101) + "%",
                top: ((i * 71) % 99) + "%",
                animationDelay: -(i % 13) + "s",
                animationDuration: 8 + (i % 8) + "s",
              }}
            />
          ))}
        </div>
        <div className="fame-intro" inert={!live}>
          <small>
            <i /> Achievements
          </small>
          <h2 id="fame-title">
            Hall of <em>Fame</em>
          </h2>
          <button
            className="fame-action"
            onClick={() => index.current.showModal()}
            aria-haspopup="dialog"
          >
            <List size={18} /> All achievements
          </button>
        </div>
        <div
          className="fame-display"
          inert={!live}
          aria-live="polite"
          aria-atomic="true"
        >
          <button
            className="fame-item"
            key={entry.name}
            onClick={() => {
              setInspecting(true);
              details.current.showModal();
            }}
            aria-haspopup="dialog"
          >
            <Turntable art={entry.art} direction={direction} live={live} />
            <span className="fame-description">
              <span className="fame-rank">{entry.result}</span>
              <strong>{entry.name}</strong>
              <span>{entry.host}</span>
              <span className="fame-action">
                View details <ArrowUpRight size={17} />
              </span>
            </span>
          </button>
        </div>
        <div className="fame-footer" inert={!live}>
          <span className="fame-count">
            {number(current)} <i /> <span>{number(total - 1)}</span>
          </span>
          <div className="fame-steps">
            <button
              aria-label="Previous achievement"
              disabled={current === 0}
              onClick={() => go(current - 1)}
            >
              <ArrowLeft size={19} />
            </button>
            {achievements.map(({ name }, i) => (
              <button
                key={name}
                title={name}
                aria-label={"Show " + name}
                aria-current={i === current ? "step" : undefined}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
            <button
              aria-label="Next achievement"
              disabled={current === total - 1}
              onClick={() => go(current + 1)}
            >
              <ArrowRight size={19} />
            </button>
          </div>
          {current === total - 1 ? (
            <a href="#journey" aria-label="Education and beyond the code">
              <ArrowDown size={18} />
            </a>
          ) : (
            <a href="#home" aria-label="Back to home">
              <ArrowUp size={18} />
            </a>
          )}
        </div>
      </div>
      <dialog
        className="fame-modal"
        ref={index}
        aria-label="All achievements"
        onClick={dismiss}
      >
        <div>
          <button
            className="close"
            aria-label="Close list"
            onClick={() => index.current.close()}
          >
            <X />
          </button>
          <small>Hall of Fame</small>
          {achievements.map(({ name, result }, i) => (
            <button
              className="fame-row"
              key={name}
              aria-current={i === current ? "step" : undefined}
              onClick={() => {
                index.current.close();
                go(i);
              }}
            >
              <span>{number(i)}</span>
              {name}
              <small>{result}</small>
            </button>
          ))}
        </div>
      </dialog>
      <dialog
        className="fame-modal fame-card"
        ref={details}
        onClose={() => setInspecting(false)}
        aria-labelledby="honor-name"
        onClick={dismiss}
      >
        <div>
          <button
            className="close"
            aria-label="Close details"
            onClick={() => details.current.close()}
          >
            <X />
          </button>
          <small>Varshith V · Hall of Fame</small>
          {inspecting && <AwardViewer key={entry.art} art={entry.art} />}
          <span className="fame-rank">{entry.result}</span>
          <h3 id="honor-name">{entry.name}</h3>
          <p>{entry.detail}</p>
          <span className="fame-signature">✦</span>
        </div>
      </dialog>
    </section>
  );
}
