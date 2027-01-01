export function ToolArt() {
  return (
    <svg
      className="tool-art"
      viewBox="0 0 540 290"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sheet-mint" x2="1" y2="1">
          <stop stopColor="#c3ffdc" />
          <stop offset=".55" stopColor="#67f0d7" />
          <stop offset="1" stopColor="#58c5ff" />
        </linearGradient>
        <linearGradient id="sheet-purple" x2="1" y2="1">
          <stop stopColor="#eac9ff" />
          <stop offset="1" stopColor="#8463ff" />
        </linearGradient>
        <pattern
          id="art-grid"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.3" fill="#17445e" opacity=".3" />
        </pattern>
      </defs>
      <g className="draw-stack">
        <rect
          x="118"
          y="56"
          width="314"
          height="177"
          rx="27"
          fill="#ffa777"
          transform="rotate(13 275 145)"
        />
        <rect
          x="111"
          y="56"
          width="314"
          height="177"
          rx="27"
          fill="url(#sheet-purple)"
          transform="rotate(4 268 145)"
        />
        <g transform="rotate(-8 255 133)">
          <rect x="98" y="43" width="314" height="183" rx="27" fill="#217470" />
          <rect
            x="98"
            y="39"
            width="314"
            height="182"
            rx="27"
            fill="url(#sheet-mint)"
            stroke="#d3fff8"
            strokeWidth="2"
          />
          <rect
            x="99"
            y="40"
            width="312"
            height="180"
            rx="26"
            fill="url(#art-grid)"
          />
          <path d="M99 74H411" stroke="#193348" opacity=".25" />
          {[120, 133, 146].map((x) => (
            <circle key={x} cx={x} cy="57" r="4" fill="#153940" />
          ))}
          <path
            d="M135 183C185 51 316 239 371 99"
            stroke="#162440"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M160 117 135 183M371 99 343.5 169"
            stroke="#162440"
            strokeWidth="1.6"
          />
          <g stroke="#162440" strokeWidth="2.5" fill="white">
            <circle cx="160" cy="117" r="5" />
            <circle cx="343.5" cy="169" r="5" />
            <rect x="128" y="176" width="14" height="14" rx="2" />
            <rect x="364" y="92" width="14" height="14" rx="2" />
          </g>
          <path
            className="curve-trace"
            d="M135 183C185 51 316 239 371 99"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="36 420"
          />
        </g>
      </g>
      <g
        className="art-pointer"
        stroke="#241541"
        strokeLinejoin="round"
        strokeWidth="5"
      >
        <path
          d="M330 139 413 172 377 185 365 222Z"
          fill="#241541"
          transform="translate(-2 7)"
        />
        <path d="M330 139 413 172 377 185 365 222Z" fill="#fff9eb" />
      </g>
      <path
        className="art-glint"
        d="M460 34Q463 63 488 64Q462 67 460 94Q458 67 432 64Q457 62 460 34"
        fill="#ffbb55"
      />
      <path
        d="M61 145Q62 165 81 166Q62 167 61 188Q59 167 40 166Q60 165 61 145"
        fill="var(--accent)"
      />
    </svg>
  );
}
