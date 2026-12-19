"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, ArrowUp, Trophy, X } from "lucide-react";

import { achievements } from "./achievements";

const wins = achievements.filter(({ result }) => result === "1st place");

function Highlights() {
  const panel = useRef(null);
  return (
    <>
      <button
        className="awards-open"
        aria-haspopup="dialog"
        onClick={() => panel.current.showModal()}
      >
        View awards <ArrowUpRight size={18} />
      </button>
      <dialog
        className="awards"
        ref={panel}
        aria-labelledby="awards-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current.close();
        }}
      >
        <div>
          <button
            className="close"
            onClick={() => panel.current.close()}
            aria-label="Close awards"
          >
            <X />
          </button>
          <small>Varshith V</small>
          <h2 id="awards-title">
            Awards<span>.</span>
          </h2>
          <ul>
            {wins.map(({ name: event, host: college }) => (
              <li key={event}>
                <Trophy aria-hidden="true" />
                <div>
                  {event}
                  <p>{college}</p>
                </div>
                <strong>1st place</strong>
              </li>
            ))}
          </ul>
          <h3>Other highlights</h3>
          <p>
            I won a prize in the BYJU’S inter-school exam and took part in
            HACKVERSE and the Ideathon at MITM, as well as the Science Olympiad
            Foundation competition.
          </p>
          <a href="#awards" onClick={() => panel.current.close()}>
            Explore the Hall of Fame <ArrowUpRight />
          </a>
        </div>
      </dialog>
    </>
  );
}

function Figures() {
  const row = useRef(null);
  useEffect(() => {
    const el = row.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const counters = [...el.querySelectorAll("[data-value]")];
    let frame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.6) return;
        observer.disconnect();
        const start = performance.now();
        function tick(now) {
          const t = motion.matches ? 1 : Math.min(1, (now - start) / 850);
          const progress = 1 - (1 - t) ** 3;
          for (const counter of counters) {
            const value = counter.dataset.value;
            counter.textContent = (Number(value) * progress).toFixed(
              value.includes(".") ? 2 : 0,
            );
          }
          if (t < 1) frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    // The copy stays pinned during the camera move. Its section is still
    // in the normal flow and reaches the viewport as the text appears.
    observer.observe(el.closest("#about"));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="figures" ref={row}>
      <div>
        <b data-value="8.74">8.74</b>CGPA
      </div>
      <div>
        <b data-value={wins.length}>{wins.length}</b>First-place wins
      </div>
      <Highlights />
    </div>
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading">
      <div className="studio" aria-hidden="true">
        <div />
      </div>
      <div className="bio">
        <small>
          <i /> Mysuru, India
        </small>
        <h2 id="about-heading">
          About <span>me.</span>
        </h2>
        <p className="intro">
          I’m Varshith V, a full-stack developer, co-founder and CTO at{" "}
          <a href="#vovalyx">
            Vovalyx
            <ArrowUpRight size={19} />
          </a>
        </p>
        <p>
          I’m a third-year Computer Science and Engineering student at Maharaja
          Institute of Technology Mysore. I build web apps and AI tools,
          including a voice tutor that works offline.
        </p>
        <p>
          Away from the keyboard, I play volleyball and hockey. I’m a gamer,
          too.
        </p>
        <Figures />
      </div>
      <a className="up" aria-label="Back to introduction" href="#home">
        <ArrowUp size={18} />
      </a>
    </section>
  );
}
