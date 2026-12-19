"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  RotateCcw,
  SkipForward,
  X,
  Mail,
  Download,
  Sun,
  Moon,
} from "lucide-react";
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

const sections = {
  home: "Home",
  stack: "Tech stack",
  about: "About",
  vovalyx: "Vovalyx",
  projects: "Projects",
  awards: "Awards",
  journey: "Journey",
  contact: "Contact",
};

const github = "https://github.com/4mh24cs167-tech";
const linkedin = "https://www.linkedin.com/in/varshith-v-812585275";
const email = "varshithv252@gmail.com";

function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
  }, []);
  function toggle() {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setLight(next === "light");
    try {
      localStorage.setItem("varshith-theme", next);
    } catch {
      // The switch still works when storage is disabled.
    }
  }
  const label = light ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <Sun aria-hidden="true" />
      <Moon aria-hidden="true" />
    </button>
  );
}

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
  const [walking, setWalking] = useState(true);
  const [scene, setScene] = useState("home");
  const contact = useRef(null);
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
      <header className={scene === "home" ? "" : "solid"}>
        <a href="#home" className="brand" aria-label="Varshith V home">
          <Wordmark small />
          <span>
            Full-stack
            <br />
            Developer
          </span>
        </a>
        <nav aria-label="Portfolio">
          {Object.entries(sections).map(([id, label]) => (
            <a
              key={id}
              href={"#" + id}
              className={scene === id ? "current" : ""}
              aria-current={scene === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
          <a href="/resume.pdf" target="_blank" rel="noreferrer">
            Résumé <ArrowUpRight size={13} />
          </a>
        </nav>
        <div className="socials">
          <ThemeToggle />
          <a href={github} target="_blank" aria-label="GitHub" rel="noreferrer">
            <Github />
          </a>
          <a
            href={linkedin}
            target="_blank"
            aria-label="LinkedIn"
            rel="noreferrer"
          >
            <Linkedin />
          </a>
          <button
            aria-label="Contact details and navigation"
            onClick={() => contact.current.showModal()}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
      </header>
      <Universe onScene={setScene}>
        <section className="hero" aria-label="Introduction">
          <div className="stage">
            <Embers />
            <p className="welcome">Welcome to my world</p>
            <h1 aria-label="Varshith V">
              <Wordmark />
            </h1>
            <div className="tag left">Varshith V</div>
            <div className="tag right">Full-stack developer</div>
            <div className="shadow" />
            <Walk active={walking} onFinish={finish} />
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
      <dialog
        ref={contact}
        onClick={(e) => {
          if (e.target === e.currentTarget) contact.current.close();
        }}
      >
        <div>
          <button
            className="close"
            aria-label="Close contact details"
            onClick={() => contact.current.close()}
          >
            <X />
          </button>
          <small>Varshith V</small>
          <h2>
            Let’s talk<span>.</span>
          </h2>
          <div className="section-shortcuts">
            {Object.entries(sections).map(([id, label]) => (
              <a
                key={id}
                href={"#" + id}
                onClick={() => contact.current.close()}
              >
                {label}
              </a>
            ))}
          </div>
          <a href={"mailto:" + email}>
            <Mail />
            {email}
            <ArrowUpRight />
          </a>
          <a href={github} target="_blank" rel="noreferrer">
            <Github />
            GitHub
            <ArrowUpRight />
          </a>
          <a href={linkedin} target="_blank" rel="noreferrer">
            <Linkedin />
            LinkedIn
            <ArrowUpRight />
          </a>
          <a href="/resume.pdf" download="Varshith-V-Resume.pdf">
            <Download />
            Download résumé
            <ArrowUpRight />
          </a>
        </div>
      </dialog>
    </main>
  );
}
