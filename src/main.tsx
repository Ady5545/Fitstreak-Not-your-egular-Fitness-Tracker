import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  ArrowRight,
  Plus,
  Flame,
  ChartNoAxesColumn,
  Target,
  CalendarDays,
  Footprints,
  Bike,
  PersonStanding,
  Trophy,
  HeartPulse,
  Ellipsis,
  House,
  History as Clock,
  Info,
  Settings2,
  X,
  ArrowUpRight,
  Flag,
  ChevronRight,
} from "lucide-react";
import {
  today,
  shift,
  summary,
  read,
  mutate,
  type State,
  type Entry,
  type Action,
} from "./data";
import { Editor, History } from "./Records";
import Landscape from "./Landscape";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "./style.css";
import "./viewport.css";
import "./coach.css";
import { useOutfit } from "./Shop";
import { EmptyHistory } from "./EmptyHistory";
import Coach from "./CoachPanel";
import Buddy from "./Buddy";

const root = document.documentElement;
const pages = ["Overview", "History", "About"];
const dateText = (
  day: string,
  opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) => new Date(day + "T12:00:00").toLocaleDateString("en-US", opts);
const colors = [
  "#eb3744",
  "#ada4ff",
  "#ffa978",
  "#77daca",
  "#fecb48",
  "#fa92bc",
];
const icons: Record<string, typeof Bike> = {
  Walking: Footprints,
  Running: PersonStanding,
  Cycling: Bike,
  Sports: Trophy,
  Yoga: HeartPulse,
};
function Settings({
  close,
  theme,
  motion,
  change,
}: {
  close: () => void;
  theme: string;
  motion: string;
  change: (k: string, v: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog className="prefs" ref={ref} onCancel={close}>
      <div className="row">
        <h2>Preferences</h2>
        <button className="circle" onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {[
        ["theme", "Appearance", theme, "system", "light", "dark"],
        ["motion", "Motion", motion, "auto", "reduced"],
      ].map(([key, label, value, ...options]) => (
        <fieldset key={key}>
          <legend>{label}</legend>
          {options.map((o) => (
            <button
              key={o}
              aria-pressed={value === o}
              onClick={() => change(key, o)}
            >
              {o}
            </button>
          ))}
        </fieldset>
      ))}
      <p>
        Activities stay in this browser profile. Clearing site data removes
        them. Use fictional records only. Private windows may discard data when
        closed.
      </p>
    </dialog>
  );
}
function App() {
  const [data, set] = useState<State>({ entries: [], goal: null }),
    [error, warn] = useState(""),
    [day, date] = useState(today),
    [page, go] = useState(0),
    [filter, filterBy] = useState<{ date?: string; activity?: string }>({}),
    [settings, prefs] = useState(false),
    [showCoach, setCoach] = useState(false);
  const [editor, open] = useState<{
    mode: "log" | "goal" | "delete";
    entry?: Entry;
    preset?: string;
    base: State;
  } | null>(null);
  const [theme, T] = useState(root.dataset.theme || "system"),
    [motion, M] = useState(root.dataset.motion || "auto"),
    [flash, say] = useState("");
  function change(k: string, v: string) {
    const apply = () => {
      root.dataset[k] = v;
      k === "theme" ? T(v) : M(v);
      try {
        localStorage.setItem("fs-" + k, v);
      } catch {
        warn("Preferences cannot be saved in this browser.");
      }
    };
    if (
      k === "theme" &&
      document.startViewTransition &&
      motion !== "reduced" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      document.startViewTransition(apply);
    else apply();
  }
  function refresh() {
    date(today());
    try {
      set(read());
      warn("");
    } catch (e) {
      warn(String(e));
    }
  }
  useEffect(() => {
    refresh();
    let id = setInterval(() => date(today()), 10000);
    addEventListener("focus", refresh);
    addEventListener("storage", refresh);
    return () => {
      clearInterval(id);
      removeEventListener("focus", refresh);
      removeEventListener("storage", refresh);
    };
  }, []);
  useEffect(() => {
    if (flash) {
      const t = setTimeout(() => say(""), 2300);
      return () => clearTimeout(t);
    }
  }, [flash]);
  function nav(i: number, f = {}) {
    filterBy(f);
    go(i);
  }
  const edit = (entry?: Entry) => open({ mode: "log", entry, base: data }),
    remove = (entry: Entry) => open({ mode: "delete", entry, base: data });
  const s = summary(data, day),
    goal = data.goal,
    percent = goal ? Math.floor((s.total / goal) * 100 + 1e-10) : 0;
  async function submit(action: Action) {
    const next = await mutate(action, editor!.base);
    if (page === 1 && !data.entries.length && action.type === "save")
      filterBy({});
    set(next);
    open(null);
    warn("");
    say(
      next.goal &&
        summary(next, day).total >= next.goal &&
        (!goal || s.total < goal)
        ? "🏁 Weekly goal reached!"
        : action.type === "goal"
          ? "Weekly goal updated"
          : action.type === "delete"
            ? "Activity deleted"
            : "Activity saved",
    );
  }
  const days = Array.from({ length: 7 }, (_, i) => shift(day, i - 6));
  const counts = days.map(
    (d) =>
      summary(
        { entries: data.entries.filter((e) => e.date === d), goal: null },
        d,
      ).total,
  );
  const groups = Object.entries(s.byType).sort((a, b) => b[1] - a[1]);
  let offset = 0;
  const dark =
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme:dark)").matches);
  const outfit = useOutfit();
  const coachAction = (
    <button
      className="coachButton"
      onClick={() => setCoach(true)}
      aria-label="Coach"
      aria-haspopup="dialog"
    >
      <span key={outfit.state}>
        <Buddy
          skin={outfit.skin}
          gear={outfit.gear}
          happy={data.entries.some((e) => e.date === day)}
        />
      </span>
      Coach
    </button>
  );
  return (
    <>
      <header>
        <div className="wrap top">
          <button className="brand" onClick={() => nav(0)}>
            <img src="/mark.svg" alt="" />
            FitStreak
          </button>
          <nav>
            {pages.map((p, i) => {
              const Icon = [House, Clock, Info][i];
              return (
                <button
                  key={p}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => nav(i)}
                >
                  <Icon size={17} />
                  {p}
                </button>
              );
            })}
            {coachAction}
          </nav>
          <div className="tools">
            <button
              className="circle"
              aria-label="Toggle theme"
              onClick={() => change("theme", dark ? "light" : "dark")}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="circle"
              aria-label="Preferences"
              onClick={() => prefs(true)}
            >
              <Settings2 />
            </button>
          </div>
        </div>
      </header>
      <main className={"wrap page" + page} key={page}>
        {error && <p role="alert">{error}</p>}
        <div className="row heading">
          <div>
            <div className="eyebrow">
              <CalendarDays size={15} />
              {dateText(day, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </div>
            <h1>
              {
                [
                  <>
                    Not your regular <em>fitness tracker</em>
                  </>,
                  "Activity history",
                  "About FitStreak",
                ][page]
              }
            </h1>
          </div>
          <div className="headingActions">
            {coachAction}
            <button className="primary add" onClick={() => edit()}>
              <Plus size={21} />
              Log activity
            </button>
          </div>
        </div>
        {page === 0 ? (
          <div className="grid">
            <section className="hero">
              <div className="art">
                <Landscape />
              </div>
              <div className="heroText">
                <h2>
                  <Target size={21} />
                  Weekly goal
                </h2>
                <div className="number" key={s.total}>
                  {s.total} <span>{goal ? "/ " + goal + " " : ""}min</span>
                </div>
                <div className="progress">
                  <progress
                    aria-label="Weekly goal"
                    value={goal ? Math.min(s.total, goal) : 0}
                    max={goal || 1}
                    style={{ opacity: goal ? 1 : 0.35 }}
                  />
                  {goal ? percent + "%" : "—"}
                </div>
                <p>{s.goalAlert}</p>
                <button
                  className="goal"
                  onClick={() => open({ mode: "goal", base: data })}
                >
                  <Flag size={15} />
                  {goal ? "Edit goal" : "Set goal"}
                  <ChevronRight size={16} />
                </button>
              </div>
            </section>
            <section className="panel week">
              <div className="row">
                <h2>Active days</h2>
                <span className="streak">
                  <Flame size={17} />
                  {s.streak} day streak
                </span>
              </div>
              <div className="count">
                {s.active} <small>/ 7 days</small>
              </div>
              <div className="days">
                {days.map((d, i) => (
                  <button
                    key={d}
                    title={dateText(d) + " · " + counts[i] + " min"}
                    aria-label={dateText(d) + " · " + counts[i] + " minutes"}
                    onClick={() => nav(1, { date: d })}
                  >
                    <span>
                      <i
                        style={{
                          height:
                            (counts[i] / Math.max(...counts, 1)) * 100 + "%",
                        }}
                      />
                    </span>
                    {dateText(d, { weekday: "short" })}
                  </button>
                ))}
              </div>
              <div className="hint">
                <HeartPulse size={17} />
                {s.inactivity}
              </div>
            </section>
            <section className="panel recent">
              <div className="row">
                <h2>Recent activities</h2>
                <button className="link" onClick={() => nav(1)}>
                  View all <ArrowRight size={16} />
                </button>
              </div>
              {data.entries.length ? (
                <History
                  entries={data.entries}
                  compact
                  edit={edit}
                  remove={remove}
                />
              ) : (
                <div className="zero">
                  <Footprints />
                  <h3>Your first lap starts here</h3>
                  <p>Log a walk, ride or game to see it here.</p>
                  <button className="link" onClick={() => edit()}>
                    Add your first activity <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </section>
            <section className="panel mix">
              <div className="row">
                <h2>Activity mix</h2>
                <ChartNoAxesColumn size={21} />
              </div>
              <p className="sub">
                Last 7 days · {dateText(days[0])} – {dateText(day)}
              </p>
              <div className="breakdown">
                <div className="lap">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="50" stroke="var(--soft)" />
                    {groups.map(([name, n], i) => {
                      const start = offset;
                      offset += (100 * n) / s.total;
                      return (
                        <circle
                          key={name}
                          cx="60"
                          cy="60"
                          r="50"
                          pathLength="100"
                          stroke={colors[i % 6]}
                          strokeDasharray={
                            Math.max(
                              0.1,
                              offset - start - (groups.length > 1 ? 0.7 : 0),
                            ) + " 100"
                          }
                          strokeDashoffset={-start}
                        />
                      );
                    })}
                  </svg>
                  <strong>
                    {s.total}
                    <small>min</small>
                  </strong>
                </div>
                <div className="legend">
                  {(groups.length
                    ? groups
                    : ([
                        ["Walking", 0],
                        ["Running", 0],
                        ["Cycling", 0],
                      ] as [string, number][])
                  ).map(([name, n], i) => {
                    const Icon = icons[name] || Ellipsis;
                    return (
                      <button
                        key={name}
                        onClick={() => nav(1, { activity: name })}
                      >
                        <i style={{ background: colors[i % 6] }} />
                        <Icon size={16} />
                        {name}
                        <b>{n} min</b>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        ) : page === 1 && !data.entries.length ? (
          <EmptyHistory
            skin={outfit.skin}
            gear={outfit.gear}
            start={(preset) => {
              filterBy({});
              open({ mode: "log", base: data, preset });
            }}
          />
        ) : page === 1 ? (
          <section className="panel">
            <History
              entries={data.entries}
              edit={edit}
              remove={remove}
              initial={filter}
              key={JSON.stringify(filter)}
            />
          </section>
        ) : (
          <section className="hero about">
            <div className="art">
              <Landscape />
            </div>
            <div className="heroText">
              <h2>Built by Aadyant Bansal</h2>
              <p>
                I build web experiences and interactive 3D projects. I made
                FitStreak for students fitting movement between classes, tuition
                and screen time.
              </p>
              <p>
                Each lap covers today and the six days before it. Your records
                stay in this browser.
              </p>
              <a href="https://aadyant-portfolio.vercel.app">
                Portfolio <ArrowUpRight />
              </a>{" "}
              <a href="https://github.com/Ady5545">
                GitHub <ArrowUpRight />
              </a>
            </div>
          </section>
        )}
        <footer>
          FitStreak · IAIB 2026 <span>Saved on this device</span>
        </footer>
      </main>
      {showCoach && (
        <Coach
          outfit={outfit}
          data={data}
          day={day}
          close={() => setCoach(false)}
          log={() => edit()}
        />
      )}
      {settings && (
        <Settings close={() => prefs(false)} {...{ theme, motion, change }} />
      )}
      {editor && (
        <Editor
          {...editor}
          goal={editor.base.goal}
          close={() => open(null)}
          submit={submit}
        />
      )}
      <div role="status" className={flash ? "toast" : ""}>
        {flash}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
