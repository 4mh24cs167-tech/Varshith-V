"use client";
import { skills } from "./toolSkills";
import { useRef, useState } from "react";
import { useCrossing } from "./useCrossing";
import LightTrail from "./LightTrail";
import Portrait from "./Portrait";
import Embers from "./Embers";
import { ArrowUp } from "lucide-react";

const groups = [
  {
    name: "Creative",
    tools: [
      ["Figma", "figma"],
      ["After Effects", "adobeaftereffects", "#a597ff"],
      ["Notion", "notion"],
      ["Premiere Pro", "adobepremierepro", "#aa99ff"],
      ["Lightroom", "adobelightroom", "#46afff"],
      ["Photoshop", "adobephotoshop", "#39b4ff"],
      ["Claude", "claude", "#e48258"],
      ["ChatGPT", "openai"],
      ["Midjourney", "midjourney"],
      ["Framer", "framer"],
      ["Spline", "spline"],
      ["Webflow", "webflow", "#438dff"],
    ],
  },
  {
    name: "Development",
    tools: [
      ["React", "react", "#61dafb"],
      ["Next.js", "nextdotjs"],
      ["Tailwind CSS", "tailwindcss", "#35d5fa"],
      ["TypeScript", "typescript", "#429aff"],
      ["JavaScript", "javascript", "#ffe04e"],
      ["Vite", "vite", "#ae82ff"],
      ["Python", "python", "#ffce43"],
      ["FastAPI", "fastapi", "#1bd2bd"],
      ["Node.js", "nodedotjs", "#83d25a"],
      ["Express", "express"],
      ["VS Code", "code"],
      ["Git", "git", "#ff5433"],
    ],
  },
  {
    name: "Platforms",
    tools: [
      ["Supabase", "supabase", "#46e5a1"],
      ["PostgreSQL", "postgresql", "#79b7e2"],
      ["Vercel", "vercel"],
      ["MongoDB", "mongodb", "#65ca6f"],
      ["Docker", "docker", "#32adff"],
      ["GitHub", "github"],
      ["Gemini", "googlegemini", "#9eb7ff"],
      ["Ollama", "ollama"],
      ["OpenCV", "opencv", "#50ddb8"],
      ["Linux", "linux"],
      ["Razorpay", "razorpay", "#7294ff"],
      ["FFmpeg", "ffmpeg", "#72ce59"],
    ],
  },
];

// Positions are percentages of the stage. The smaller tiles sit towards
// the vanishing point. The phone framing uses two narrow stacks per side.
const slots = [
  [12, 38, 1.31, 12, -6, 14, 31],
  [29, 31, 0.83, 24, 9, 28, 40],
  [18, 73, 0.93, 16, -11, 13, 73],
  [23, 53, 0.83, 22, 6, 12, 52],
  [32, 75, 0.79, 18, 12, 30, 67],
  [7, 59, 0.62, 27, 7, 31, 82],
  [77, 24, 1.06, -15, 10, 70, 31],
  [69, 43, 0.79, -23, 8, 76, 48],
  [88, 40, 1.15, -17, 13, 88, 40],
  [72, 68, 0.77, -25, 9, 69, 73],
  [85, 61, 0.93, -15, -7, 88, 62],
  [83, 80, 0.87, -13, 9, 88, 82],
];

