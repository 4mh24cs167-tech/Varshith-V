"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  LayoutGrid,
  X,
} from "lucide-react";
import { projectEffects } from "./effects";
import { gallery } from "../gallery";
import "./drive.css";

const number = (n) => String(n).padStart(2, "0");

function Atmosphere({ slide, transition }) {
  const panel = useRef(null);
  const pass = useRef(null);
  useEffect(() => {
    const node = panel.current,
      layer = pass.current;
    const fx = projectEffects(node.getContext("2d"));
    const tunnel = projectEffects(layer.getContext("2d"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      last = 0,
      visible = false;
    const start = performance.now();
    const draw = (now) => {
      frame = 0;
      if (!visible || document.hidden || motion.matches) return;
      const changing = transition.current;
      if (now - last >= 30 || changing) {
        last = now;
        const age = 5.26 + (now - start) / 1000;
        const c = node.getContext("2d");
        c.setTransform(node.width / 1600, 0, 0, node.height / 900, 0, 0);
        c.clearRect(0, 0, 1600, 900);
        if (slide === "uniconv") fx.destination(age);
        else {
          c.save();
          c.globalCompositeOperation = "lighter";
          // Let the turbine scanner and the reflections run on separate cycles.
          const scan = (age * 0.34) % 1;
          c.globalAlpha = Math.sin(scan * Math.PI) * 0.68;
          const beam = c.createLinearGradient(1360, 0, 1588, 0);
          beam.addColorStop(0, "transparent");
          beam.addColorStop(0.48, "#d8ff8b");
          beam.addColorStop(1, "transparent");
          c.fillStyle = beam;
          c.fillRect(1360, 155 + scan * 144, 228, 2);
          for (const [x, y] of [
            [780, 563],
            [256, 551],
          ]) {
            c.save();
            c.translate(x, y);
            c.scale(195, 7);
            c.globalAlpha = 0.25 + 0.24 * Math.sin(age * 2.4);
            const lens = c.createRadialGradient(0, 0, 0, 0, 0, 1);
            lens.addColorStop(0, "#c8eaff");
            lens.addColorStop(1, "#bbeaff00");
            c.fillStyle = lens;
            c.fillRect(-1, -1, 2, 2);
            c.restore();
          }
          c.globalAlpha = 1;
          for (let i = 0; i < 62; i++) {
            const x = (i * 337 + Math.sin(age * 0.5 + i) * 24) % 1600;
            const y = 900 - ((i * 43 + age * (10 + (i % 7))) % 950);
            c.fillStyle =
              "rgba(255,236,183," + (0.28 + 0.23 * Math.sin(age + i)) + ")";
            c.beginPath();
            c.arc(x, y, 1 + (i % 3) * 0.44, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }
        if (changing) {
          const progress = Math.max(
            0,
            Math.min(1, (now - changing.start) / changing.duration),
          );
          const p = layer.getContext("2d");
          p.setTransform(layer.width / 1600, 0, 0, layer.height / 900, 0, 0);
          p.fillStyle = "#020a20";
          p.fillRect(0, 0, 1600, 900);
          tunnel.fly(1.35 + progress * 3.26);
          layer.style.opacity = Math.min(
            1,
            progress * 3.6,
            (1 - progress) * 3.6,
          );
          layer.style.transform =
            "scale(" + (1 + Math.pow(progress * 2 - 1, 2) * 0.32) + ")";
          if (progress >= 0.48 && !changing.revealed) {
            changing.revealed = true;
            changing.show();
          }
          if (progress === 1) transition.current = null;
        } else layer.style.opacity = 0;
      }
      frame = requestAnimationFrame(draw);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden || motion.matches) {
        node.getContext("2d").clearRect(0, 0, node.width, node.height);
        layer.style.opacity = 0;
        if (transition.current) transition.current.show();
        transition.current = null;
        return;
      }
      frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      resume();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", resume);
    motion.addEventListener("change", resume);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", resume);
      motion.removeEventListener("change", resume);
    };
  }, [slide, transition]);
  return (
    <>
      <canvas
        className="drive-fx"
        width="1280"
        height="720"
        ref={panel}
        aria-hidden="true"
      />
      <canvas
        className="drive-pass"
        width="960"
        height="540"
        ref={pass}
        aria-hidden="true"
      />
    </>
  );
}

export default function Drive({ scenes }) {
  const [active, setActive] = useState(0);
  const transition = useRef(null),
    root = useRef(null),
    preview = useRef(null),
    menu = useRef(null),
    touch = useRef(null);
  const n = scenes.length;
  const [id, name, tag, summary, link] = gallery.find(
    ([key]) => key === scenes[active].id,
  );
  const shot =
    id === "reliefchain"
      ? "/work/reliefchain.png"
      : "/exhibits/" + id + ".webp";
  function change(i) {
    const to = (i + n) % n;
    if (menu.current.open) menu.current.close();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(to);
      return;
    }
    if (transition.current) return;
    transition.current = {
      start: performance.now(),
      duration: 1120,
      show: () => setActive(to),
    };
  }
  function nav(direction) {
    change(active + direction);
  }
  useEffect(() => {
    const el = root.current;
    let last = 0,
      delta = 0;
    const wheel = (e) => {
      if (preview.current.open || menu.current.open || e.ctrlKey) return;
      const time = performance.now();
      if (time - last > 210) delta = 0;
      last = time;
      if (transition.current) {
        delta = 0;
        return;
      }
      delta += e.deltaY || e.deltaX;
      if (Math.abs(delta) > 35) {
        nav(Math.sign(delta));
        delta = 0;
      }
    };
    const key = (e) => {
      if (menu.current.open || preview.current.open) return;
      if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        nav(["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1);
      }
    };
    el.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, [active]);
  const outside = (e) => {
    if (e.target === e.currentTarget) e.target.close();
  };
  return (
    <section
      className="drive"
      ref={root}
      aria-label="Project gallery"
      style={{ "--ice": scenes[active].color }}
      onTouchStart={(e) => {
        touch.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!touch.current || preview.current.open || menu.current.open) return;
        const dx = touch.current.clientX - e.changedTouches[0].clientX,
          dy = touch.current.clientY - e.changedTouches[0].clientY;
        touch.current = null;
        const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        if (Math.abs(d) > 48) nav(Math.sign(d));
      }}
    >
      <div className="drive-art">
        {scenes.map(({ id: item, src, alt }, i) => (
          <img
            key={item}
            src={src}
            className={i === active ? "is-current" : ""}
            alt={alt}
            aria-hidden={i !== active}
            fetchPriority={i === 0 ? "high" : "auto"}
          />
        ))}
      </div>
      <Atmosphere slide={id} transition={transition} />
      <div className="drive-shade" />
      <div className="drive-top">
        <div>
          <b>VV</b>
          <span>Selected work</span>
        </div>
        <button onClick={() => menu.current.showModal()}>
          <LayoutGrid size={16} />
          Project index
        </button>
      </div>
      <div className="drive-text" key={id} aria-live="polite">
        <div className="drive-kicker">
          <i />
          {tag}
        </div>
        <h1 data-wide={name.length > 9}>
          {name}
          <span>.</span>
        </h1>
        <p>{summary}</p>
        <div className="drive-actions">
          <a target="_blank" rel="noreferrer" href={link}>
            Visit project <ArrowUpRight size={19} />
          </a>
        </div>
        <button
          className="drive-shot"
          onClick={() => preview.current.showModal()}
          aria-label={"Open " + name + " screenshot"}
          aria-haspopup="dialog"
        >
          <img src={shot} alt={name + " homepage"} />
          <span>
            <Maximize2 size={16} />
          </span>
        </button>
      </div>
      <div className="drive-foot">
        <div className="drive-nav">
          <button onClick={() => nav(-1)} aria-label="Previous project">
            <ArrowLeft size={18} />
          </button>
          <div>
            <b>{number(active + 1)}</b>
            <i /> {number(n)}
          </div>
          <button onClick={() => nav(1)} aria-label="Next project">
            <ArrowRight size={18} />
          </button>
        </div>
        <button className="drive-next" onClick={() => nav(1)}>
          {n > 1 ? "Next" : "Replay"}{" "}
          <strong>
            {n > 1
              ? gallery.find((g) => g[0] === scenes[(active + 1) % n].id)[1]
              : "transition"}
          </strong>
          <ArrowRight size={20} />
        </button>
      </div>
      <dialog className="drive-modal" ref={preview} onClick={outside}>
        <div>
          <button
            className="close"
            aria-label="Close preview"
            onClick={() => preview.current.close()}
          >
            <X />
          </button>
          <a href={link} target="_blank" rel="noreferrer">
            {name}
            <ArrowUpRight />
          </a>
          <img src={shot} alt={name + " website screenshot"} />
        </div>
      </dialog>
      <dialog ref={menu} className="drive-menu" onClick={outside}>
        <div>
          <button
            className="close"
            aria-label="Close index"
            onClick={() => menu.current.close()}
          >
            <X />
          </button>
          <h2>Project index</h2>
          {scenes.map((s, i) => (
            <button key={s.id} onClick={() => change(i)}>
              <em>{number(i + 1)}</em>
              {gallery.find((g) => g[0] === s.id)[1]}
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      </dialog>
    </section>
  );
}
