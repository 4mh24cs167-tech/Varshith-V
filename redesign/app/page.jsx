"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, RotateCcw, SkipForward } from "lucide-react";
import { Motion, Monogram } from "./Motion";
import Navigation from "./Navigation";
import Wordmark from "./Wordmark";
import Walk from "./Walk";
import Universe from "./Universe";
import Embers from "./Embers";
import About from "./About";
import Company from "./Company";
import Projects from "./Projects";
import HallOfFame from "./HallOfFame";
import Journey from "./Journey";
import Finale from "./Finale";

const github = "https://github.com/4mh24cs167-tech";
const linkedin = "https://www.linkedin.com/in/varshith-v-812585275";
const email = "varshithv252@gmail.com";

function Track() {
  return (
    <div className="track" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

export default function Page() {
  const [loading, setLoading] = useState(true);
  const ready = useCallback(() => setLoading(false), []);
  const [walking, setWalking] = useState(true);
  const [scene, setScene] = useState("home");
  const finish = useCallback(() => setWalking(false), []);
  useEffect(() => {
    // A browser can try to resolve a fragment before the sticky sections mount.
    const id = window.location.hash.slice(1);
    if (id && id !== "home" && window.scrollY === 0) {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);
  useEffect(() => {
    if (scene !== "home") finish();
  }, [scene, finish]);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [finish]);

  return (
    <main id="home" className={walking ? "entrance" : "settled"}>
      <a className="jump-link" href="#projects">
        Skip to projects
      </a>
      <Motion />
      {loading && walking && <Monogram onReady={ready} />}
      <Navigation scene={scene} github={github} linkedin={linkedin} />
      <Universe onScene={setScene}>
        <section className="hero" aria-label="Introduction">
          <div className="stage">
            <Embers />
            <p className="welcome">Welcome to my world</p>
            {walking && (
              <div className="title-impact" aria-hidden="true">
                {Array.from({ length: 28 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      "--ray": (i * 360) / 28 + "deg",
                      "--delay": ((i * 71) % 195) + "ms",
                      "--travel": 38 + ((i * 17) % 27) + "vmax",
                    }}
                  />
                ))}
              </div>
            )}
            <h1 aria-label="Varshith V">
              <Wordmark />
            </h1>
            <div className="tag left">Varshith V</div>
            <div className="tag right">Full-stack developer</div>
            <div className="shadow" />
            <Walk loading={loading} active={walking} onFinish={finish} />
          </div>
          <Track />
          <Track />
          <a href="#stack" className="scroll">
            Scroll to explore <ArrowDown size={15} />
          </a>
          <button
            className="play"
            type="button"
            onClick={() => setWalking(!walking)}
          >
            {walking ? <SkipForward size={15} /> : <RotateCcw size={15} />}
            {walking ? "Skip intro" : "Replay intro"}
          </button>
          <div className="dots" aria-hidden="true" />
        </section>
      </Universe>
      <About />
      <Company />
      <Projects />
      <HallOfFame />
      <Journey />
      <Finale email={email} github={github} linkedin={linkedin} />
    </main>
  );
}
