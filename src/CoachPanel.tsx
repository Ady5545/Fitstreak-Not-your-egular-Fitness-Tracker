import { useEffect, useRef } from "react";
import { X, Check, Plus, Flame } from "lucide-react";
import { summary, type State } from "./data";
import Buddy from "./Buddy";
import { coach } from "./coach";

export default function Coach({
  data,
  day,
  close,
  log,
}: {
  data: State;
  day: string;
  close: () => void;
  log: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const { active, streak, total } = summary(data, day);
  const hasToday = data.entries.some((entry) => entry.date === day);
  const days = new Set(
    data.entries.filter((entry) => entry.date <= day).map((e) => e.date),
  ).size;
  const xp = days * 10;
  const report = coach(data, day);
  const goals = [1, 3, 5, 7];
  const target = goals.find((t) => active < t);
  return (
    <dialog
      ref={ref}
      className="coach"
      aria-labelledby="coach-title"
      onCancel={close}
    >
      <div className="row coachTop">
        <h2 id="coach-title">Your coach</h2>
        <button className="circle" aria-label="Close coach" onClick={close}>
          <X />
        </button>
      </div>
      <div className="coachIntro">
        <div className="buddy">
          <Buddy happy={hasToday} />
        </div>
        <div>
          <strong>
            {hasToday
              ? "Today counts!"
              : days
                ? "Welcome back!"
                : "Let’s get moving"}
          </strong>
          <p>{report.achievement}</p>
        </div>
      </div>
      <div className="pathBox">
        <div className="row">
          <h3>Last 7 days</h3>
          <span className="streak">
            <Flame size={15} />
            {streak} day streak
          </span>
        </div>
        <div className="path" aria-label="Active day milestones">
          {goals.map((n) => (
            <div
              key={n}
              className={n <= active ? "done" : n === target ? "next" : ""}
              aria-label={
                n +
                " active days " +
                (n <= active ? "achieved" : n === target ? "next" : "remaining")
              }
            >
              <span>{n <= active ? <Check size={19} /> : n}</span>
              {n === 1 ? "1 day" : n + " days"}
            </div>
          ))}
        </div>
        <p>
          {target
            ? target -
              active +
              " more active " +
              (target - active === 1 ? "day" : "days") +
              " to reach the next milestone."
            : "All four milestones reached. Enjoy a break when you need one."}
        </p>
        <div className="level">
          <b>Level {1 + Math.floor(xp / 50)}</b>
          <progress
            aria-label="XP toward next level"
            max="50"
            value={xp % 50}
          />
          <b>{xp} XP</b>
        </div>
        <small>10 XP per active date in your history · 50 XP per level</small>
      </div>
      <article aria-live="polite">
        <h3>{total ? "What stands out" : "Getting started"}</h3>
        <p>{report.insight}</p>
        <h3>Try this next</h3>
        <p>{report.suggestion}</p>
      </article>
      <details>
        <summary>How this works</summary>
        <p>
          {report.method} Analysis runs on this device. Your entries stay in
          this browser. Milestones use a rolling week. Editing or deleting logs
          updates XP.
        </p>
      </details>
      <button className="primary" onClick={log}>
        <Plus size={18} />
        Log activity
      </button>
    </dialog>
  );
}
