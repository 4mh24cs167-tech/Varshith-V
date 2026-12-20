"use client";

import { useLayoutEffect, useRef } from "react";

// Each silhouette starts at its left edge and runs clockwise. Resample
// by length so the same stroke can travel between unrelated outlines.
const outlines = [
  "M52 191 L352 65 656 191 352 321 Z",
  "M54 311 L300 158 651 312 405 465 Z",
  "M43 287 L214 110 661 270 490 447 Z",
  "M95 340 C110 223 138 108 213 108 C261 108 269 134 312 134 L392 134 C435 134 443 108 491 108 C566 108 594 223 609 340 C624 455 551 468 490 391 L437 333 Q418 312 393 312 L311 312 Q286 312 267 333 L214 391 C153 468 80 455 95 340Z",
];
function sample(d) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  return Array.from({ length: 240 }, (_, i) =>
    path.getPointAtLength((length * i) / 240),
  );
}
function Cap() {
  return (
    <>
      <path
        className="etched-fill"
        d="M177 260L177 391Q350 338 528 391L528 260 352 336Z"
      />
      <path d="M177 375 Q350 322 528 375 M52 191V204L352 336L656 204V191 M352 321V336" />
      <g className="etch">
        {Array.from({ length: 15 }, (_, j) => (
          <path
            key={j}
            d={`M${205 + j * 21} ${277 + Math.min(j, 14 - j) * 9}V${346 + 0.5 * (7 - j) ** 2}`}
          />
        ))}
        <path d="M96 191L352 83 613 191 352 301Z M115 192L352 92 591 192 M352 66V190 M53 191H343" />
      </g>
      <ellipse className="etched-fill" cx="352" cy="190" rx="15" ry="7" />
      <path className="hot-line" d="M355 191L580 230V340" />
      <g className="tassel">
        <circle cx="580" cy="344" r="8" className="etched-fill" />
        <path d="M577 352L565 413Q580 420 595 413L583 352 M580 362V415 M586 414L581 360 M574 414L579 360" />
      </g>
      <g className="etch">
        <ellipse cx="352" cy="424" rx="202" ry="28" />
        <ellipse cx="352" cy="424" rx="159" ry="21" strokeDasharray="5 8" />
      </g>
    </>
  );
}
function Volleyball() {
  return (
    <>
      <path d="M58 322L405 475 650 322M174 364L421 211 M284 412L532 260" />
      <g className="etch">
        {Array.from({ length: 11 }, (_, j) => (
          <path key={j} d={`M${229 + j * 23} ${275 - j * 14.3}v74`} />
        ))}
        {Array.from({ length: 7 }, (_, j) => (
          <path key={j} d={`M229 ${275 + j * 12}l246 -153`} />
        ))}
      </g>
      <path d="M229 388V260 M475 235V107 M229 275L475 122 M229 349L475 196" />
      <path
        className="play-arc"
        d="M130 313Q341 -175 555 315Q594 246 617 325"
      />
      <g className="volley-flight">
        <g className="spin-ball">
          <circle r="23" className="etched-fill" />
          <path d="M0 0Q1 -15 17 -15M0 0Q-9 6 -22 -6M0 0Q17 8 11 20 M-10 -1Q-9 -17 4 -22 M7 18Q-10 20 -21 5 M22 6Q15 -4 5 -6" />
        </g>
      </g>
    </>
  );
}
function Hockey() {
  return (
    <>
      <path d="M44 297L490 457 661 280 M155 327L326 150M267 367L438 190M378 407L549 230" />
      <path d="M90 238C195 276 255 215 168 158M532 402C426 366 488 293 615 317" />
      <g className="etch">
        <path
          d="M77 251C218 305 297 211 184 142M518 417C372 364 486 267 627 305"
          strokeDasharray="4 7"
        />
        <path d="M542 326L582 342 634 288 595 272 M582 342V280 M634 288V227 M582 280L634 227 M553 332V270 M567 336V275 M616 249V306 M601 264V321 M584 307L635 254" />
      </g>
      <path d="M542 326V264L595 211V272 M542 264L582 280 M595 211L634 227" />
      <g className="hockey-stick">
        <path
          className="etched-fill"
          d="M98 55L120 47L209 296Q218 318 233 300C248 283 262 311 241 325Q204 350 187 304Z"
        />
        <path d="M115 100L134 92 M122 116L140 108 M127 131L147 123 M132 147L152 139 M138 163L158 155" />
      </g>
      <path className="play-arc" d="M244 315L578 283" />
      <circle r="11" className="hockey-shot" />
    </>
  );
}
function Controller() {
  return (
    <>
      <path
        d="M161 133Q213 82 276 129 M428 129Q491 82 543 133 M163 250C114 395 130 442 197 382 M541 250C590 395 574 442 507 382"
        className="etch"
      />
      <path
        className="etched-fill"
        d="M199 177H227V203H253V231H227V257H199V231H173V203H199Z"
      />
      <path d="M295 168H409L396 213H308Z M332 249h12m16 0h12" />
      {[287, 417].map((x) => (
        <g key={x}>
          <circle cx={x} cy="276" r="31" />
          <circle cx={x} cy="276" r="21" />
          <circle
            className="etch"
            cx={x}
            cy="276"
            r="15"
            strokeDasharray="2 4"
          />
        </g>
      ))}
      {[
        [491, 187],
        [521, 217],
        [491, 247],
        [461, 217],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle className="pad-key" r="14" style={{ "--order": i }} />
          <path
            d={
              [
                "M0 -6L6 5H-6Z",
                "M5 0A5 5 0 1 1-5 0A5 5 0 1 1 5 0",
                "M-5 -5L5 5 M5 -5L-5 5",
                "M-5 -5H5V5H-5Z",
              ][i]
            }
          />
        </g>
      ))}
      <g className="pad-waves">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            style={{ "--order": i }}
            d={`M${330 - i * 15} ${97 - i * 17}q${22 + i * 15} ${-18 - i * 9} ${44 + i * 30} 0`}
          />
        ))}
      </g>
    </>
  );
}

