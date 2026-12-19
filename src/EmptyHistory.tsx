import {
  Bike,
  Footprints,
  PersonStanding,
  CircleDot,
  Flower2,
  Activity,
  ChevronRight,
} from "lucide-react";
import Buddy from "./Buddy";
import "./emptyHistory.css";

const shortcuts = [
  ["Walking", Footprints],
  ["Running", PersonStanding],
  ["Cycling", Bike],
  ["Sports", CircleDot],
  ["Yoga", Flower2],
  ["Other", Activity],
] as const;

export function EmptyHistory({
  skin,
  gear,
  start,
}: {
  skin: number;
  gear: number;
  start: (activity: string) => void;
}) {
  return (
    <section className="panel firstLog">
      <div className="trail">
        <div>
          <h2>Your first activity starts here</h2>
          <p>
            Log a session to see your minutes and how you felt afterward. Your
            newest activity will appear first.
          </p>
        </div>
        <div className="trailArt" aria-hidden="true">
          <svg viewBox="0 0 400 180">
            <circle cx="301" cy="79" r="59" fill="#ffd897" />
            <path
              fill="#485261"
              d="M0 127L96 57l45 42 73-78 86 78 100-65v146H0Z"
            />
            <path fill="#788697" d="m214 21-27 29 20-9 16 10 3-8 18 5Z" />
            <path fill="#303947" d="M0 95l85 23 90-43 82 54 143-48v99H0Z" />
            <path
              d="M0 167Q50 101 139 139T350 99"
              stroke="#1b2028"
              strokeWidth="32"
              fill="none"
            />
            <path
              d="M0 167Q50 101 139 139T350 99"
              stroke="#ffe7bd"
              strokeWidth="3"
              strokeDasharray="8 9"
              fill="none"
            />
            <path stroke="#fff" strokeWidth="4" d="M350 100V44" />
            <path fill="#fa4247" d="M352 44h42l-9 13 9 12h-42Z" />
          </svg>
          <div>
            <Buddy happy skin={skin} gear={gear} />
          </div>
        </div>
      </div>
      <h3>What did you do?</h3>
      <div className="firstChoices">
        {shortcuts.map(([name, Icon]) => (
          <button key={name} onClick={() => start(name)}>
            <Icon />
            {name}
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
    </section>
  );
}
