"use client";

import { useEffect, useRef } from "react";

// Some decoders report VP9 support but discard transparency. Check one
// corner once, before the first frame is made visible.
function hasAlpha(video) {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const ctx = probe.getContext("2d");
  if (!ctx) return false;
  ctx.drawImage(video, 0, 0, 8, 8, 0, 0, 1, 1);
  return ctx.getImageData(0, 0, 1, 1).data[3] < 10;
}

// Only used for the packed MP4 fallback, never on the native WebM path.
function makeRenderer(canvas, video) {
  const buffer = document.createElement("canvas");
  const ctx = buffer.getContext("2d", { willReadFrequently: true });
  const output = canvas.getContext("2d");
  if (!ctx || !output) return null;
  return () => {
    const h = Math.min(
      video.videoHeight,
      800,
      Math.ceil((canvas.clientHeight * devicePixelRatio) / 5) * 5,
    );
    const w = h * 0.4;
    if (!h) return;
    if (canvas.height !== h || canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
      buffer.width = w * 2;
      buffer.height = h;
    }
    ctx.drawImage(video, 0, 0, w * 2, h);
    const frame = ctx.getImageData(0, 0, w, h);
    const mask = ctx.getImageData(w, 0, w, h).data;
    for (let i = 0; i < mask.length; i += 4) {
      const opacity = mask[i];
      frame.data[i + 3] = opacity < 6 ? 0 : opacity > 248 ? 255 : opacity;
    }
    output.putImageData(frame, 0, 0);
  };
}

export default function Walk({ active, loading, onFinish }) {
  const surface = useRef(null);
  const clip = useRef(null);
  useEffect(() => {
    if (!active || loading) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return onFinish();

    const canvas = surface.current;
    const video = clip.current;
    const stage = video.closest("main");

    let disposed = false,
      draw,
      frame,
      lastTime = -1;
    const finish = () => {
      if (!disposed) onFinish();
    };
    const tick = () => {
      if (disposed || video.ended) return;
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        draw();
        lastTime = video.currentTime;
      }
      frame = video.requestVideoFrameCallback
        ? video.requestVideoFrameCallback(tick)
        : requestAnimationFrame(tick);
    };
    const timeout = setTimeout(finish, 12000);
    const start = async (fallback = false) => {
      if (disposed) return;
      try {
        if (fallback) {
          draw = makeRenderer(canvas, video);
          if (!draw) return finish();
          video.src = "/walk.mp4";
        }
        // Wait for the decoder to prime before starting either clock. The
        // poster remains visible while the first frames are being buffered.
        if (video.readyState < 4 && !video.error) {
          await new Promise((resolve) => {
            const ready = () => {
              clearTimeout(timer);
              video.removeEventListener("canplaythrough", ready);
              video.removeEventListener("error", ready);
              resolve();
            };
            const timer = setTimeout(ready, 1200);
            video.addEventListener("canplaythrough", ready);
            video.addEventListener("error", ready);
          });
        }
        if (disposed) return;
        if (video.error) throw video.error;
        // Test the decoded poster while paused, before the playback clock
        // starts. This avoids a synchronous pixel read in the first stride.
        if (video.readyState < 2) await video.play();
        if (disposed) return;
        if (!fallback && !hasAlpha(video)) return start(true);
        if (fallback) tick();
        stage.setAttribute("data-buffering", "");
        stage.dataset.playback = fallback ? "packed" : "native";
        // Give the compositor one paint with the first frame on its own layer.
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        if (disposed) return;
        video.onwaiting = () => stage.setAttribute("data-buffering", "");
        video.onplaying = () => stage.removeAttribute("data-buffering");
        video.onended = video.onerror = finish;
        await video.play();
        if (!disposed) stage.removeAttribute("data-buffering");
      } catch {
        if (disposed) return;
        if (fallback) finish();
        else start(true);
      }
    };
    reduced.addEventListener("change", finish);
    // Let the browser finish the first layout and commit the starting pose.
    const initial = requestAnimationFrame(() => start());
    return () => {
      disposed = true;
      cancelAnimationFrame(initial);
      clearTimeout(timeout);
      reduced.removeEventListener("change", finish);
      if (frame !== undefined) {
        if (video.cancelVideoFrameCallback)
          video.cancelVideoFrameCallback(frame);
        else cancelAnimationFrame(frame);
      }
      delete stage.dataset.playback;
      stage.removeAttribute("data-buffering");
      video.onended = video.onerror = video.onwaiting = video.onplaying = null;
      video.pause();
    };
  }, [active, loading, onFinish]);

  return (
    <div id="walk-source" className="walker">
      <img
        src="/walk-pose.webp"
        alt="Varshith V in a black suit"
        fetchPriority="high"
      />
      {active && (
        <>
          <video
            ref={clip}
            src="/walk.webm"
            muted
            playsInline
            preload={loading ? "metadata" : "auto"}
            aria-hidden="true"
          />
          <canvas ref={surface} aria-hidden="true" />
        </>
      )}
    </div>
  );
}
