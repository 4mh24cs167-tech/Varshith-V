"use client";
import { useLayoutEffect, useRef, memo } from "react";
import { Court } from "./Arenas";

const Background = memo(Court);
export const targets = [666, 551, 758, 601, 705];
const lanes = [210, 450, 690];
const waves = [1, 0, 2, 0, 1, 2, 1, 0];
const arc = (x, t) => [143 + (x - 143) * t, 301 + 64 * t - 1040 * t * (1 - t)];
const translate = (x, y) => "translate(" + x + " " + y + ")";
const sweep = (t) => 0.5 - 0.5 * Math.cos(t * Math.PI);
const track = (time, step, turn, manual, aim) => {
  if (step === 1)
    return manual ? aim : 550 + 246 * sweep(time / (1.75 - turn * 0.14));
  if (step === 2)
    return manual
      ? lanes[[1, 0, 2, 1, 0][turn]]
      : 450 + 238 * Math.sin(time * (2 + turn * 0.34));
  return lanes[waves[turn]];
};

export function resolveShot(step, turn, position, lane) {
  const x = step === 1 ? position.x : lanes[lane];
  const hit =
    step === 1
      ? Math.abs(x - targets[turn]) <= 49
      : step === 2
        ? Math.abs(x - position.x) > 119
        : position.x === x;
  return { hit, x, opponent: position.x, y: position.y, turn };
}

function Keeper() {
  return (
    <g strokeLinejoin="round">
      <ellipse cy="299" rx="102" ry="12" fill="#081128" opacity=".65" />
      <g fill="#101b37" stroke="#040a1a" strokeWidth="6">
        <path
          d="M-9 214L-42 230 -61 282M9 214L42 230 61 282"
          strokeWidth="33"
          fill="none"
        />
        <path
          d="M-27 174L-57 210 -82 183M27 174L57 210 82 183"
          strokeWidth="28"
          fill="none"
        />
        <path d="M-61 227L-23 236 -39 295H-89L-88 281 -72 273ZM61 227L23 236 39 295H89L88 281 72 273Z" />
      </g>
      <path
        d="M-42 165L0 152 42 165 32 221H-32Z"
        fill="#ff512a"
        stroke="#210f31"
        strokeWidth="5"
      />
      <path
        d="M-39 167L0 194 39 167M-30 214H30M-65 250L-34 259M65 250L34 259"
        stroke="#ffcc47"
        strokeWidth="8"
        fill="none"
      />
      <path
        d="M70 154L107 277Q110 294 88 285"
        stroke="#ffdf9b"
        fill="none"
        strokeWidth="8"
      />
      <path
        d="M-98 153L-68 157 -62 195 -90 202 -104 179ZM70 161H99V198H70Z"
        stroke="#060c23"
        strokeWidth="6"
        fill="#ef4b26"
      />
      <path
        d="M-24 130Q0 105 24 130L20 156 0 171 -20 156Z"
        fill="#152746"
        stroke="#c5ecff"
        strokeWidth="5"
      />
      <path
        d="M-18 139H18M-14 149H14M-6 138V160M6 138V160"
        stroke="#91bfd6"
        strokeWidth="3"
      />
    </g>
  );
}
function Drone() {
  return (
    <g>
      <path
        d="M-43 -37H-25V-21H25V-37H43V-21H31V-11H52V1H63V31H46V15H35V31H18V17H-18V31H-35V15H-46V31H-63V1H-52V-11H-31V-21H-43Z"
        fill="#ff477a"
        stroke="#260d4a"
        strokeWidth="8"
        paintOrder="stroke"
      />
      <path
        d="M-51 -10H51V0H-51ZM-42 -37H-25V-22H-42ZM42 -37H25V-22H42Z"
        fill="#ffd773"
      />
      <path d="M-31 -7H-12V9H-31ZM31 -7H12V9H31Z" fill="#1d0d4b" />
      <path d="M-26 -5H-16V2H-26ZM26 -5H16V2H26Z" fill="white" />
    </g>
  );
}
function PlayerShip() {
  return (
    <g transform="translate(450 374)">
      <path d="M-19 8L0 56 19 8Z" className="thruster" fill="#ff8c43" />
      <path d="M-12 8L0 36 12 8Z" fill="#fff3b5" />
      <path
        d="M0 -45L14 -6 42 12 45 -4 55 30 0 14 -55 30 -45 -4 -42 12 -14 -6Z"
        fill="#82feff"
        stroke="#132059"
        strokeWidth="5"
      />
      <path d="M0 -18L17 12H-17Z" fill="#ba42e7" />
    </g>
  );
}
function Ball({ volley }) {
  return volley ? (
    <g stroke="#241338" strokeWidth="2.5" fill="#fff6db">
      <circle r="24" />
      <path
        d="M0 0Q-8 -14 -21 -10A24 24 0 0 1 -4 -24Q9 -17 0 0M0 0Q17 -5 18 -16A24 24 0 0 1 22 9Q9 14 0 0M0 0Q-7 19 5 23A24 24 0 0 1 -18 16Q-17 5 0 0"
        fill="#ffb700"
      />
      <path
        d="M-22 8Q-12 -3 0 0Q10 -8 9 -22M0 0Q1 9 13 19"
        stroke="#392089"
        strokeWidth="5"
        fill="none"
      />
    </g>
  ) : (
    <g>
      <circle r="17" fill="#93c6ea" />
      <circle r="15" cy="-2" fill="#fff" />
      <path d="M-10 7Q0 14 10 7" stroke="#dee5fc" fill="none" strokeWidth="4" />
    </g>
  );
}