const drawings = [Cap, Volleyball, Hockey, Controller];
export default function JourneyArt({ step, ready }) {
  const line = useRef(null),
    points = useRef(null),
    cache = useRef([]);
  useLayoutEffect(() => {
    if (!ready) return;
    const path = line.current;
    if (step && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      path.ownerSVGElement.animate(
        [
          { opacity: 1, scale: "0.94" },
          { opacity: 1, scale: "1", offset: 0.6 },
          { opacity: 0, scale: "1.27" },
        ],
        { duration: 870 },
      );
    }
    const end = (cache.current[step] ??= sample(outlines[step]));
    const from = points.current;
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      points.current = end;
      path.setAttribute("d", outlines[step]);
      return;
    }
    let frame;
    const start = performance.now();
    const draw = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 615));
      if (t >= 1) {
        points.current = end;
        path.setAttribute("d", outlines[step]);
        return;
      }
      const k = t * t * (3 - 2 * t);
      points.current = end.map((p, i) => ({
        x: from[i].x + (p.x - from[i].x) * k,
        y: from[i].y + (p.y - from[i].y) * k,
      }));
      path.setAttribute(
        "d",
        "M" +
          points.current
            .map((p) => p.x.toFixed(1) + " " + p.y.toFixed(1))
            .join("L") +
          "Z",
      );
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [step, ready]);
  const Detail = drawings[step];
  return (
    <svg className="journey-drawing" viewBox="0 0 704 520" aria-hidden="true">
      <defs>
        <linearGradient id="ink-line" x1="0%" y1="100%" x2="78%" y2="0%">
          <stop stopColor="var(--trace)" />
          <stop offset=".47" stopColor="var(--glint)" />
          <stop offset="1" stopColor="var(--trace)" />
        </linearGradient>
        <linearGradient id="ink-tint" x2="0%" y2="100%">
          <stop stopColor="var(--trace)" stopOpacity=".25" />
          <stop offset="1" stopColor="var(--trace)" stopOpacity=".015" />
        </linearGradient>
      </defs>
      <g className="guides">
        <circle cx="352" cy="260" r="221" strokeDasharray="3 10" />
        <path d="M352 0V520 M8 260H696 M72 82H96M84 70V94 M610 82H634M622 70V94 M72 441H96M84 429V453 M610 441H634M622 429V453" />
      </g>
      <path
        ref={line}
        id="journey-stroke"
        pathLength="1"
        d={outlines[0]}
        stroke="url(#ink-line)"
        fill="url(#ink-tint)"
      />
      <g key={step} className="drawing-detail">
        <g style={{ "--wait": ".55s" }}>
          <Detail />
        </g>
      </g>
    </svg>
  );
}
