"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { drawStudio } from "./studioWave";

export default function Company() {
  const reel = useRef(null);
  useLayoutEffect(() => drawStudio(reel.current), []);

  return (
    <section
      className="company-reel"
      aria-labelledby="company-title"
      ref={reel}
    >
      <div id="vovalyx" />
      <div className="company-stage">
        <div className="company-camera" aria-hidden="true">
          <div className="studio">
            <div />
          </div>
        </div>
        <div className="company-light" />
        <canvas className="wave" aria-hidden="true" />
        <div className="formation" aria-hidden="true">
          <i className="company-logo" />
          <small>Independent software studio</small>
        </div>
        <div className="role-title" aria-hidden="true">
          <strong>Varshith V</strong>
          <span>Co-founder &amp; Chief Technology Officer</span>
        </div>
        <div className="executive" aria-hidden="true">
          <span>CTO</span>
          <img src="/walk-pose.webp" alt="" width="640" height="1600" />
        </div>
        <div className="company-copy">
          <small>
            <i /> The company
          </small>
          <h2 id="company-title">
            <img src="/vovalyx.svg" alt="Vovalyx" width="15205" height="1446" />
          </h2>
          <h3>
            Co-founder <em>&amp;</em> CTO
          </h3>
          <p>
            I co-founded Vovalyx and lead engineering. We build web apps and
            business software around how people work.
          </p>
          <p>
            I work across the stack, from the screens people use to the APIs and
            databases behind them.
          </p>
          <div className="company-links">
            <a href="https://www.vovalyx.in/" target="_blank" rel="noreferrer">
              Visit Vovalyx <ArrowUpRight size={18} />
            </a>
            <a href="#projects">
              My projects <ArrowDown size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
