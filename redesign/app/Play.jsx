"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  Trophy,
  RotateCcw,
  ArrowRight,
  Crosshair,
  Gamepad2,
  Volleyball,
} from "lucide-react";
import Field, { resolveShot, targets } from "./Field";

export const matches = [
  null,
  {
    title: "Sunset serve",
    text: "Land 3 of 5 serves in the gold ring.",
    action: "Play volleyball",
    cue: "Serve when the dotted arc turns green.",
    icon: Volleyball,
    win: "Ace!",
    miss: "Outside",
    goal: 3,
    total: 5,
    delay: 710,
  },
  {
    title: "Penalty rush",
    text: "Beat the keeper with 3 goals in 5 shots.",
    action: "Play hockey",
    cue: "Tap a free target to beat the keeper.",
    icon: Crosshair,
    win: "Goal!",
    miss: "Saved",
    goal: 3,
    total: 5,
    delay: 330,
  },
  {
    title: "Neon patrol",
    text: "Shoot down 6 of 8 drones before they reach the city.",
    action: "Play arcade",
    cue: "Tap the drone before it reaches the rooftops.",
    icon: Gamepad2,
    win: "Hit!",
    miss: "Miss",
    goal: 6,
    total: 8,
    delay: 135,
  },
];

function record(step, value = 0) {
  const key = "varshith-match-" + step;
  try {
    const best = Math.max(value, Number(localStorage.getItem(key)) || 0);
    if (value) localStorage.setItem(key, String(best));
    return best;
  } catch {
    return value;
  }
}

export default function Play({ step, close }) {
  const dialog = useRef(null),
    position = useRef(null),
    busy = useRef(false);
  const [attempts, setAttempts] = useState([]),
    [shot, setShot] = useState(null),
    [manual, setManual] = useState(false),
    [aim, setAim] = useState(590),
    [best, setBest] = useState(0);
  const match = matches[step],
    Icon = match.icon;
  const score = attempts.filter(Boolean).length,
    turn = attempts.length,
    done = turn === match.total,
    won = score >= match.goal;
  const volley = step === 1;
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    el.querySelector(".zones button")?.focus({ preventScroll: true });
    setBest(record(step));
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setManual(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, [step]);
  const shoot = useCallback(
    (lane) => {
      if (busy.current || !position.current || done) return;
      busy.current = true;
      const result = resolveShot(
        step,
        turn,
        position.current,
        lane < 0 ? 1 : lane,
      );
      if (lane < 0) {
        result.hit = false;
        result.timeout = true;
        result.x = result.opponent;
      }
      setShot(result);
    },
    [step, turn, done],
  );
  const expire = useCallback(() => shoot(-1), [shoot]);
  useEffect(() => {
    if (!shot) return;
    const id = setTimeout(
      () => {
        if (turn + 1 === match.total)
          setBest(record(step, score + Number(shot.hit)));
        setAttempts((a) => a.concat(shot.hit));
        setShot(null);
        busy.current = false;
      },
      (manual ? 0 : match.delay) + (step === 3 ? 530 : 880),
    );
    return () => clearTimeout(id);
  }, [shot, turn, score, match, step, manual]);
  useEffect(() => {
    function key(e) {
      if (e.repeat || e.altKey || e.metaKey || e.ctrlKey || done) return;
      const lane = ["Digit1", "Digit2", "Digit3"].indexOf(e.code);
      if (
        volley &&
        e.code === "Space" &&
        e.target !== dialog.current.querySelector(".close")
      ) {
        e.preventDefault();
        shoot(0);
      } else if (!volley && lane !== -1) {
        e.preventDefault();
        shoot(lane);
      }
    }
    const el = dialog.current;
    el.addEventListener("keydown", key);
    if (done) el.querySelector(".rematch")?.focus({ preventScroll: true });
    return () => el.removeEventListener("keydown", key);
  }, [volley, shoot, done]);
  function reset() {
    busy.current = false;
    setAttempts([]);
    setAim(590);
    dialog.current.focus();
  }
  const currentScore = score + Number(!!shot?.hit);
  const call = shot?.timeout ? "Escaped" : shot?.hit ? match.win : match.miss;
  return (
    <dialog
      className="mini-game"
      ref={dialog}
      data-match={step}
      aria-labelledby="game-title"
      aria-describedby="instructions"
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <div
        className="cabinet"
        style={{ "--flight": manual ? "0ms" : match.delay + "ms" }}
      >
        <div className="match-top">
          <div>
            <small>
              <Icon />
              {["", "Volleyball", "Hockey", "Arcade"][step]}
            </small>
            <h2 id="game-title">{match.title}</h2>
          </div>
          <div className="match-score">
            <b>
              {currentScore}
              <em> / {match.total}</em>
            </b>
            <span>
              {match.goal} {volley ? "aces" : step === 2 ? "goals" : "hits"} to
              win
            </span>
          </div>
          <button
            className="close"
            aria-label="Close game"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <div className="game-view">
          {!done ? (
            <Field
              {...{ step, turn, manual, aim, shot, position, expire }}
              playing={turn > 0}
              onShoot={shoot}
            />
          ) : (
            <Field step={step} preview manual />
          )}
          {shot && (
            <strong
              aria-hidden="true"
              className={"callout " + (shot.hit ? "success" : "")}
            >
              {call}
            </strong>
          )}
          {done && (
            <div className="results">
              <Trophy />
              <h3>
                {won
                  ? score === match.total
                    ? "Perfect run!"
                    : "Challenge won!"
                  : "Try again"}
              </h3>
              <p>
                {score} of {match.total} scored · Personal best {best}
              </p>
              <button className="rematch" onClick={reset}>
                <RotateCcw /> Play again
              </button>
            </div>
          )}
        </div>
        <div className="match-bottom">
          <div>
            <div
              className="attempts"
              aria-label={turn + " of " + match.total + " attempts used"}
            >
              {Array.from({ length: match.total }, (_, i) => (
                <i
                  key={i}
                  data-outcome={
                    i < turn
                      ? attempts[i]
                        ? "yes"
                        : "no"
                      : i === turn
                        ? "now"
                        : ""
                  }
                />
              ))}
              <span>
                {done
                  ? "Final score"
                  : (step === 3 ? "Drone " : "Shot ") +
                    (turn + 1) +
                    " of " +
                    match.total}
              </span>
            </div>
            <p id="instructions">
              {done
                ? match.text
                : manual && volley
                  ? "Move the slider to the gold ring, then serve."
                  : match.cue}
            </p>
            {manual && volley && !done && (
              <label>
                Aim{" "}
                <input
                  min="550"
                  max="796"
                  type="range"
                  aria-label="Aim"
                  value={aim}
                  onChange={(e) => setAim(+e.target.value)}
                />{" "}
                {aim} · Target {targets[turn]}
              </label>
            )}
          </div>
          {done ? (
            <button
              className="leave-game"
              onClick={() => dialog.current.close()}
            >
              Back to journey <ArrowRight />
            </button>
          ) : volley ? (
            <button
              className="shoot"
              onClick={() => shoot(0)}
              aria-disabled={!!shot}
            >
              Serve <kbd>Space</kbd>
            </button>
          ) : (
            <div className="keys" aria-hidden="true">
              Keyboard <kbd>1</kbd>
              <kbd>2</kbd>
              <kbd>3</kbd>
            </div>
          )}
        </div>
        <div className="game-voice" role="status">
          {done
            ? (won ? "Challenge won. " : "Game over. ") + score + " of " + turn
            : shot
              ? call + " " + currentScore + " scored"
              : ""}
        </div>
      </div>
    </dialog>
  );
}
