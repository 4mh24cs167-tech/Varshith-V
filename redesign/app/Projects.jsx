"use client";
import { useRef, useState, useLayoutEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  Maximize2,
  X,
} from "lucide-react";
import { gallery } from "./gallery";
import { mountMuseum } from "./museum";

const number = (i) => String(i + 1).padStart(2, "0");
const print = (id) =>
  id === "reliefchain" ? "/work/reliefchain.png" : "/exhibits/" + id + ".webp";

export default function Projects() {
  const root = useRef(null);
  const controller = useRef(null);
  const indexDialog = useRef(null);
  const zoom = useRef(null);
  const start = useRef(null);
  const [index, setIndex] = useState(0);
  const total = gallery.length;
  const [id, name, category, description, url] = gallery[index];
  useLayoutEffect(() => {
    const museum = mountMuseum(root.current, total, setIndex);
    controller.current = museum;
    return () => museum.destroy();
  }, []);
  function go(i) {
    indexDialog.current.close();
    controller.current?.go((i + total) % total);
  }
  function enterProject(event) {
    const source = event.currentTarget.getBoundingClientRect();
    const modal = zoom.current;
    modal.showModal();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dest = modal.querySelector("img").getBoundingClientRect();
    if (!dest.width || !dest.height) return;
    const dx = source.left + source.width / 2 - dest.left - dest.width / 2;
    const dy = source.top + source.height / 2 - dest.top - dest.height / 2;
    const scale = Math.min(
      source.width / dest.width,
      source.height / dest.height,
    );
    modal.style.transformOrigin =
      "50% " +
      (dest.top + dest.height / 2 - modal.getBoundingClientRect().top) +
      "px";
    modal.animate(
      [
        {
          transform:
            "translate3d(" + dx + "px," + dy + "px,0) scale(" + scale + ")",
        },
        { transform: "none" },
      ],
      { duration: 610, easing: "cubic-bezier(.16,.8,.2,1)" },
    );
  }
  function dismiss(e) {
    if (e.target === e.currentTarget) e.currentTarget.close();
  }
  return (
    <section
      id="projects"
      aria-labelledby="gallery-title"
      ref={root}
      style={{ "--intervals": total - 1 }}
      onKeyDown={(e) => {
        if (indexDialog.current.open || zoom.current.open) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          go(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div
        className="museum"
        onTouchStart={(e) => {
          start.current = e.touches[0];
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const dx = e.changedTouches[0].clientX - start.current.clientX;
          const dy = e.changedTouches[0].clientY - start.current.clientY;
          start.current = null;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6)
            go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <canvas className="hall" aria-hidden="true" />
        <div className="museum-light" />
        <div className="museum-top">
          <h2 id="gallery-title">Projects</h2>
          <button
            aria-haspopup="dialog"
            onClick={() => indexDialog.current.showModal()}
          >
            <LayoutGrid size={15} />
            Project index
          </button>
        </div>
        <div aria-hidden="true" className="guide">
          <div className="guide-shadow" />
          <canvas width="256" height="810" />
        </div>
        <div className="artworks">
          {gallery.map(([slug, title], i) => (
            <div
              key={slug}
              className="display-frame"
              data-current={i === index}
              aria-hidden={i !== index}
            >
              <button
                type="button"
                tabIndex={i === index ? 0 : -1}
                aria-label={"Enlarge " + title + " screenshot"}
                aria-haspopup="dialog"
                onClick={enterProject}
              >
                <img
                  alt=""
                  src={print(slug)}
                  fetchPriority={i === index ? "auto" : "low"}
                  width="1600"
                  height="1000"
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  <Maximize2 size={17} />
                </span>
              </button>
              <div className="display-base" />
            </div>
          ))}
        </div>
        <div className="exhibit-detail" aria-live="polite" aria-atomic="true">
          <div key={id} className="exhibit-copy">
            <small>
              <b>{number(index)}</b>
              <i />
              {category}
            </small>
            <h3 data-long={name.length > 10}>{name}</h3>
            <p>{description}</p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="project-link"
            >
              Visit project <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="museum-bottom">
          <span className="walk-hint">
            {index === total - 1 ? "Scroll to Hall of Fame" : "Scroll to walk"}
          </span>
          <div className="exhibit-controls">
            <button onClick={() => go(index - 1)} aria-label="Previous project">
              <ArrowLeft size={18} />
            </button>
            <div className="waypoints">
              {gallery.map(([, title], i) => (
                <button
                  key={title}
                  aria-label={"Go to " + title}
                  title={title}
                  aria-current={index === i ? "step" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
            <span>
              {number(index)} / {number(total - 1)}
            </span>
            {index === total - 1 ? (
              <a href="#hall-entry" aria-label="Enter Hall of Fame">
                <ArrowDown size={18} />
              </a>
            ) : (
              <button onClick={() => go(index + 1)} aria-label="Next project">
                <ArrowRight size={18} />
              </button>
            )}
          </div>
          <a aria-label="Return to home" href="#home">
            <ArrowUp size={18} />
          </a>
        </div>
      </div>
      <dialog
        className="museum-index"
        aria-labelledby="index-title"
        ref={indexDialog}
        onClick={dismiss}
      >
        <div>
          <button
            className="close"
            aria-label="Close project index"
            onClick={() => indexDialog.current.close()}
          >
            <X />
          </button>
          <small>All {total} projects</small>
          <h2 id="index-title">
            Project index<span>.</span>
          </h2>
          <div className="project-choices">
            {gallery.map(([, title], i) => (
              <button
                key={title}
                aria-current={index === i ? "step" : undefined}
                onClick={() => go(i)}
              >
                <b>{number(i)}</b>
                {title}
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </div>
      </dialog>
      <dialog
        ref={zoom}
        className="print-view"
        aria-label={name + " preview"}
        onClick={dismiss}
      >
        <div>
          <button
            className="close"
            aria-label="Close preview"
            onClick={() => zoom.current.close()}
          >
            <X />
          </button>
          <a href={url} target="_blank" rel="noreferrer">
            {name} <ArrowUpRight size={19} />
          </a>
          <p className="project-summary">{description}</p>
          <img
            src={print(id)}
            width="1600"
            height="1000"
            style={{ height: "auto" }}
            alt={name + " website screenshot"}
            loading="lazy"
          />
        </div>
      </dialog>
    </section>
  );
}
