import { useEffect, useState, useRef } from "react";
import { Flame, Check, Footprints, CalendarCheck, Star } from "lucide-react";
import Buddy from "./Buddy";
import { choices, rewards, type Plan } from "./rewards";
import type { Entry } from "./data";
import "./quests.css";
import { Shop, useOutfit } from "./Shop";

const key = "fitstreak:dash:plans";
const seenKey = "fitstreak:dash:seen";
function loadPlans(): Record<string, Plan> {
  const data = JSON.parse(localStorage.getItem(key) ?? "{}");
  if (
    !data ||
    Array.isArray(data) ||
    typeof data !== "object" ||
    Object.values(data).some((v) => !choices.includes(v as Plan))
  )
    throw Error();
  return data;
}

export default function Quests({
  outfit,
  entries,
  day,
  streak,
  log,
}: {
  outfit: ReturnType<typeof useOutfit>;
  entries: Entry[];
  day: string;
  streak: number;
  log: () => void;
}) {
  const [plans, setPlans] = useState<Record<string, Plan>>(() => {
    try {
      return loadPlans();
    } catch {
      return {};
    }
  });
  const [error, setError] = useState(false);
  const [party, celebrate] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const plan = plans[day];
  const prior =
    plans[new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10)];
  const done = entries.some((e) => e.date === day);
  const score = rewards(
    entries.map((e) => e.date),
    plans,
    day,
  );
  const { xp, level, best, bonus, todayBonus } = score;
  const count = Number(done) + Number(!!plan);
  useEffect(() => {
    function sync() {
      try {
        setPlans(loadPlans());
        setError(false);
      } catch {
        setError(true);
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function choose(value: Plan) {
    try {
      const next = { ...loadPlans(), [day]: value };
      localStorage.setItem(key, JSON.stringify(next));
      setPlans(next);
      setError(false);
    } catch {
      setError(true);
    }
  }
  useEffect(() => {
    try {
      const seen = JSON.parse(localStorage.getItem(seenKey) ?? "{}");
      const same = seen.day === day;
      const high = Math.max(seen.level || 1, level);
      const newRun = done && (!same || !seen.done);
      const cleared = count === 2 && (!same || !seen.cleared);
      localStorage.setItem(
        seenKey,
        JSON.stringify({
          level: high,
          day,
          done: done || (same && seen.done),
          cleared: count === 2 || (same && seen.cleared),
        }),
      );
      const title =
        level > (seen.level || 1)
          ? "Level " + level + " unlocked!"
          : newRun && streak > 1
            ? streak + " days in a row!"
            : cleared
              ? "Both quests complete!"
              : newRun
                ? "First steps logged!"
                : "";
      if (title) {
        celebrate(title);
        const dialog = ref.current?.closest("dialog");
        if (dialog) dialog.scrollTop = 0;
      }
    } catch {
      setError(true);
    }
  }, [day, level, done, count, streak]);
  useEffect(() => {
    if (party) {
      const id = setTimeout(() => celebrate(""), 4200);
      return () => clearTimeout(id);
    }
  }, [party]);
  return (
    <div className="quests" ref={ref}>
      <div className={"dashBanner " + (party ? "celebrating" : "")} key={party}>
        {party && (
          <div className="sprinkles" aria-hidden="true">
            {Array.from({ length: 22 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: (i % 6) * 0.065 + "s",
                  background: ["#f84648", "#ffb633", "#7f7bef", "#49a897"][
                    i % 4
                  ],
                }}
              />
            ))}
          </div>
        )}
        <div className="buddy">
          <Buddy
            happy={done || !!party}
            skin={outfit.skin}
            gear={outfit.gear}
          />
        </div>
        <div>
          <strong role="status">
            {party ||
              (count === 2
                ? "All set for today!"
                : done
                  ? "One quest to go!"
                  : plan
                    ? "Tomorrow’s sorted!"
                    : "Ready for today?")}
          </strong>
          <p>
            {done
              ? todayBonus
                ? "You earned " +
                  todayBonus +
                  " bonus XP for keeping your streak going."
                : "You earned 10 XP for moving today."
              : "Go at your own pace. Rest days count as a plan, too."}
          </p>
        </div>
      </div>
      <div className="dashScore">
        <div className="row">
          <span className="dashFire" key={streak}>
            <Flame size={20} fill="currentColor" />
            {streak} day streak
          </span>
          <span>
            Best · {best} {best === 1 ? "day" : "days"}
          </span>
        </div>
        <div className="level">
          <b>Level {level}</b>
          <progress
            aria-label="XP toward next level"
            value={xp % 50}
            max={50}
          />
          <b>{xp} XP</b>
        </div>
        <small>
          {50 - (xp % 50)} XP to level {level + 1} · {bonus} streak XP earned
        </small>
      </div>
      <Shop xp={xp} outfit={outfit} />
      <div className="row questTitle">
        <h3>Daily quests</h3>
        <span>{count} / 2 complete</span>
      </div>
      <div className="questLine">
        <Footprints size={19} />
        <b>Log movement today</b>
        {done ? (
          <span>
            <Check />
            10 XP
          </span>
        ) : (
          <button onClick={log}>Log +10 XP</button>
        )}
      </div>
      <div className="questLine">
        <CalendarCheck size={19} />
        <b>Plan tomorrow</b>
        <span>
          {plan ? <Check /> : <Star />}
          {plan ? "5 XP" : "+5 XP"}
        </span>
      </div>
      <div role="group" aria-label="Tomorrow’s plan" className="plans">
        {choices.map((choice) => (
          <button
            key={choice}
            aria-pressed={plan === choice}
            onClick={() => choose(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      {prior && (
        <p>
          Yesterday you picked {prior.toLowerCase()} for today. Adjust as you
          like.
        </p>
      )}
      {error && (
        <p role="alert">
          Can’t save quest progress. Check your browser storage.
        </p>
      )}
    </div>
  );
}
