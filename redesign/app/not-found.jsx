import { ArrowUpRight, Rewind } from "lucide-react";
import Wordmark from "./Wordmark";
import Embers from "./Embers";
import "./missing.css";

export const metadata = {
  title: "404 — Page not found | Varshith V",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="missing-frame">
      <div className="frame-credit">
        <a className="brand" href="/" aria-label="Varshith V home">
          <Wordmark small />
        </a>
        <small>Page not found</small>
      </div>
      <div className="missing-shot" aria-hidden="true">
        <Embers />
        <div className="frame-number">
          <b>4</b>
          <b>0</b>
          <b>4</b>
        </div>
        <img src="/walk-pose.webp" width="640" height="1600" alt="" />
      </div>
      <div className="frame-copy">
        <h1>
          <span>404</span> This frame is missing.
        </h1>
        <div>
          <a href="/" className="contact-link">
            <Rewind size={16} /> Back home
          </a>
          <a href="/#projects">
            View projects <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </main>
  );
}
