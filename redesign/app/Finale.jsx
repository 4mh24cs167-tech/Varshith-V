"use client";
import ContactForm from "./ContactForm";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
} from "lucide-react";

export default function Finale({ email, github, linkedin }) {
  const root = useRef(null),
    address = useRef(null);
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("on-screen");
          observer.disconnect();
        }
      },
      { threshold: 0.32 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(""), 2600);
    return () => clearTimeout(timeout);
  }, [feedback]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("Copied");
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(address.current);
      setFeedback("Email selected");
    }
  }
  return (
    <section id="contact" ref={root} aria-labelledby="final-title">
      <div className="end-poster">
        <small className="end-label">Contact</small>
        <h2 id="final-title">
          Let’s build <br />
          <span>something.</span>
        </h2>
        <div className="end-person">
          <img
            src="/pockets.webp"
            alt="Varshith V"
            width="576"
            height="1440"
            decoding="async"
            loading="lazy"
          />
        </div>
      </div>
      <div className="end-actions">
        <div className="end-email">
          <small>Get in touch</small>
          <a href={"mailto:" + email}>
            <span ref={address}>{email}</span> <ArrowUpRight />
          </a>
          <div className="end-buttons">
            <ContactForm email={email} />
            <button type="button" onClick={copy} aria-live="polite">
              {feedback === "Copied" ? <Check size={15} /> : <Copy size={15} />}
              {feedback || "Copy email"}
            </button>
          </div>
          <a
            className="studio-brief"
            href="https://www.vovalyx.in/contact.html"
            target="_blank"
            rel="noreferrer"
          >
            Need a team? Send a brief to Vovalyx <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="end-links">
          <a target="_blank" rel="noreferrer" href={linkedin}>
            <Linkedin />
            LinkedIn
            <ArrowUpRight />
          </a>
          <a target="_blank" rel="noreferrer" href={github}>
            <Github />
            GitHub
            <ArrowUpRight />
          </a>
          <a href="/resume.pdf" download="Varshith-V-Resume.pdf">
            <Download />
            Résumé
            <ArrowDown />
          </a>
        </div>
      </div>
      <footer className="closing-credits">
        <div>
          <small>Design &amp; development</small>
          <strong>Varshith V</strong>
        </div>
        <div>
          <small>Location</small>
          <strong>Mysuru, India</strong>
        </div>
        <div className="studio-links">
          <small>Studio</small>
          <a href="https://www.vovalyx.in/" target="_blank" rel="noreferrer">
            Vovalyx.in ↗
          </a>
          <a
            href="https://www.vovalyx.in/contact.html"
            target="_blank"
            rel="noreferrer"
          >
            Start a project ↗
          </a>
          <a
            href="https://www.vovalyx.in/careers.html"
            target="_blank"
            rel="noreferrer"
          >
            Open roles ↗
          </a>
        </div>
        <a href="#home">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
    </section>
  );
}
