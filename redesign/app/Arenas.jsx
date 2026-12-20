// Each court shares the same 900 x 440 coordinates with its shot simulation.
import { useId } from "react";

function SunCoast({ id }) {
  const palm = id + "palm";
  return (
    <>
      <defs>
        <linearGradient id={id + "sky"} x2="0%" y2="100%">
          <stop stopColor="#3a206d" />
          <stop offset=".35" stopColor="#c94671" />
          <stop offset=".72" stopColor="#ff9352" />
          <stop offset="1" stopColor="#ffdb7d" />
        </linearGradient>
        <linearGradient id={id + "sea"} x2="0%" y2="100%">
          <stop stopColor="#66276c" />
          <stop offset=".35" stopColor="#d14f7d" />
          <stop offset="1" stopColor="#ffac68" />
        </linearGradient>
        <linearGradient id={id + "sand"} x2="0%" y2="100%">
          <stop stopColor="#ffa660" />
          <stop offset=".66" stopColor="#d64e4a" />
          <stop offset="1" stopColor="#601b44" />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#fff9be" />
          <stop offset=".38" stopColor="#ffcf61" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff9343" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id + "mesh"}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 12V0H12" stroke="#481734" strokeWidth="2" fill="none" />
        </pattern>
        <g id={palm} fill="#281039">
          <path d="M-9 225Q28 87 0 0Q42 89 10 225Z" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              transform={
                "rotate(" +
                [-50, -20, 10, 42, -50, -15, 24][i] +
                ") scale(" +
                (i > 3 ? -1 : 1) +
                " 1)"
              }
              d="M0 0Q86 -51 126 51L98 28L106 43L78 15L81 27L58 10L58 22L40 9L38 17Z"
            />
          ))}
        </g>
      </defs>
      <rect width="900" height="258" fill={"url(#" + id + "sky)"} />
      <circle cx="614" cy="222" r="234" fill={"url(#" + id + "glow)"} />
      <circle cx="614" cy="222" r="75" fill="#fff1a0" />
      <path
        d="M0 90L225 96 73 98ZM530 132L782 124 680 132ZM265 186L705 194 446 196ZM900 204L514 217 764 218Z"
        fill="#ffd489"
        opacity=".44"
      />
      <path
        d="M0 259V152L105 206 174 177 230 219 310 207 416 251 490 238 545 258 680 238 762 205 900 171V260Z"
        fill="#aa385c"
      />
      <path
        d="M0 260V172L109 218 156 200 269 243 325 239 376 259 697 259 789 225 847 226 900 200V261Z"
        fill="#6a295b"
      />
      <rect y="256" width="900" height="80" fill={"url(#" + id + "sea)"} />
      <g className="sea-sparkle" stroke="#ffdf91" strokeLinecap="round">
        {Array.from({ length: 50 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              (615 + Math.cos(i * 5) * 80 - 50) +
              " " +
              (256 + i * 1.38) +
              "h" +
              (18 + ((i * 37) % 104))
            }
            strokeWidth={(i % 3) + 1}
          />
        ))}
        {Array.from({ length: 48 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              ((i * 113) % 900) +
              " " +
              (256 + ((i * 23) % 66)) +
              "h" +
              ((i * 11) % 74)
            }
          />
        ))}
      </g>
      <g stroke="#391836" strokeWidth="2" fill="none" className="coast-birds">
        <path d="M225 109q10 -4 17 5q5 -12 16 -12M257 127q7 -4 14 2q4 -9 12 -8M255 91q6 -2 10 2q4 -7 9 -7" />
      </g>
      <use
        href={"#" + palm}
        transform="translate(71 94) rotate(13) scale(1.19)"
      />
      <use
        href={"#" + palm}
        transform="translate(119 195) rotate(18) scale(.65)"
      />
      <use
        href={"#" + palm}
        transform="translate(839 132) rotate(-21) scale(-1 1)"
      />
      <use
        href={"#" + palm}
        transform="translate(773 223) rotate(-24) scale(-.63 .61)"
      />
      <path
        d="M0 292L41 291 55 282 103 302 127 291 189 317 141 330H0ZM900 283L862 292 836 279 792 304 754 298 685 325H900Z"
        fill="#291038"
      />
      <path
        d="M0 313Q270 335 510 321T900 312V440H0Z"
        fill={"url(#" + id + "sand)"}
      />
      <path
        d="M106 337H791L871 397H26Z"
        fill="#ff9750"
        stroke="#ffe8b4"
        strokeWidth="4"
      />
      <path d="M450 337V397" stroke="#fff1c7" strokeWidth="3" />
      <path d="M399 420L446 386H458L438 420Z" fill="#5c1c37" opacity=".54" />
      <path d="M440 206H459V290H440Z" fill={"url(#" + id + "mesh)"} />
      <path d="M441 337V189M457 390V189" stroke="#391337" strokeWidth="9" />
      <path
        d="M437 204H461M437 287H461M445 193V169M454 193V169"
        stroke="#fff5cf"
        strokeWidth="5"
      />
      <path d="M457 286V389" stroke="#602048" strokeWidth="14" />
      <path d="M457 300V379" stroke="#ff6554" strokeWidth="5" />
    </>
  );
}

