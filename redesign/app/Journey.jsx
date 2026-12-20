"use client";

import { useRef, useState, useLayoutEffect } from "react";
import { ArrowDown, ArrowRight, Gamepad2 } from "lucide-react";
import Play, { matches } from "./Play";
import Field from "./Field";
import JourneyArt from "./JourneyArt";

const schools = [
  ["10th standard", "Jnana Bandhu Vidyashala, Pandavapura", "94.72", "%"],
  ["Pre-university", "Sri Ramakrishna Vidyashala, Mysuru", "93.83", "%"],
  [
    "B.E. in Computer Science and Engineering",
    "Maharaja Institute of Technology Mysore",
    "8.74",
    "CGPA",
  ],
];
const chapters = ["Education", "Volleyball", "Hockey", "Gaming"];

function Education({ ready }) {
  const line = useRef(null);
  useLayoutEffect(() => {
    if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const labels = [...line.current.querySelectorAll("[data-grade]")];
    const start = performance.now();
    let frame;
    function count(now) {
      const elapsed = now - start;
      labels.forEach((label, i) => {
        const grade = label.dataset.grade;
        const t = Math.min(1, Math.max(0, (elapsed - 180 - i * 210) / 760));
        label.textContent = (Number(grade) * (1 - (1 - t) ** 3)).toFixed(
          grade.split(".")[1].length,
        );
      });
      if (elapsed < 1360) frame = requestAnimationFrame(count);
    }
    frame = requestAnimationFrame(count);
    return () => cancelAnimationFrame(frame);
  }, [ready]);
  return (
    <ol className="school-line" ref={line}>
      {schools.map(([course, school, grade, unit], i) => (
        <li key={course} style={{ "--order": i }}>
          <div>
            <b>{course}</b>
            <span>{school}</span>
          </div>
          <strong aria-label={grade + " " + unit}>
            <span data-grade={grade}>{grade}</span>
            <small>{unit}</small>
          </strong>
        </li>
      ))}
    </ol>
  );
}

export default function Journey() {
  const root = useRef(null),
    move = useRef(null),
    touch = useRef(null);
  const [step, setStep] = useState(0),
    [ready, setReady] = useState(false),
    [game, setGame] = useState(0);
  useLayoutEffect(() => {
    const el = root.current,
      stage = el.querySelector(".journey-stage");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let top, interval, active;
    function read() {
      if (reduced.matches) return;
      const p = (scrollY - top) / interval;
      const next = Math.min(chapters.length - 1, Math.max(0, Math.round(p)));
      if (next === active) return;
      active = next;
      setStep(next);
    }
    function measure() {
      top = el.offsetTop;
      interval = Math.max(
        1,
        (el.offsetHeight - stage.offsetHeight) / (chapters.length - 1),
      );
      read();
    }
    function keys(e) {
      if (
        document.querySelector("dialog[open]") ||
        !["ArrowLeft", "ArrowRight"].includes(e.key)
      )
        return;
      if (
        Math.abs(stage.getBoundingClientRect().top) >
        stage.offsetHeight * 0.25
      )
        return;
      const active = stage.querySelector('[aria-current="step"]');
      e.preventDefault();
      move.current(
        Number(active.dataset.step) + (e.key === "ArrowLeft" ? -1 : 1),
      );
    }
    move.current = (i) => {
      const n = Math.max(0, Math.min(chapters.length - 1, i));
      if (reduced.matches) {
        active = n;
        setStep(n);
        return;
      }
      const far = Math.abs(scrollY - top - n * interval) > interval * 1.3;
      scrollTo({
        top: top + n * interval,
        behavior: far ? "instant" : "smooth",
      });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(el.parentElement);
    const observe = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setReady(true);
          observe.disconnect();
        }
      },
      { threshold: 0.33 },
    );
    observe.observe(stage);
    measure();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("keydown", keys);
    reduced.addEventListener("change", measure);
    return () => {
      resize.disconnect();
      observe.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("keydown", keys);
      reduced.removeEventListener("change", measure);
    };
  }, []);
  const current = matches[step];
  const act = () => (step ? setGame(step) : move.current(1));
  return (
    <section
      id="journey"
      ref={root}
      className={ready ? "journey-ready" : ""}
      aria-label="Education and beyond the code"
    >
      <div
        className="journey-stage"
        data-page={step}
        onTouchStart={(e) => {
          touch.current = e.touches[0];
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = touch.current.clientX - e.changedTouches[0].clientX,
            dy = touch.current.clientY - e.changedTouches[0].clientY;
          if (Math.abs(dx) > 55 && Math.abs(dx) > 1.7 * Math.abs(dy))
            move.current(step + Math.sign(dx));
          touch.current = null;
        }}
      >
        <div className="journey-copy">
          <div key={step} aria-live="polite" aria-atomic="true">
            <small className="scene-label">
              <i />
              {step ? "Beyond the code" : "My journey"}
            </small>
            <h2>
              {chapters[step]}
              <span>.</span>
            </h2>
            {step === 0 ? (
              <Education ready={ready} />
            ) : (
              <p className="challenge-copy">{current.text}</p>
            )}
          </div>
          <button
            aria-haspopup={step ? "dialog" : undefined}
            className="journey-action"
            onClick={act}
          >
            {current?.action ?? "Beyond the code"}
            {step ? <Gamepad2 size={16} /> : <ArrowRight size={17} />}
          </button>
        </div>
        <div className="journey-visual">
          <JourneyArt step={step} ready={ready} />
          {step > 0 && (
            <button
              key={step}
              className="game-poster"
              onClick={act}
              aria-label={current.action}
              aria-haspopup="dialog"
            >
              <Field step={step} preview manual={!!game} />
              <span>
                <Gamepad2 />
                {current.title}
              </span>
            </button>
          )}
        </div>
        <div className="journey-nav">
          <div role="group" aria-label="Journey stops">
            {chapters.map((c, i) => (
              <button
                key={c}
                data-step={i}
                onClick={() => move.current(i)}
                aria-current={step === i ? "step" : undefined}
              >
                <i /> {c}
              </button>
            ))}
          </div>
          <a href="#contact" aria-label="Go to contact">
            <span>Contact</span> <ArrowDown size={17} />
          </a>
        </div>
      </div>
      {game > 0 && <Play step={game} close={() => setGame(0)} />}
    </section>
  );
}
