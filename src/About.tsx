import { ArrowUpRight, CodeXml } from "lucide-react";
import "./about.css";

const portfolio = "https://aadyant-portfolio.vercel.app";
const projects = [
  [
    "AdmissionPitara",
    "Compare schools side by side.",
    "https://www.admissionpitara.com/",
  ],
  [
    "ADVIS-NCSC",
    "Explore 3D models of molecules.",
    portfolio + "/work#advis-ncsc",
  ],
  [
    "ADVIS",
    "A voice assistant for project notes.",
    "https://advis-5545.vercel.app/",
  ],
];

function Sketch({ index }: { index: number }) {
  if (index === 1)
    return (
      <svg viewBox="0 0 60 44" aria-hidden="true" className="abAtom">
        {[0, 60, 120].map((a) => (
          <ellipse
            key={a}
            cx="30"
            cy="22"
            rx="20"
            ry="7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            transform={"rotate(" + a + " 30 22)"}
          />
        ))}
        <circle cx="30" cy="22" r="3" fill="currentColor" />
      </svg>
    );
  const bars =
    index === 0
      ? [18, 29, 23, 37]
      : [6, 16, 26, 13, 34, 41, 19, 30, 12, 23, 10, 5];
  return (
    <svg viewBox="0 0 60 44" aria-hidden="true">
      {bars.map((height, i) => (
        <rect
          key={i}
          className={index === 0 ? "abBar" : "abWave"}
          style={{ animationDelay: i * 0.075 + "s" }}
          x={index === 0 ? 6 + 12 * i : 1 + 5 * i}
          y={index === 0 ? 41 - height : 22 - height / 2}
          width={index === 0 ? 9 : 3}
          height={height}
          rx="1.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export default function About() {
  return (
    <div className="abPage">
      <section className="abProfile" aria-labelledby="abName">
        <div className="abCopy">
          <div className="abLabel">Behind FitStreak</div>
          <h2 id="abName">
            Aadyant Bansal<span>.</span>
          </h2>
          <p>
            I build software around questions I can test. How much movement
            fits between classes, tuition and screen time?
          </p>
          <p>
            That’s why I built FitStreak. Dash suggests your next move from
            your logs, right in your browser.
          </p>
          <div className="abLinks">
            <a
              href="https://github.com/Ady5545"
              target="_blank"
              rel="noopener noreferrer"
            >
              <CodeXml size={18} />
              GitHub · @Ady5545
              <ArrowUpRight size={16} />
            </a>
            <a href={portfolio} target="_blank" rel="noopener noreferrer">
              Portfolio
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <a
          className="abKey"
          href={portfolio + "/about"}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="More about Aadyant on his portfolio"
        >
          <img src="/about/base.webp" width="800" height="660" alt="" />
          <img
            className="abCap"
            src="/about/cap.webp"
            width="800"
            height="660"
            alt=""
          />
        </a>
      </section>
      <div className="abIndex">
        <h2>Selected work</h2>
        <a
          href={portfolio + "/experiments"}
          target="_blank"
          rel="noopener noreferrer"
        >
          Experiments <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="abProjects">
        {projects.map(([title, copy, href], index) => (
          <a key={title} href={href} target="_blank" rel="noopener noreferrer">
            <div className="abSketch">
              <Sketch index={index} />
            </div>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
            <ArrowUpRight size={19} />
          </a>
        ))}
      </div>
    </div>
  );
}