function Stadium({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={id + "field"} x2="0%" y2="100%">
          <stop stopColor="#167598" />
          <stop offset=".52" stopColor="#144477" />
          <stop offset="1" stopColor="#080e2e" />
        </linearGradient>
        <radialGradient id={id + "beam"}>
          <stop stopColor="#baffff" />
          <stop offset=".21" stopColor="#47e6ff" stopOpacity=".5" />
          <stop offset="1" stopColor="#295eff" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id + "net"}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 14V0H14"
            stroke="#b0efff"
            strokeOpacity=".48"
            strokeWidth="1.5"
            fill="none"
          />
        </pattern>
        <pattern
          id={id + "crowd"}
          width="77"
          height="33"
          patternUnits="userSpaceOnUse"
        >
          {Array.from({ length: 22 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 29) % 77}
              cy={(i * 19) % 33}
              r={1 + (i % 2)}
              fill={
                ["#e3fcff", "#6083dc", "#ff5776", "#2859ab", "#387598"][i % 5]
              }
            />
          ))}
        </pattern>
      </defs>
      <rect width="900" height="440" fill="#050b25" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(900) scale(-1 1)" : ""}>
          <path d="M20 50L380 430H750L106 72Z" fill="#42eaff" opacity=".07" />
          <circle cx="75" cy="62" r="199" fill={"url(#" + id + "beam)"} />
          <g transform="translate(23 32) rotate(12)" fill="#eaffff">
            {Array.from({ length: 27 }, (_, j) => (
              <rect
                key={j}
                x={(j % 9) * 13}
                y={Math.floor(j / 9) * 12}
                width="10"
                height="9"
                rx="2"
              />
            ))}
          </g>
        </g>
      ))}
      <path
        d="M0 89Q450 232 900 89V290H0Z"
        fill={"url(#" + id + "crowd)"}
        opacity=".8"
      />
      <path
        d="M0 93Q450 227 900 93M0 162Q450 251 900 162M0 235H900"
        stroke="#68dbff"
        strokeWidth="4"
        fill="none"
      />
      <rect y="241" width="900" height="34" fill="#0f2563" />
      <rect y="273" width="900" height="167" fill={"url(#" + id + "field)"} />
      <path
        d="M0 283H900M0 351Q450 420 900 351"
        stroke="#93eafa"
        strokeWidth="3"
        fill="none"
      />
      <g fill="#51deff" opacity=".08">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              (170 + i * 70) +
              " 275l" +
              (i * 64 - 270) +
              " 165h70L" +
              (202 + i * 70) +
              " 275Z"
            }
          />
        ))}
      </g>
      <path d="M97 305H803L743 258H157Z" fill="#012336" />
      <rect
        x="93"
        y="107"
        width="714"
        height="194"
        fill="#07132d"
        opacity=".86"
      />
      <rect
        x="93"
        y="107"
        width="714"
        height="194"
        fill={"url(#" + id + "net)"}
      />
      <path
        d="M94 302V107H806V302"
        stroke="#1c95ba"
        strokeWidth="23"
        fill="none"
      />
      <path
        d="M94 302V107H806V302"
        stroke="#e9ffff"
        strokeWidth="13"
        fill="none"
      />
      <path
        d="M99 300L148 268H752L801 300M148 268V114M752 268V114"
        stroke="#6bbae3"
        strokeWidth="3"
        fill="none"
      />
    </>
  );
}
function Skyline({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={id + "space"} x2="0%" y2="100%">
          <stop stopColor="#0a072b" />
          <stop offset=".55" stopColor="#472187" />
          <stop offset=".74" stopColor="#fa458f" />
          <stop offset=".75" stopColor="#381051" />
          <stop offset="1" stopColor="#070417" />
        </linearGradient>
        <pattern
          id={id + "stars"}
          width="194"
          height="125"
          patternUnits="userSpaceOnUse"
        >
          {Array.from({ length: 20 }, (_, i) => (
            <rect
              key={i}
              x={(i * 83) % 194}
              y={(i * 47) % 125}
              width={(i % 3) + 1}
              height={(i % 3) + 1}
              fill="#f9baff"
            />
          ))}
        </pattern>
        <pattern
          id={id + "city"}
          width="37"
          height="72"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M4 7H9M12 7H17M22 7H27M5 28H10M5 36H10M5 44H10M21 58H28"
            stroke="#be65ff"
            opacity=".68"
            strokeWidth="3"
          />
        </pattern>
      </defs>
      <rect width="900" height="440" fill={"url(#" + id + "space)"} />
      <rect
        width="900"
        height="310"
        fill={"url(#" + id + "stars)"}
        className="sea-sparkle"
      />
      <path d="M318 329V309A132 132 0 0 1 582 309V329Z" fill="#ff78ac" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x="314"
          width="272"
          y={209 + i * 14}
          height={i + 1}
          fill="#ae357f"
        />
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(900) scale(-1 1)" : ""}>
          <path
            d="M0 310V111H56V147H98V182H130V256H203V196H272V241H298V276H349V245H391V303H450V330H0Z"
            fill="#331854"
          />
          <path
            d="M0 157H59V234H92V188H172V283H231V262H300V307H363V334H0Z"
            fill="#0d0931"
          />
          <path
            d="M0 157H59V234H92V188H172V283H231V262H300V307H363V334H0Z"
            fill={"url(#" + id + "city)"}
          />
        </g>
      ))}
      <path
        d="M0 334H900M0 343H900M0 359H900M0 388H900M0 430H900"
        stroke="#a359dc"
        strokeWidth="2"
      />
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          d={"M450 296L" + (450 + 148 * (i - 8)) + " 440"}
          stroke="#c875ff"
          strokeWidth="1.5"
          opacity=".67"
        />
      ))}
    </>
  );
}
export function Court({ step }) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const Scene = [null, SunCoast, Stadium, Skyline][step];
  return (
    <svg
      viewBox="0 0 900 440"
      aria-hidden="true"
      className="court-art"
      preserveAspectRatio="none"
    >
      <Scene id={id} />
    </svg>
  );
}
