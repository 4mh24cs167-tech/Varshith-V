export default function Wordmark({ small = false }) {
  return (
    <svg viewBox="0 0 489 122" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <path
          id={small ? "small-cap" : "vv-cap"}
          d="M0 1H23L32 89L41 1H64L46 121H18Z"
        />
        <g id={small ? "mini" : "nameform"} fillRule="evenodd">
          <g
            className={small ? "" : "first-half"}
            transform={small ? "scale(1)" : "scale(.93 1)"}
          >
            <use href={small ? "#small-cap" : "#vv-cap"} />
            <path
              transform="translate(57)"
              d="M0 121L18 1H49L67 121H44L42 99H25L23 121ZM27 80H40L33.5 25Z"
            />
            <path
              transform="translate(129)"
              d="M0 1H34Q58 1 58 24V47Q58 61 46 65Q58 69 58 82V110Q58 118 60 121H36Q35 117 35 109V83Q35 75 28 75H23V121H0ZM23 21V55H29Q35 55 35 48V28Q35 21 29 21Z"
            />
            <path
              transform="translate(194)"
              d="M58 39H36V26Q36 19 30 19Q24 19 24 26V31C24 49 59 56 59 86V96Q59 122 30 122Q1 122 1 96V80H23V96Q23 103 30 103Q36 103 36 96V90C36 72 1 64 1 35V26Q1 0 30 0Q58 0 58 26Z"
            />
          </g>
          <g
            className={small ? "" : "second-half"}
            transform={small ? "translate(0)" : "translate(10 0)"}
          >
            <path
              transform="translate(260)"
              d="M0 1H23V48H36V1H59V121H36V69H23V121H0Z"
            />
            <path d="M327 1H350V121H327Z M356 1H414V22H397V121H374V22H356Z" />
            <path
              transform="translate(420)"
              d="M0 1H23V48H36V1H59V121H36V69H23V121H0Z"
            />
          </g>
        </g>
        {!small && (
          <>
            <linearGradient id="red-ink" x2="0" y2="1">
              <stop stopColor="#ff3c3e" />
              <stop offset=".46" stopColor="#fa242c" />
              <stop offset=".78" stopColor="#df1921" />
              <stop offset="1" stopColor="#ac1018" />
            </linearGradient>
            <radialGradient id="edge-ink" r=".63">
              <stop offset=".58" stopColor="#2c0007" stopOpacity="0" />
              <stop offset="1" stopColor="#290008" stopOpacity=".47" />
            </radialGradient>
            <mask id="letters">
              <use href="#nameform" fill="white" />
            </mask>
            <linearGradient id="glint">
              <stop stopColor="#ffb478" stopOpacity="0" />
              <stop offset=".5" stopColor="#ffc599" stopOpacity=".45" />
              <stop offset=".61" stopColor="#ffdbc7" stopOpacity=".25" />
              <stop offset="1" stopColor="#ff9a61" stopOpacity="0" />
            </linearGradient>
            <filter id="paper" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                numOctaves="3"
                baseFrequency=".68 .81"
                seed="4"
                stitchTiles="stitch"
              />
              <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 0 0 0 -4.65" />
            </filter>
            <pattern
              id="flecks"
              width="489"
              height="122"
              patternUnits="userSpaceOnUse"
            >
              <rect width="489" height="122" filter="url(#paper)" />
            </pattern>
          </>
        )}
      </defs>
      <use
        href={small ? "#mini" : "#nameform"}
        fill={small ? "currentColor" : "url(#red-ink)"}
      />
      {!small && (
        <>
          <use href="#nameform" fill="url(#edge-ink)" />
          <g mask="url(#letters)">
            <rect
              className="glint"
              width="126"
              height="122"
              fill="url(#glint)"
            />
          </g>
          <use href="#nameform" fill="url(#flecks)" opacity=".39" />
        </>
      )}
    </svg>
  );
}
