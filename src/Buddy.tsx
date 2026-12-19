export default function Buddy({
  happy,
  skin = 0,
  gear = 5,
}: {
  happy: boolean;
  skin?: number;
  gear?: number;
}) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 180 180"
      aria-hidden="true"
      className={"quest-buddy skin-" + skin}
      data-gear={gear}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .quest-buddy .buddy-body {animation:buddy-hop 2.5s ease-in-out infinite}
          .quest-buddy .buddy-wave {transform-origin:126px 97px;animation:buddy-hi 1.15s ease-in-out infinite alternate}
          .quest-buddy .buddy-eyes {transform-origin:90px 90px;animation:buddy-blink 4s ease-in-out infinite}
          [data-motion=reduced] .quest-buddy * {animation:none}
        }
        @keyframes buddy-hop {0%,100% {transform:translateY(3px)}50% {transform:translateY(-4px)}}
        @keyframes buddy-hi {from {transform:rotate(-10deg)}to {transform:rotate(9deg)}}
        @keyframes buddy-blink {0%,45%,49%,100% {transform:scaleY(1)}47% {transform:scaleY(.1)}}
      `}</style>
      <g
        className="buddy-body"
        fill="#fff5db"
        stroke="#221d23"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="buddy-wave">
          <path d="M126 97Q153 96 153 62" fill="none" strokeWidth="7" />
          <path d="M144 61q-12-6-9-13 2-4 10 1-9-17-3-19 5-2 9 11 0-19 6-17 5 0 2 19 8-13 12-9 4 4-5 17 2 11-11 14z" />
          <rect
            x="142"
            y="58"
            width="20"
            height="10"
            rx="5"
            transform="rotate(11 152 63)"
          />
        </g>
        <path d="M55 58Q40 32 57 34q11 1 11 20Z" fill="#ffca50" />
        <path
          d="M41 129q4-21 1-50-2-18 9-28 5-5 16 1 11 7 19-1l9-10q6-7 13 1l10 20q3 8-6 13l14 22q30 4 32 28l-21 12-83-1Z"
          fill="#ff5349"
        />
        <path d="M44 86q12 19 24 24l-10 13H44Z" fill="#ce333f" stroke="none" />
        <path d="M60 62q12 6 22 1" fill="none" stroke="#ffa08b" />
        <path d="M125 99q-15 5-17 29l49-4q-4-24-32-25Z" fill="#ffca50" />
        <path
          d="M98 72l17-7q7-2 8 4 1 4-5 6l-15 5q-7 1-5-8Zm9 13 14-6q6-2 8 4 1 4-5 6l-12 4q-7 1-5-8Z"
          strokeWidth="3"
        />
        <path d="M43 121q25 4 48 3 37 1 63-8 9-2 8 11-1 15-22 20-38 7-95 0-9-1-8-14 0-11 6-12Z" />
        <path d="M40 133q77 11 120-6" fill="none" strokeWidth="3" />
        <path d="M50 93Q21 76 20 110" fill="none" strokeWidth="7" />
        <rect
          x="10"
          y="103"
          width="21"
          height="10"
          rx="5"
          transform="rotate(-12 20 108)"
        />
        <path d="M12 114q-10 11 1 19 8 5 14-1 7 1 8-6 7-6-6-14Z" />
        <path d="M21 134l-2-7m10 4-3-6" strokeWidth="2.5" />
        <g className="buddy-eyes" fill="#221d23">
          {happy ? (
            <path
              d="M58 89q5-13 11 0m14-1q5-13 11 0"
              fill="none"
              strokeWidth="5"
            />
          ) : (
            <>
              <ellipse cx="64" cy="87" rx="3" ry="6" />
              <ellipse cx="89" cy="86" rx="3" ry="6" />
            </>
          )}
        </g>
        <path d="M56 97h6m30-1h6" stroke="#ffae97" strokeWidth="6" />
        {happy ? (
          <path d="M67 97q9 3 19-1-1 14-10 13-7-1-9-12Z" fill="#221d23" />
        ) : (
          <path d="M70 98q7 9 14-1" fill="none" />
        )}
        {gear === 6 && (
          <g fill="#202437" strokeWidth="3">
            <path d="M46 80h57M50 80h23v7q-1 14-16 6-6-3-7-13Zm29 0h23q0 17-15 14-8-1-8-14Z" />
            <path d="m56 88 5-5m25 5 5-5" stroke="#91e9ff" />
          </g>
        )}
        {gear === 7 && (
          <g fill="#ffdd54">
            <path d="M43 59q31 10 67-12l5 11Q82 81 40 70Z" />
            <path d="m43 62-20-11 4 13-12 11 26-6Z" />
            <path d="M53 66q20 3 49-10" stroke="white" strokeWidth="3" />
          </g>
        )}
        {gear === 8 && (
          <g fill="#a794ff">
            <path
              d="M37 82Q33 15 82 25q31 3 32 42"
              fill="none"
              strokeWidth="12"
            />
            <path
              d="M37 82Q33 15 82 25q31 3 32 42"
              fill="none"
              stroke="#bdaaff"
              strokeWidth="5"
            />
            <rect x="29" y="70" width="19" height="31" rx="8" />
            <rect x="105" y="63" width="16" height="28" rx="7" />
          </g>
        )}
        {gear === 9 && (
          <g transform="rotate(-9 76 40)" fill="#ffcf40">
            <path d="M52 49 43 16l19 12L76 6l14 22 20-12-10 33Z" />
            <path d="M53 41h46" stroke="#f18a27" />
            <path d="m76 21 6 8-6 7-6-7Z" fill="#f54a5b" strokeWidth="2" />
          </g>
        )}
        {happy && (
          <path
            d="M31 31l3 10 10 3-10 3-3 10-3-10-10-3 10-3Zm88-17 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"
            fill="#ffcf54"
            strokeWidth="2.5"
          />
        )}
      </g>
    </svg>
  );
}
