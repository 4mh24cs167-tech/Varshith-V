"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Sun,
  Moon,
  Menu,
  X,
  Github,
  Linkedin,
  FileText,
} from "lucide-react";
import { changeTheme } from "./Motion";
import Wordmark from "./Wordmark";

export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
  }, []);
  function toggle(e) {
    changeTheme(e.currentTarget, () => {
      const next = light ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setLight(next === "light");
      try {
        localStorage.setItem("varshith-theme", next);
      } catch {
        // The switch still works when storage is disabled.
      }
    });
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

const topLinks = [
  ["about", "About"],
  ["projects", "Projects"],
  ["awards", "Awards"],
];
const moreLinks = [
  ["stack", "Tech stack"],
  ["vovalyx", "Vovalyx"],
  ["journey", "Journey"],
];

export default function Navigation({ scene, github, linkedin }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null),
    trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (!menu.current?.contains(e.target)) setOpen(false);
    }
    function escape(e) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("pointerdown", outside, { signal });
    document.addEventListener("focusin", outside, { signal });
    document.addEventListener("keydown", escape, { signal });
    window.addEventListener("resize", () => setOpen(false), { signal });
    return () => controller.abort();
  }, [open]);
  const current = (id) =>
    scene === id ? { "aria-current": "location", className: "current" } : {};
  const link = ([id, label]) => (
    <a
      key={id}
      href={id === "vovalyx" ? "/vovalyx" : "#" + id}
      {...current(id)}
    >
      {label}
    </a>
  );
  const secondary = moreLinks.some(([id]) => id === scene);
  return (
    <header className={scene === "home" ? "" : "solid"}>
      <a
        href="#home"
        className="brand"
        aria-label="Varshith V home"
        aria-current={scene === "home" ? "location" : undefined}
      >
        <Wordmark small />
      </a>
      <nav aria-label="Portfolio">
        <div className="primary-links">{topLinks.map(link)}</div>
        <div className="more-links" ref={menu}>
          <button
            className="menu-toggle"
            aria-controls="portfolio-menu"
            aria-expanded={open}
            data-active={secondary}
            ref={trigger}
            onClick={() => setOpen(!open)}
          >
            <span>
              More <ChevronDown size={16} />
            </span>
            <span>Menu {open ? <X size={18} /> : <Menu size={18} />}</span>
          </button>
          <div
            id="portfolio-menu"
            className="section-shortcuts"
            hidden={!open}
            onClick={(e) => {
              if (e.target.closest("a")) setOpen(false);
            }}
          >
            <div className="compact-links">{topLinks.map(link)}</div>
            {moreLinks.map(link)}
            <div className="profile-links">
              <a href="/resume.pdf" target="_blank" rel="noreferrer">
                <FileText /> Résumé <ArrowUpRight />
              </a>
              <a href={github} target="_blank" rel="noreferrer">
                <Github /> GitHub <ArrowUpRight />
              </a>
              <a href={linkedin} target="_blank" rel="noreferrer">
                <Linkedin /> LinkedIn <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      </nav>
      <div className="socials">
        <ThemeToggle />
        <a
          href="#contact"
          className="contact-link"
          aria-current={scene === "contact" ? "location" : undefined}
        >
          Contact <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}
