import { useId } from "react";

export default function Gauge({ percent }: { percent: number }) {
  const id = useId().replace(/:/g, "");
  const value = Math.max(0, Number.isFinite(percent) ? percent : 0);
  const fill = Math.min(100, value);
  const label = Math.round(value).toLocaleString("en-US");
  const paint = (name: string) => "url(#" + id + name + ")";
  const point = (index: number, radius: number) => {
    const theta = ((140 + 2.6 * index) * Math.PI) / 180;
    return {
      x: 160 + radius * Math.cos(theta),
      y: 160 + radius * Math.sin(theta),
    };
  };
  return (
    <svg
      viewBox="0 0 320 320"
      width="100%"
      height="100%"
      role="img"
      aria-label={label + "% of weekly goal"}
      style={{ display: "block", fontFamily: "inherit" }}
    >
      <defs>
        <linearGradient id={id + "steel"} x1="0" y1="0" x2=".35" y2="1">
          <stop stopColor="#777a7e" />
          <stop offset=".14" stopColor="#36393e" />
          <stop offset=".53" stopColor="#131518" />
          <stop offset=".85" stopColor="#393b40" />
          <stop offset="1" stopColor="#101114" />
        </linearGradient>
        <radialGradient id={id + "face"} cx=".45" cy=".28" r=".74">
          <stop stopColor="#303236" />
          <stop offset=".66" stopColor="#1b1d20" />
          <stop offset=".94" stopColor="#111214" />
          <stop offset="1" stopColor="#090a0c" />
        </radialGradient>
        <linearGradient id={id + "fire"} x2="1" y2=".28">
          <stop stopColor="#ff3922" />
          <stop offset=".5" stopColor="#ff6430" />
          <stop offset="1" stopColor="#ff391e" />
        </linearGradient>
        <filter id={id + "glow"} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <mask id={id + "dashes"}>
          <circle
            cx="160"
            cy="160"
            r="126"
            fill="none"
            stroke="white"
            strokeWidth="15"
            transform="rotate(140 160 160)"
            pathLength={360}
            strokeDasharray="4.3 .9"
          />
        </mask>
      </defs>
      <circle
        cx="160"
        cy="160"
        r="158"
        fill={paint("steel")}
        stroke="#090a0b"
      />
      {[155, 153, 151, 149].map((r) => (
        <circle
          key={r}
          cx="160"
          cy="160"
          r={r}
          fill="none"
          stroke="#000"
          opacity=".35"
          strokeWidth=".7"
        />
      ))}
      <circle
        cx="160"
        cy="160"
        r="147"
        fill={paint("face")}
        stroke="#090a0c"
        strokeWidth="3"
      />
      <circle
        cx="160"
        cy="160"
        r="143"
        fill="none"
        stroke="#ffffff"
        opacity=".09"
      />
      <g transform="rotate(140 160 160)" fill="none" strokeWidth="14">
        <circle
          cx="160"
          cy="160"
          r="126"
          pathLength={360}
          stroke="#ff491e"
          filter={paint("glow")}
          opacity=".52"
          strokeDasharray="260 360"
          strokeDashoffset={260 - fill * 2.6}
          className="weekly-needle"
        />
      </g>
      <g mask={paint("dashes")} fill="none" strokeWidth="15">
        <circle
          cx="160"
          cy="160"
          r="126"
          pathLength={360}
          stroke="#3f4145"
          transform="rotate(140 160 160)"
          strokeDasharray="260 360"
        />
        <circle
          cx="160"
          cy="160"
          r="126"
          pathLength={360}
          stroke={paint("fire")}
          transform="rotate(140 160 160)"
          strokeDasharray="260 360"
          strokeDashoffset={260 - fill * 2.6}
          className="weekly-needle"
        />
      </g>
      {Array.from({ length: 101 }, (_, i) => {
        const major = i % 25 === 0;
        const medium = i % 5 === 0;
        const a = point(i, 114);
        const b = point(i, major ? 101 : medium ? 105 : 110);
        return (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={major ? "#fff" : medium ? "#c1c3c7" : "#777980"}
            strokeWidth={major ? 1.8 : medium ? 1.2 : 0.7}
          />
        );
      })}
      <g textAnchor="middle" fill="#d7d8db" fontSize="12" fontWeight="600">
        {[0, 25, 50, 75, 100].map((n) => (
          <text key={n} {...point(n, 87)} dy="4">
            {n}
          </text>
        ))}
      </g>
      <g textAnchor="middle">
        <text
          x="157"
          y="179"
          fill="#fff"
          fontStyle="italic"
          fontWeight="900"
          letterSpacing="-3"
          fontSize={Math.min(68, 242 / (label.length + 1))}
        >
          {label}
          <tspan fontSize=".52em" dx="3">
            %
          </tspan>
        </text>
        <text
          x="161"
          y="202"
          fill="#b9babd"
          fontSize="10"
          fontWeight="700"
          letterSpacing="2"
        >
          WEEKLY GOAL
        </text>
      </g>
      <path
        fill="#ff5228"
        d="M145 264h7l-6 12h-7zm11 0h7l-6 12h-7zm11 0h7l-6 12h-7z"
      />
      <style>{`@media (prefers-reduced-motion: no-preference) { .weekly-needle { transition: stroke-dashoffset .72s cubic-bezier(.19,.85,.3,1); } }`}</style>
    </svg>
  );
}
