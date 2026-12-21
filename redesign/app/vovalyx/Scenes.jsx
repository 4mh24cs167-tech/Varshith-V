"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  School,
  DraftingCompass,
  Layers3,
  Braces,
  Rocket,
} from "lucide-react";
import { ThemeToggle } from "../Navigation";
import { founders, products, processSteps, serial } from "./catalog";

export function Camera() {
  useEffect(() => {
    const stops = document.querySelectorAll(".vv-page [data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("vv-visible");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    stops.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="socials vv-switch">
      <ThemeToggle />
    </div>
  );
}

export function Team() {
  const details = useRef(null);
  const [focus, choose] = useState(4);
  const [initials, name, role, bio, , link] = founders[focus];
  return (
    <div className="vv-roster">
      <div
        role="group"
        aria-label="Choose a co-founder"
        className="vv-portraits"
      >
        {founders.map(([initials, name, role, , , link], i) => (
          <button
            key={initials}
            data-self={!link}
            aria-pressed={focus === i}
            onClick={() => {
              choose(i);
              if (matchMedia("(max-width:1050px)").matches) {
                requestAnimationFrame(() =>
                  details.current?.scrollIntoView({ block: "nearest" }),
                );
              }
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") choose(i);
            }}
            onFocus={() => choose(i)}
            style={{ "--delay": i * 68 + "ms" }}
          >
            <img
              src={"/studio/" + founders[i][4] + ".webp"}
              width="640"
              height="555"
              loading="lazy"
              alt=""
            />
            <span>
              {serial(i)} / {initials}
            </span>
            <strong>{name}</strong>
            <em>{role}</em>
            {!link && <b> You are here ●</b>}
          </button>
        ))}
      </div>
      <div
        ref={details}
        className="vv-profile"
        aria-live="polite"
        aria-atomic="true"
      >
        <div key={name}>
          <small>
            {initials} / {role}
          </small>
          <h3>{name}</h3>
        </div>
        <p key={initials}>{bio}</p>
        {link ? (
          <a className="vv-link" href={link} rel="noreferrer" target="_blank">
            {focus === 0 ? "View GitHub" : "View portfolio"} <ArrowUpRight />
          </a>
        ) : (
          <a className="vv-link" href="/#contact">
            Contact me <ArrowUpRight />
          </a>
        )}
      </div>
    </div>
  );
}

const diagrams = [DraftingCompass, Layers3, Braces, Rocket];
export function Process() {
  const [current, set] = useState(0);
  return (
    <div className="vv-process">
      <div role="group" aria-label="How we work">
        {processSteps.map(([name, detail], i) => (
          <button
            key={name}
            aria-pressed={current === i}
            onClick={() => set(i)}
          >
            <span>{serial(i)}</span>
            {name}
            <ArrowRight />
          </button>
        ))}
      </div>
      <div className="vv-plan" aria-live="polite">
        <div className="vv-phases">
          {diagrams.map((Icon, i) => (
            <div key={i} data-built={i <= current}>
              {i < current ? <Check /> : <Icon />}
            </div>
          ))}
        </div>
        <p key={current}>{processSteps[current][1]}</p>
      </div>
    </div>
  );
}

export function Exhibit() {
  const [index, select] = useState(0);
  const [name, tag, copy, image, href] = products[index];
  function advance(by) {
    select((index + products.length + by) % products.length);
  }
  return (
    <section id="products" className="vv-section vv-exhibit" data-reveal>
      <div className="vv-intro">
        <div>
          <small>Product gallery</small>
          <h2>
            Shipped products<span>.</span>
          </h2>
        </div>
        <div className="vc-step">
          <button onClick={() => advance(-1)} aria-label="Previous product">
            <ArrowLeft />
          </button>
          {serial(index)} / 06
          <button onClick={() => advance(1)} aria-label="Next product">
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="vv-exhibition">
        <div role="group" aria-label="Products">
          {products.map(([title], i) => (
            <button
              key={title}
              onClick={() => select(i)}
              aria-pressed={index === i}
            >
              <span>{serial(i)}</span>
              {title}
              <ArrowRight />
            </button>
          ))}
        </div>
        <div className="vv-display" aria-live="polite">
          <a key={name} href={href} target="_blank" rel="noreferrer">
            {image === "erp" ? (
              <div className="vv-school">
                <School size={75} />
                <strong>College ERP</strong>
                <span>Student records · Exams · Administration</span>
              </div>
            ) : (
              <img
                src={"/exhibits/" + image + ".webp"}
                width="1600"
                height="1000"
                loading="lazy"
                alt={name + " preview"}
              />
            )}
            <div>
              <small>{tag}</small>
              <h3>
                {name} <ArrowUpRight />
              </h3>
              <p>{copy}</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
