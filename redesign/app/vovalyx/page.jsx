import {
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  Cpu,
  Database,
  Code2,
  Layers3,
  Smartphone,
  Workflow,
  Laptop,
  ArrowUp,
} from "lucide-react";
import { pillars, services, studio, brief, careers, serial } from "./catalog";
import { Camera, Team, Exhibit, Process } from "./Scenes";
import City from "./City";
import "./studio.css";

export const metadata = {
  title: "Inside Vovalyx — Varshith V, Co-Founder & CTO",
  description:
    "Meet the six co-founders of Vovalyx in Mysuru. Explore our engineering process, software products, industry solutions and open roles.",
  alternates: { canonical: "/vovalyx" },
  openGraph: {
    title: "Inside Vovalyx — Varshith V",
    url: "/vovalyx",
    images: [
      {
        url: "/studio/headquarters.webp",
        width: 1672,
        height: 941,
        alt: "An illustrated view of the Vovalyx studio at dusk",
      },
    ],
  },
};
const stats = [
  ["02", "Core systems deployed"],
  ["06+", "Engineers & designers"],
  ["100%", "Independent & self-funded"],
  ["24h", "Typical reply to enquiries"],
];
const principles = [
  ["Autonomy", "You own your work from the first line of code to production."],
  [
    "Craftsmanship",
    "We pay attention to everything from database indexes to the smallest interaction.",
  ],
  ["Fast feedback", "You see how people use what you shipped within days."],
];
const servicesArt = [Laptop, Database, Smartphone, Cpu];
function Out({ href, children, primary = false }) {
  return (
    <a
      className={primary ? "vv-action" : "vv-link"}
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
      <ArrowUpRight />
    </a>
  );
}
export default function FounderStory() {
  return (
    <main className="vv-page" id="studio-top">
      <div className="vv-bar">
        <a href="/#vovalyx">
          <ArrowLeft size={17} /> Varshith V
        </a>
        <div role="navigation" aria-label="Studio">
          <a href="#founders">Founders</a>
          <a href="#products">Products</a>
          <a href="#solutions">Solutions</a>
          <a href="#careers">Careers</a>
        </div>
        <Camera />
      </div>
      <section className="vv-hq" aria-labelledby="vv-title">
        <div className="vv-room" aria-hidden="true" />
        <div className="vv-executive">
          <img
            src="/walk-pose.webp"
            width="640"
            height="1600"
            alt="Varshith V"
          />
        </div>
        <div className="vv-opening">
          <small>Independent technology studio · Mysuru, India</small>
          <h1 id="vv-title">
            <img src="/vovalyx.svg" alt="Vovalyx" width="15205" height="1446" />
            Engineer your <em>vision.</em>
          </h1>
          <p>
            I’m Varshith V, one of six co-founders of Vovalyx. We build custom
            software, products and systems around the way institutions and
            businesses work.
          </p>
          <div className="vv-actions">
            <a className="vv-action" href="#founders">
              Meet the team <ArrowDown />
            </a>
            <Out href={studio}>Visit Vovalyx.in</Out>
          </div>
        </div>
        <div className="vv-credit">
          <b>Varshith V</b>
          <span>Co-founder & CTO</span>
        </div>
        <div className="vv-doors" aria-hidden="true">
          <i />
          <i />
          <img src="/vovalyx.svg" alt="" />
        </div>
      </section>
      <section className="vv-section vv-roles" data-reveal>
        <div className="vv-intro">
          <div>
            <small>Co-founder</small>
            <h2>
              My role<span>.</span>
            </h2>
          </div>
          <p>
            As CTO and full-stack developer, I work on the technical direction
            of the studio and write the code behind our products.
          </p>
        </div>
        <div className="vv-three">
          {pillars.map(([tag, title, description], i) => {
            const Icon = [Layers3, Code2, Workflow][i];
            return (
              <article key={tag}>
                <Icon />
                <small>{tag}</small>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className="vv-section" id="founders" data-reveal>
        <div className="vv-intro">
          <div>
            <small>Six people, one standard</small>
            <h2>
              The founding team<span>.</span>
            </h2>
          </div>
          <p>
            Everyone on the founding team writes code. Our platforms run in
            production every day.
          </p>
        </div>
        <Team />
      </section>
      <section className="vv-board" data-reveal>
        <div className="vv-room-frame" aria-hidden="true">
          <div className="vv-boardroom">
            <img src="/vovalyx.svg" width="15205" height="1446" alt="" />
          </div>
        </div>
        <div className="vv-section">
          <small>Why we started</small>
          <h2>
            Built around
            <br />
            real work<span>.</span>
          </h2>
          <p>
            Off-the-shelf tools often force teams to change their routines. We
            started Vovalyx to connect the spreadsheets, forms and manual steps
            they already rely on.
          </p>
          <p>
            From our base in Mysuru, India, we build for teams wherever they
            work.
          </p>
          <Out href={brief} primary>
            Start a project
          </Out>
        </div>
        <dl>
          {stats.map(([val, title]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{val}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="vv-section" data-reveal>
        <small>Engineering services</small>
        <h2>
          What we build<span>.</span>
        </h2>
        <div className="vv-services" data-reveal>
          {services.map(([name, desc], i) => {
            const Icon = servicesArt[i];
            return (
              <article key={name}>
                <div className="vv-machine" aria-hidden="true">
                  <div>
                    {[0, 1, 2].map((j) => (
                      <i key={j} style={{ "--layer": j }} />
                    ))}
                    <Icon />
                  </div>
                </div>
                <small>{serial(i)}</small>
                <h3>{name}</h3>
                <p>{desc}</p>
              </article>
            );
          })}
        </div>
        <div className="vv-method" data-reveal>
          <small>From the first call to production</small>
          <h2>
            How we work<span>.</span>
          </h2>
          <Process />
        </div>
      </section>
      <Exhibit />
      <City />
      <section id="careers" className="vv-section vv-hiring" data-reveal>
        <div className="vv-lift" aria-hidden="true">
          <i />
          <i />
        </div>
        <div className="vv-intro">
          <div>
            <small>Open roles · Remote across India</small>
            <h2>
              Vovalyx is hiring<span>.</span>
            </h2>
          </div>
          <Out href={careers} primary>
            See open roles
          </Out>
        </div>
        <p>
          Engineering, design and internships. Work directly with the founders
          and ship to production. No whiteboard puzzles.
        </p>
        <div className="vv-three">
          {principles.map(([title, desc], i) => (
            <article key={title}>
              <small>{serial(i)}</small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="vv-section vv-end">
        <small>Get in touch</small>
        <h2>
          Let’s build something<span>.</span>
        </h2>
        <div className="vv-actions">
          <a href="/#contact" className="vv-action">
            Contact Varshith <ArrowUpRight />
          </a>
          <Out href={brief}>Start a project with Vovalyx</Out>
        </div>
        <div className="vv-strip">
          <a href="/#projects" className="vv-link">
            <ArrowLeft /> Back to my projects
          </a>
          <a href="#studio-top" className="vv-link">
            Back to top <ArrowUp />
          </a>
        </div>
      </footer>
    </main>
  );
}
