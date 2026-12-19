import type { useOutfit } from "./Shop";
import { useEffect, useRef } from "react";
import { X, Check, Plus } from "lucide-react";
import { summary, type State } from "./data";
import Quests from "./Quests";
import { coach } from "./coach";

export default function Coach({
  outfit,
  data,
  day,
  close,
  log,
}: {
  outfit: ReturnType<typeof useOutfit>;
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
        <h2 id="coach-title">Dash · Your coach</h2>
        <button className="circle" aria-label="Close coach" onClick={close}>
          <X />
        </button>
      </div>
      <Quests
        outfit={outfit}
        entries={data.entries}
        day={day}
        streak={streak}
        log={log}
      />
      <div className="pathBox">
        <div className="row">
          <h3>Last 7 days</h3>
          <span className="streak">
            <Check size={15} />
            {active} of 7 active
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
          this browser. Milestones use a rolling week. Earn 10 XP per active
          date and 5 XP per daily plan. Consecutive days add 5 bonus XP each
          from day two, or 15 on every seventh day. Every 50 XP earns a level.
          Editing or deleting logs updates XP.
        </p>
      </details>
      <button className="primary" onClick={log}>
        <Plus size={18} />
        Log activity
      </button>
    </dialog>
  );
}