function Logo({ id, color = "currentColor" }) {
  if (id === "figma")
    return (
      <svg viewBox="0 0 24 24">
        <path fill="#f24e1e" d="M12 0H8a4 4 0 0 0 0 8h4z" />
        <path fill="#ff7262" d="M12 0h4a4 4 0 0 1 0 8h-4z" />
        <path fill="#a259ff" d="M12 8H8a4 4 0 0 0 0 8h4z" />
        <circle fill="#1abcfe" cx="16" cy="12" r="4" />
        <path fill="#0acf83" d="M12 16H8a4 4 0 1 0 4 4z" />
      </svg>
    );
  if (id === "spline") return <i className="spline" />;
  if (id === "midjourney")
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M7 33Q20 17 13 3Q25 12 26 31Z M18 5Q36 20 30 30L42 28Q38 14 18 5ZM3 37L45 32Q38 42 28 42H13Z M4 45Q10 42 16 45T28 45T40 45" />
      </svg>
    );
  if (id === "code")
    return (
      <svg viewBox="0 0 24 24">
        <path
          fill="#1a9fff"
          d="M17 1L6.4 10 2.8 7 0 8.8 4 12 0 15.6 2.7 17.4 6.5 14 17 23 23 20V4ZM17 7V17L9.5 12Z"
          fillRule="evenodd"
        />
      </svg>
    );
  return (
    <i
      style={{
        backgroundColor: color,
        mask: "url(/logos/" + id + ".svg) center / contain no-repeat",
      }}
    />
  );
}

export default function Universe({ children, onScene }) {
  const host = useRef(null);
  const [reading, setReading] = useState(null);
  const [active, setActive] = useState(0);
  useCrossing(host, groups.length, setActive, onScene);
  function go(index) {
    const el = host.current;
    window.scrollTo({
      top: el.offsetTop + el.querySelector(".hero").offsetHeight * (1 + index),
    });
  }
  return (
    <div className="universe" ref={host}>
      <div className="space">
        {children}
        <div className="desk-frame" aria-hidden="true">
          <div className="studio">
            <div />
          </div>
        </div>
        <div className="monitor">
          <div className="stack-world">
            <div className="backdrop" />
            <div className="stars" />
            <Embers />
            <LightTrail />
            <Portrait />
          </div>
          <section className="tools" aria-label="Tech stack" inert>
            <div
              className="heading"
              data-switch={active > 0 ? "" : undefined}
              key={groups[active].name}
            >
              <h2>
                The {active === 2 ? "Platform" : groups[active].name}
                <br />
                Universe
              </h2>
            </div>
            <div className="passing" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>
            <div
              className="constellation"
              data-opening={active === 0 ? "" : undefined}
              key={active}
              aria-live="polite"
            >
              {groups[active].tools.map(([label, id, color], i) => {
                const [x, y, size, angle, rotate, tx, ty] = slots[i];
                return (
                  <div
                    key={id}
                    className="point"
                    style={{
                      "--x": x + "%",
                      "--y": y + "%",
                      "--scale": size,
                      "--angle": angle + "deg",
                      "--turn": rotate + "deg",
                      "--tx": tx + "%",
                      "--ty": ty + "%",
                      "--i": i % 6,
                      "--from-x": (50 - x) * 0.34 + "vw",
                      "--from-y": (54 - y) * 0.38 + "svh",
                    }}
                  >
                    <button
                      type="button"
                      className="block"
                      aria-label={label + ": " + skills[id]}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") setReading(id);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") setReading(null);
                      }}
                      onFocus={(e) => {
                        if (e.target.matches(":focus-visible")) setReading(id);
                      }}
                      onBlur={() => setReading(null)}
                      onClick={(e) =>
                        setReading(
                          e.detail === 0 ||
                            e.nativeEvent.pointerType === "mouse"
                            ? id
                            : reading === id
                              ? null
                              : id,
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setReading(null);
                      }}
                    >
                      <div aria-hidden="true" className="symbol" data-logo={id}>
                        <Logo id={id} color={color} />
                      </div>
                      <span>{label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
            {groups[active].tools.map(([label, id]) =>
              id === reading ? (
                <div role="status" className="skill-note" key={id}>
                  <b>{label}</b>
                  {skills[id]}
                </div>
              ) : null,
            )}
            <div className="switch" role="group" aria-label="Explore tools">
              {groups.map((g, i) => (
                <button
                  key={g.name}
                  aria-pressed={active === i}
                  onClick={() => go(i)}
                >
                  {g.name}
                </button>
              ))}
            </div>
            <a className="up" aria-label="Back to top" href="#home">
              <ArrowUp size={18} />
            </a>
          </section>
        </div>
      </div>
      <div id="stack" aria-hidden="true" />
    </div>
  );
}
