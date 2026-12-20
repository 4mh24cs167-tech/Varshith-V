"use client";

import { useRef, useState } from "react";
import { Rotate3d } from "lucide-react";

export default function AwardViewer({ art }) {
  const [angle, rotate] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const start = useRef(null);
  const frame = Math.round((angle * 64) / 360) % 64;
  return (
    <div className="award-viewer">
      <div
        className="award-spin"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (!loaded) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, angle };
        }}
        onPointerMove={(e) => {
          if (!start.current || !e.currentTarget.hasPointerCapture(e.pointerId))
            return;
          rotate(
            (start.current.angle +
              (Math.round((e.clientX - start.current.x) * 1.5) % 360) +
              360) %
              360,
          );
        }}
        onLostPointerCapture={() => (start.current = null)}
      >
        <img
          draggable="false"
          alt=""
          className={loaded ? "loaded" : ""}
          src={"/fame/spin-" + art + ".webp"}
          onLoad={() => setLoaded(true)}
          style={{
            transform:
              "translate(" +
              -12.5 * (frame % 8) +
              "%," +
              -12.5 * Math.floor(frame / 8) +
              "%)",
          }}
        />
        {!loaded && (
          <img
            className="award-fallback"
            alt=""
            src={"/fame/award-" + art + ".webp"}
          />
        )}
      </div>
      <label>
        <Rotate3d size={18} aria-hidden="true" /> Rotate
        <input
          disabled={!loaded}
          aria-label="Rotate award"
          type="range"
          min={0}
          max={360}
          step={1}
          value={angle}
          aria-valuetext={angle + " degrees"}
          onChange={(e) => rotate(+e.currentTarget.value)}
        />
        <output>{angle}°</output>
      </label>
    </div>
  );
}
