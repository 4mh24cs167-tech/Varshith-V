"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  Building2,
  ArrowUpRight,
} from "lucide-react";
import { categories, solutions, serial, brief } from "./catalog";

const towers = [
  98, 121, 58, 45, 88, 110, 78, 64, 60, 46, 97, 110, 78, 97, 45, 68,
];
const lots = solutions.map(([code, name], i) => {
  const u = i % 4,
    v = Math.floor(i / 4);
  return {
    x: 460 + (u - v) * 112,
    y: 163 + (v + u) * 61,
    height: towers[i],
    i,
    code,
    name,
    group: v,
  };
});
const ordered = [...lots].sort((a, b) => a.y - b.y);

// Axonometric projection. The base and two facades share their corner points.
function Block({ x = 0, y = 0, w = 62, h }) {
  const d = w * 0.54;
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path fill="var(--west)" d={`M0 0L${-w} ${-d}v${-h}l${w} ${d}Z`} />
      <path fill="var(--east)" d={`M0 0L${w} ${-d}v${-h}l${-w} ${d}Z`} />
      <path
        fill="var(--roof)"
        stroke="var(--lip)"
        strokeWidth="1"
        d={`M0 ${-h}l${w} ${-d} ${-w} ${-d} ${-w} ${d}Z`}
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`matrix(${side} -.54 0 1 0 0)`}>
          <rect
            fill="url(#windows)"
            x={5}
            y={-h + 4}
            width={w - 11}
            height={h - 10}
          />
          <path
            d={`M1 ${-h + 2}h${w - 1}`}
            stroke="var(--sign)"
            strokeWidth="2.3"
          />
          <path d="M4 -11h7v11h-7Z" fill="var(--sign)" />
        </g>
      ))}
    </g>
  );
}
function Building({ lot, lit, chosen, select }) {
  const { x, y, i, height: h, code } = lot;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className="vc-lot"
      data-lit={lit}
      data-chosen={chosen}
      onClick={lit ? select : undefined}
    >
      <path
        d="M0 58L-102 1L0 -55L102 1Z"
        fill="var(--city-paving, #141921)"
        stroke="var(--lip)"
        strokeWidth="1.7"
      />
      <path
        d="M0 51L-90 1L0 -49L90 1Z"
        fill="var(--city-lawn, #222731)"
        stroke="var(--city-curb, #3f414e)"
      />
      <g
        className="vc-tower"
        style={{ "--rise-delay": (y - 163) * 1.55 + "ms" }}
      >
        {(i % 4 === 1 && h > 70) || code === "PROP" ? (
          <>
            <Block y={40} w={66} h={28} />
            <Block x={-16} y={10} w={43} h={h - 24} />
            <Block x={29} y={17} w={34} h={h - 50} />
          </>
        ) : (
          <>
            <Block y={36} w={60} h={h} />
            {code === "HIS" ? (
              <path
                transform={`translate(0 ${4 - h}) scale(1 .6)`}
                d="M-22 -7H-7V-22H7V-7H22V7H7V22H-7V7H-22Z"
                fill="#fff"
              />
            ) : code === "IOT" ? (
              <g
                transform={`translate(0 ${6 - h})`}
                fill="none"
                stroke="var(--sign)"
                strokeWidth="2"
              >
                <path d="M0 -35L-12 3H12ZM0 -52V-34" />
                <circle cy="-46" r="5" fill="#ff6749" />
                <path d="M-16 -56Q-27 -46 -16 -36M16 -56Q27 -46 16 -36" />
              </g>
            ) : (
              <Block x={-6} y={14 - h} w={25} h={14} />
            )}
            {(code === "SHOP" || code === "POS" || code === "FLEET") && (
              <path
                d="M-60 -20L0 12L60 -20V-8L0 24L-60 -8Z"
                fill="var(--sign)"
                opacity=".87"
              />
            )}
          </>
        )}
        {[-1, 1].map((m) => (
          <g key={m} transform={`translate(${m * 69} 6)`}>
            <path d="M0 0V-21" stroke="#d7b290" strokeWidth="2" />
            <path
              d="M0 -35L-8 -9 0 -5 8 -9Z"
              fill="var(--city-leaf, #516663)"
            />
            <path d="M0 -35V-5L8 -9Z" fill="var(--city-shade, #203338)" />
          </g>
        ))}
      </g>
    </g>
  );
}
function Model({ group, index, choose }) {
  return (
    <div className="vc-map">
      <svg viewBox="0 0 920 630" aria-hidden="true">
        <defs>
          <pattern
            id="windows"
            width="10"
            height="11"
            patternUnits="userSpaceOnUse"
          >
            <rect width="7" height="7" fill="var(--city-glass, #040811)" />
            <path d="M0 2H5" stroke="#d4e7fa" strokeWidth="2" opacity=".7" />
          </pattern>
        </defs>
        <path
          d="M460 84L916 333V353L460 603L4 353V333Z"
          fill="var(--city-base, #120e18)"
          stroke="#99514e"
        />
        <path
          d="M460 98L908 342 460 586 12 342Z"
          fill="var(--city-road, #080912)"
          stroke="#ff6b52"
          strokeWidth="2"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <g
            key={i}
            fill="none"
            stroke="#e7b48f"
            strokeWidth="1.6"
            strokeDasharray="4 7"
          >
            <path d={`M${460 - 112 * i} ${102 + 61 * i}l448 244`} />
            <path d={`M${460 + 112 * i} ${102 + 61 * i}l-448 244`} />
            <path
              className="vc-traffic"
              strokeDasharray="10 504"
              style={{ animationDelay: -i * 1.52 + "s" }}
              d={`M${460 + 112 * i} ${97 + 61 * i}l-448 244`}
            />
          </g>
        ))}
        {ordered.map((lot) => (
          <Building
            lot={lot}
            key={lot.code}
            lit={group === -1 || lot.group === group}
            chosen={index === lot.i}
            select={() => choose(lot.i)}
          />
        ))}
      </svg>
      {lots.map(
        ({ x, y, height, i, code, name, group: g }) =>
          (group === -1 || group === g) && (
            <button
              key={code}
              aria-label={name}
              title={name}
              aria-pressed={index === i}
              onClick={() => choose(i)}
              style={{
                left: x / 9.2 + "%",
                top: (y - height - 18) / 6.3 + "%",
              }}
            >
              {code}
            </button>
          ),
      )}
    </div>
  );
}
function Details({ index }) {
  const [code, name, description, tags] = solutions[index];
  return (
    <>
      <small>
        {code} · {categories[Math.floor(index / 4)]}
      </small>
      <h3>{name}</h3>
      <p>{description}</p>
      <ul>
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </>
  );
}
export default function City() {
  const [group, filter] = useState(-1),
    [index, choose] = useState(0),
    [view, setView] = useState(null);
  const list = lots.filter((l) => group === -1 || l.group === group);
  function advance(d) {
    choose(
      list[
        (list.findIndex((l) => l.i === index) + d + list.length) % list.length
      ].i,
    );
  }
  return (
    <section
      className="vv-section vc-city"
      id="solutions"
      data-reveal
      data-view={view || "auto"}
    >
      <div className="vv-intro">
        <div>
          <small>Industry solutions</small>
          <h2>
            Software we’ve built<span>.</span>
          </h2>
        </div>
        <p>
          Sixteen types of software built around how our clients work. We keep
          their names confidential.
        </p>
      </div>
      <div className="vc-controls">
        <div role="group" aria-label="Filter software">
          {["All", ...categories].map((label, i) => (
            <button
              key={label}
              aria-pressed={group === i - 1}
              onClick={() => {
                filter(i - 1);
                choose(Math.max(i - 1, 0) * 4);
              }}
            >
              {label} <span>{i === 0 ? 16 : 4}</span>
            </button>
          ))}
        </div>
        <button
          className="vc-toggle vc-show-grid"
          onClick={() => setView("grid")}
        >
          <LayoutGrid size={17} />
          Grid
        </button>
        <button
          className="vc-toggle vc-show-city"
          onClick={() => setView("city")}
        >
          <Building2 size={17} />
          City
        </button>
      </div>
      <div className="vc-stage">
        <Model group={group} index={index} choose={choose} />
        <aside>
          <div className="vc-step">
            <button aria-label="Previous solution" onClick={() => advance(-1)}>
              <ArrowLeft />
            </button>
            <span>
              {serial(list.findIndex((it) => it.i === index))} /{" "}
              {String(list.length).padStart(2, "0")}
            </span>
            <button aria-label="Next solution" onClick={() => advance(1)}>
              <ArrowRight />
            </button>
          </div>
          <div key={index} className="vc-info" aria-live="polite">
            <Details index={index} />
          </div>
          <a className="vv-link" href={brief} target="_blank" rel="noreferrer">
            Discuss this system <ArrowUpRight />
          </a>
        </aside>
      </div>
      <div className="vc-grid">
        {list.map(({ i }) => (
          <article key={i}>
            <Details index={i} />
          </article>
        ))}
      </div>
      <div className="vv-strip">
        <strong>Need one of these or something new?</strong>
        <a className="vv-action" href={brief} target="_blank" rel="noreferrer">
          Start a project <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