export default function Field({
  step,
  turn = 0,
  shot,
  manual = false,
  aim = 590,
  preview = false,
  position,
  onShoot,
  expire,
  playing = false,
}) {
  const field = useRef(null),
    volley = step === 1,
    hockey = step === 2;
  const goal = targets[turn] || targets[0];
  useLayoutEffect(() => {
    const el = field.current,
      entity = el.querySelector(".competitor"),
      ball = el.querySelector(".match-ball"),
      guide = el.querySelector(".serve-guide"),
      marker = el.querySelector(".landing"),
      trail = el.querySelector(".shot-trail"),
      shade = el.querySelector(".ball-shadow");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      start,
      elapsed = 0,
      prev,
      alive = false;
    const duration = volley ? 710 : hockey ? 330 : 135;
    function tick(now) {
      frame = 0;
      if (!alive) return;
      start ??= now;
      const still = manual || motion.matches;
      // Bound the delta so a tab switch can never cost a player a life.
      elapsed += Math.min(65, now - (prev ?? now));
      prev = now;
      const x = shot?.opponent ?? track(elapsed / 1000, step, turn, still, aim);
      const y =
        shot?.y ??
        (still
          ? 144
          : playing
            ? 70 + (elapsed / (3400 - turn * 210)) * 220
            : 132 + Math.sin(elapsed * 0.003) * 40);
      if (position) position.current = { x, y };
      if (!shot && playing && !still && step === 3 && y >= 290) {
        expire();
        return;
      }
      let t = shot ? (still ? 1 : Math.min(1, (now - start) / duration)) : 0;
      let end = shot?.x ?? x;
      if (preview && !still) {
        t = Math.max(0, Math.min(1, ((elapsed % 3200) - 950) / duration));
        end = volley ? goal : hockey ? 690 : 450;
      }
      if (volley) {
        const [bx, by] = arc(end, t);
        guide.setAttribute(
          "d",
          "M143 301Q" + (143 + end) / 2 + " -187 " + end + " 365",
        );
        const on = Math.abs(end - goal) <= 49;
        el.toggleAttribute("data-locked", on);
        marker.setAttribute("transform", translate(end, 366));
        ball.setAttribute(
          "transform",
          translate(bx, by) + " rotate(" + t * 630 + ")",
        );
        shade.setAttribute(
          "transform",
          translate(bx, 379) + " scale(" + (1 - 2.5 * t * (1 - t)) + " 1)",
        );
      } else if (hockey) {
        const dive = shot && !shot.hit ? (end - x) * t : 0;
        entity.setAttribute(
          "transform",
          translate(x + dive, 0) + " rotate(" + -dive / 6 + " 0 290)",
        );
        const bx = 450 + (end - 450) * t,
          by = 383 - 166 * t - 80 * t * (1 - t);
        ball.setAttribute(
          "transform",
          translate(bx, by) + " scale(" + (1 - t * 0.37) + ")",
        );
        shade.setAttribute(
          "transform",
          translate(bx, 402 - 100 * t) + " scale(" + (1 - t) + ")",
        );
        trail.setAttribute("d", t > 0 ? "M450 383L" + bx + " " + by : "");
      } else {
        entity.setAttribute("transform", translate(x, y));
        trail.setAttribute(
          "d",
          t > 0
            ? "M450 338L" +
                (450 + (end - 450) * t) +
                " " +
                (338 + (y - 338) * t)
            : "",
        );
      }
      if (!still && (!shot || t < 1)) frame = requestAnimationFrame(tick);
    }
    function run(show) {
      alive = show;
      cancelAnimationFrame(frame);
      if (show) {
        prev = undefined;
        tick(performance.now());
      }
    }
    const obs = new IntersectionObserver(([e]) => run(e.isIntersecting));
    obs.observe(el);
    const update = () => run(alive);
    motion.addEventListener("change", update);
    if (!preview) run(true);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", update);
    };
  }, [
    step,
    turn,
    shot,
    manual,
    aim,
    playing,
    position,
    expire,
    preview,
    volley,
    hockey,
    goal,
  ]);
  return (
    <div
      className={"arena " + (preview ? "demo" : "live")}
      ref={field}
      data-step={step}
      data-hit={shot?.hit}
      data-fired={!!shot}
    >
      <Background step={step} />
      <svg
        viewBox="0 0 900 440"
        className="court-action"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {volley ? (
          <g>
            <g transform={translate(goal, 366)}>
              <ellipse
                rx="55"
                ry="18"
                fill="#f93c04"
                stroke="#fff494"
                strokeWidth="6"
              />
              <ellipse rx="29" ry="9" fill="#ffdf38" />
              <path
                className="pin"
                d="M-17 -52H17L0 -30Z"
                fill="#ffea3c"
                stroke="#9f370c"
                strokeWidth="3"
              />
            </g>
            <path
              className="serve-guide"
              stroke="#fff"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="1 17"
              fill="none"
            />
            <g className="landing">
              <ellipse
                rx="20"
                ry="8"
                fill="none"
                stroke="white"
                strokeWidth="5"
              />
            </g>
          </g>
        ) : (
          <>
            {hockey &&
              lanes.map((x) => (
                <g
                  key={x}
                  transform={translate(x, 207)}
                  stroke="#a8ffff"
                  strokeWidth="3"
                  fill="none"
                >
                  <circle r="31" strokeDasharray="34 14" />
                  <circle r="14" />
                  <circle r="3" fill="white" />
                </g>
              ))}
            <g className="competitor">{hockey ? <Keeper /> : <Drone />}</g>
            <path
              className="shot-trail"
              stroke={hockey ? "#fff" : "#67ffff"}
              strokeWidth={hockey ? 7 : 9}
              strokeLinecap="round"
              opacity={hockey ? 0.43 : 1}
            />
            {!hockey && <PlayerShip />}
          </>
        )}
        {step !== 3 && (
          <>
            <ellipse
              className="ball-shadow"
              rx="30"
              ry="6"
              fill="#100425"
              opacity=".61"
            />
            <g className="match-ball">
              <Ball volley={volley} />
            </g>
          </>
        )}
        {shot && (
          <g
            transform={translate(shot.x, volley ? 365 : hockey ? 204 : shot.y)}
            className="impact"
          >
            {Array.from({ length: 18 }, (_, i) => (
              <g key={i} transform={"rotate(" + i * 20 + ")"}>
                <path
                  className="spark"
                  d={"M0 0v-" + (13 + (i % 4) * 5)}
                  stroke={i % 2 ? "white" : shot.hit ? "#ffdc40" : "#ff6161"}
                  strokeWidth={(i % 3) + 3}
                />
              </g>
            ))}
          </g>
        )}
      </svg>
      {!preview && (
        <div className="zones">
          {(volley ? ["Serve"] : ["Left", "Center", "Right"]).map((name, i) => (
            <button
              key={name}
              aria-label={name}
              onClick={() => onShoot(i)}
              aria-disabled={!!shot}
            >
              {!volley && <span>{i + 1}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
