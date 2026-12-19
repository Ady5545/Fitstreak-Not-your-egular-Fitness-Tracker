import { Timer } from "./Timer";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  Bike,
  CircleDot,
  Footprints,
  PersonStanding,
  Pencil,
  Trash2,
  X,
  Zap,
  Flower2,
} from "lucide-react";
import { today, type Entry, type Action } from "./data";
import "./records.css";

const activities = {
  Walking: Footprints,
  Running: PersonStanding,
  Cycling: Bike,
  Sports: CircleDot,
  Yoga: Flower2,
  Other: Activity,
};
const names = Object.keys(activities);
const dateLabel = (date: string) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

type EditorProps = {
  mode: "log" | "goal" | "delete";
  entry?: Entry;
  preset?: string;
  goal: number | null;
  close: () => void;
  submit: (action: Action) => Promise<void>;
};

export function Editor({
  mode,
  preset,
  entry,
  goal,
  close,
  submit,
}: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const deleting = mode === "delete";
  const targeting = mode === "goal";
  const title = deleting
    ? "Delete activity?"
    : targeting
      ? "Weekly goal"
      : entry
        ? "Edit activity"
        : "Log activity";

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      if (deleting && entry)
        return await submit({ type: "delete", id: entry.id });
      const minutes = Number(form.get("minutes"));
      if (!Number.isFinite(minutes) || minutes <= 0)
        throw new Error("Enter a positive number of minutes.");
      if (targeting) return await submit({ type: "goal", goal: minutes });
      await submit({
        type: "save",
        entry: {
          id:
            entry?.id ??
            crypto.randomUUID?.() ??
            crypto.getRandomValues(new Uint32Array(4)).join("-"),
          created: entry?.created ?? Date.now(),
          activity: String(form.get("activity")),
          minutes,
          date: String(form.get("date")),
          energy: Number(form.get("energy")),
        },
      });
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not save. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      className="rec-modal"
      ref={dialog}
      aria-labelledby="rec-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={save}>
        <div className="rec-title">
          <h2 id="rec-title">{title}</h2>
          <button
            type="button"
            className="rec-icon"
            aria-label="Close"
            disabled={busy}
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        {deleting && entry && (
          <p>
            {dateLabel(entry.date)} · {entry.activity} · {entry.minutes} min
            <br />
            This removes the session from your history and totals.
          </p>
        )}
        {targeting && (
          <p>
            Choose how many active minutes to aim for across today and the
            previous six days.
          </p>
        )}
        {mode === "log" && (
          <fieldset className="rec-choices">
            <legend>Activity</legend>
            {names.map((name) => {
              const Icon = activities[name as keyof typeof activities];
              return (
                <label key={name}>
                  <input
                    type="radio"
                    name="activity"
                    value={name}
                    required
                    defaultChecked={(entry?.activity ?? preset) === name}
                  />
                  <span>
                    <Icon size={19} />
                    {name}
                  </span>
                </label>
              );
            })}
          </fieldset>
        )}
        {!deleting && (
          <div className="rec-fields">
            {!targeting && (
              <label>
                Date
                <input
                  name="date"
                  type="date"
                  required
                  max={today()}
                  defaultValue={entry?.date ?? today()}
                />
              </label>
            )}
            <label>
              {targeting ? "Active minutes per week" : "Minutes"}
              <input
                name="minutes"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                required
                placeholder={targeting ? "300" : "30"}
                defaultValue={targeting ? (goal ?? 300) : entry?.minutes}
              />
            </label>
          </div>
        )}
        {mode === "log" && !entry && <Timer />}
        {mode === "log" && (
          <fieldset className="rec-choices rec-energy">
            <legend>Energy after</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n}>
                <input
                  type="radio"
                  name="energy"
                  value={n}
                  required
                  defaultChecked={entry?.energy === n}
                />
                <span>{n}</span>
              </label>
            ))}
            <small>Low</small>
            <small>High</small>
          </fieldset>
        )}
        {error && (
          <p role="alert" className="rec-error">
            {error}
          </p>
        )}
        <div className="rec-actions">
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button
            className={deleting ? "rec-danger" : "primary"}
            disabled={busy}
          >
            {busy
              ? "Saving…"
              : deleting
                ? "Delete activity"
                : targeting
                  ? "Save goal"
                  : entry
                    ? "Save changes"
                    : "Save activity"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

type HistoryProps = {
  entries: Entry[];
  edit: (e: Entry) => void;
  remove: (e: Entry) => void;
  initial?: { date?: string; activity?: string };
  compact?: boolean;
};

export function History({
  entries,
  edit,
  remove,
  initial,
  compact,
}: HistoryProps) {
  const [activity, setActivity] = useState(initial?.activity ?? "");
  const [from, setFrom] = useState(initial?.date ?? "");
  const [to, setTo] = useState(initial?.date ?? "");
  const invalid = !!(from && to && from > to);
  const results = compact
    ? entries.slice(0, 3)
    : entries.filter(
        (e) =>
          (!activity || e.activity === activity) &&
          (!from || e.date >= from) &&
          (!to || e.date <= to),
      );
  return (
    <div className="rec-history">
      {!compact && (
        <div className="rec-filters">
          <label>
            Activity
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
            >
              <option value="">All activities</option>
              {names.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            From
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <button
            onClick={() => {
              setActivity("");
              setFrom("");
              setTo("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {invalid ? (
        <p role="alert" className="rec-error">
          Choose an end date on or after the start date.
        </p>
      ) : !results.length ? (
        <p className="rec-empty">
          {entries.length
            ? "No activities match these filters."
            : "Your first activity will appear here."}
        </p>
      ) : (
        results.map((e) => {
          const Icon =
            activities[e.activity as keyof typeof activities] ?? Activity;
          return (
            <div className="rec-row" key={e.id}>
              <span className="rec-symbol">
                <Icon size={20} />
              </span>
              <div className="rec-details">
                <strong>{e.activity}</strong>
                <time dateTime={e.date}>{dateLabel(e.date)}</time>
              </div>
              <div className="rec-stats">
                <strong>{e.minutes} min</strong>
                <span>
                  <Zap size={13} /> Energy {e.energy}/5
                </span>
              </div>
              <div className="rec-controls">
                <button
                  className="rec-icon"
                  aria-label={"Edit " + e.activity}
                  title="Edit"
                  onClick={() => edit(e)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="rec-icon"
                  aria-label={"Delete " + e.activity}
                  title="Delete"
                  onClick={() => remove(e)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
