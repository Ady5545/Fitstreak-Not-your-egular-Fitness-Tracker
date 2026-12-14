import { lazy, Suspense, useState } from "react";
import {
  dashboard,
  formatMinutes,
  inactivityAlerts,
  type Session,
} from "./domain";
import "./Dashboard.css";
import { Progress } from "./ui";

const AnimatedNumber = lazy(() =>
  import("./AnimatedNumber").then((module) => ({
    default: module.AnimatedNumber,
  })),
);

type Props = {
  sessions: Session[];
  goalMinutes: number | null;
  onSaveGoal: (minutes: number) => void;
  today: string;
};

export default function Dashboard({
  sessions,
  goalMinutes,
  onSaveGoal,
  today,
}: Props) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(
    goalMinutes ? String(goalMinutes / 60) : "",
  );
  const [goalError, setGoalError] = useState("");
  const stats = dashboard({ version: 1, sessions, goalMinutes }, today);
  const overdue = inactivityAlerts(sessions, today);
  const maximum = Math.max(1, ...stats.subjects.map((item) => item.minutes));

  function saveGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hours = Number(goalInput);
    if (
      !goalInput.trim() ||
      !Number.isFinite(hours) ||
      hours <= 0 ||
      hours > 168 ||
      !/^\d+(?:\.\d)?$/.test(goalInput.trim())
    ) {
      setGoalError(
        "Enter a goal from 0.1 to 168 hours, with at most one decimal place.",
      );
      return;
    }
    onSaveGoal(Math.round(hours * 60));
    setGoalError("");
    setEditingGoal(false);
  }

  return (
    <section className="study-dashboard" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <div>
          <h2 id="dashboard-title">Study overview</h2>
          <p>Today and the previous six days</p>
        </div>
      </div>

      <div className="dashboard-metrics">
        <article className="dashboard-card dashboard-total">
          <p className="dashboard-label">Time studied</p>
          <strong>{formatMinutes(stats.totalMinutes)}</strong>
          <span>
            Across {stats.subjects.length}{" "}
            {stats.subjects.length === 1 ? "subject" : "subjects"}
          </span>
        </article>
        <article className="dashboard-card dashboard-weakest">
          <p className="dashboard-label">Needs attention</p>
          <strong>{stats.weakestSubject?.subject ?? "No sessions yet"}</strong>
          <span>
            {stats.weakestSubject
              ? `Average confidence ${stats.weakestSubject.averageConfidence.toFixed(1)} / 5`
              : "Log a session to find your focus"}
          </span>
        </article>
      </div>

      <article className="dashboard-card dashboard-goal">
        <div className="dashboard-goal-header">
          <div>
            <p className="dashboard-label">Weekly goal</p>
            <strong>
              {goalMinutes
                ? `${formatMinutes(stats.totalMinutes)} of ${formatMinutes(goalMinutes)}`
                : "Set your weekly target"}
            </strong>
          </div>
          <button
            type="button"
            className="dashboard-text-button"
            onClick={() => {
              setGoalInput(goalMinutes ? String(goalMinutes / 60) : "");
              setGoalError("");
              setEditingGoal(!editingGoal);
            }}
          >
            {editingGoal ? "Cancel" : goalMinutes ? "Edit goal" : "Set goal"}
          </button>
        </div>
        {goalMinutes ? (
          <>
            <Progress
              value={stats.progressPercent ?? 0}
              label="Weekly goal progress"
            />
            <p className="dashboard-progress-copy">
              <Suspense fallback={Math.round(stats.progressPercent ?? 0)}>
                <AnimatedNumber
                  value={Math.round(stats.progressPercent ?? 0)}
                />
              </Suspense>
              % complete
            </p>
          </>
        ) : (
          <p>Pick how many hours you want to study in seven days.</p>
        )}
        {editingGoal && (
          <form className="dashboard-goal-form" onSubmit={saveGoal} noValidate>
            <label htmlFor="weekly-goal">Hours per week</label>
            <div>
              <input
                id="weekly-goal"
                type="number"
                min="0.1"
                max="168"
                step="0.1"
                value={goalInput}
                onChange={(event) => setGoalInput(event.target.value)}
                aria-describedby={goalError ? "goal-error" : undefined}
                aria-invalid={Boolean(goalError)}
              />
              <button type="submit">Save goal</button>
            </div>
            {goalError && (
              <p id="goal-error" role="alert">
                {goalError}
              </p>
            )}
          </form>
        )}
      </article>

      <div className="dashboard-lower">
        <article className="dashboard-card dashboard-chart">
          <h3>Time by subject</h3>
          {stats.subjects.length === 0 ? (
            <p>Subject time will appear after your first session.</p>
          ) : (
            <ul>
              {[...stats.subjects]
                .sort((a, b) => b.minutes - a.minutes)
                .map((item) => (
                  <li key={item.subject}>
                    <div className="dashboard-chart-label">
                      <span>{item.subject}</span>
                      <strong>{formatMinutes(item.minutes)}</strong>
                    </div>
                    <div className="dashboard-chart-track" aria-hidden="true">
                      <span
                        style={{ width: `${(item.minutes / maximum) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </article>
        <article className="dashboard-card dashboard-alerts" aria-live="polite">
          <h3>Smart reminders</h3>
          {overdue.length > 0 && (
            <p>
              You haven’t studied {overdue[0].subject} for{" "}
              {overdue[0].daysSince} days. Time to revise it!
            </p>
          )}
          {goalMinutes && stats.remainingMinutes !== null ? (
            <p>
              {stats.remainingMinutes > 0
                ? `You’re ${formatMinutes(stats.remainingMinutes)} short of this week’s target.`
                : "You’ve reached this week’s target. Great work!"}
            </p>
          ) : (
            <p>Set a goal to see your weekly progress reminder.</p>
          )}
          {overdue.length === 0 && sessions.length > 0 && (
            <p>All your studied subjects are up to date.</p>
          )}
        </article>
      </div>
    </section>
  );
}
