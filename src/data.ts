export type Entry = {
  id: string;
  date: string;
  activity: string;
  minutes: number;
  energy: number;
  created: number;
};
export type State = { entries: Entry[]; goal: number | null };
export type Action =
  | { type: "save"; entry: Entry }
  | { type: "delete"; id: string }
  | { type: "goal"; goal: number };

const key = "fitstreak:v1";

export function today() {
  const d = new Date();
  return [
    String(d.getFullYear()).padStart(4, "0"),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

// Use UTC only for arithmetic on calendar labels. A local day can last 23 or 25 hours.
export function shift(date: string, days: number) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split("T")[0];
}

function positive(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n) && n > 0;
}

function validEntry(e: Entry) {
  return (
    e &&
    typeof e.id === "string" &&
    e.id.trim() &&
    typeof e.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
    e.date >= "0001-01-01" &&
    Number.isFinite(Date.parse(e.date)) &&
    shift(e.date, 0) === e.date &&
    typeof e.activity === "string" &&
    e.activity.trim() &&
    positive(e.minutes) &&
    Number.isInteger(e.energy) &&
    e.energy >= 1 &&
    e.energy <= 5 &&
    Number.isSafeInteger(e.created) &&
    e.created >= 0
  );
}

function sorted(entries: Entry[]) {
  return entries.sort(
    (a, b) => b.date.localeCompare(a.date) || b.created - a.created,
  );
}

export function read(): State {
  const raw = localStorage.getItem(key);
  if (raw === null) return { entries: [], goal: null };
  try {
    const s = JSON.parse(raw);
    if (
      s?.version === 1 &&
      (s.goal === null || positive(s.goal)) &&
      Array.isArray(s.entries) &&
      s.entries.every(validEntry) &&
      new Set(s.entries.map((e: Entry) => e.id)).size === s.entries.length
    ) {
      return { goal: s.goal, entries: sorted(s.entries) };
    }
  } catch {
    // Preserve the original snapshot so the user can recover it.
  }
  throw new Error(
    "Saved FitStreak data is unreadable or from another version. It has been left untouched.",
  );
}

export async function mutate(action: Action, base: State): Promise<State> {
  function commit() {
    const next = read();
    const conflict = new Error(
      "Another tab changed this item. Reload and try again.",
    );
    if (action.type === "goal") {
      if (!positive(action.goal))
        throw new Error("Enter a weekly goal greater than zero.");
      if (base.goal !== next.goal) throw conflict;
      next.goal = action.goal;
    } else {
      const id = action.type === "save" ? action.entry.id : action.id;
      const old = base.entries.find((e) => e.id === id);
      const current = next.entries.find((e) => e.id === id);
      if (JSON.stringify(old) !== JSON.stringify(current)) throw conflict;
      next.entries = next.entries.filter((e) => e.id !== id);
      if (action.type === "delete") {
        if (!current) throw conflict;
      } else {
        const e = action.entry;
        if (!validEntry(e))
          throw new Error(
            "Check the date, activity, positive minutes and energy rating (1–5).",
          );
        if (e.date > today())
          throw new Error("Choose today or an earlier date.");
        const created =
          current?.created ??
          next.entries.reduce((t, x) => Math.max(t, x.created + 1), e.created);
        if (!Number.isSafeInteger(created))
          throw new Error("Invalid creation sequence.");
        next.entries.unshift({ ...e, created, activity: e.activity.trim() });
        sorted(next.entries);
      }
    }
    localStorage.setItem(key, JSON.stringify({ version: 1, ...next }));
    return next;
  }
  // Serialize read-modify-write across same-origin tabs on modern HTTPS browsers.
  return globalThis.navigator?.locks
    ? navigator.locks.request(key, async () => commit())
    : commit();
}

// Align decimals before summing to avoid floating-point artifacts such as 0.1 + 0.2.
function sum(values: number[]) {
  const parts = values.map((n) => {
    const [mantissa, exponent = "0"] = String(n).split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    return {
      digits: BigInt(whole + fraction),
      scale: fraction.length - Number(exponent),
    };
  });
  const scale = parts.reduce((s, p) => Math.max(s, p.scale), 0);
  const units = parts.reduce(
    (v, p) => v + p.digits * 10n ** BigInt(scale - p.scale),
    0n,
  );
  return Number(String(units) + "e-" + scale);
}

export function summary(state: State, date: string) {
  const start = shift(date, -6);
  const past = state.entries.filter((e) => e.date <= date);
  const days = new Set(past.map((e) => e.date));
  const week = past.filter((e) => e.date >= start);
  const groups = new Map<string, number[]>();
  for (const e of week) {
    if (!groups.has(e.activity)) groups.set(e.activity, []);
    groups.get(e.activity)!.push(e.minutes);
  }
  const byType: Record<string, number> = Object.fromEntries(
    [...groups].map(([name, values]) => [name, sum(values)]),
  );
  const total = sum(week.map((e) => e.minutes));
  const active = new Set(week.map((e) => e.date)).size;
  const remaining = sum([state.goal ?? 0, -total]);
  const goalAlert =
    state.goal === null
      ? "Set a weekly goal to track your progress."
      : remaining > 0
        ? "You’re " +
          remaining +
          " minute" +
          (remaining === 1 ? "" : "s") +
          " short of this week’s goal."
        : remaining === 0
          ? "Weekly goal reached!"
          : "Weekly goal reached! " +
            -remaining +
            " extra minute" +
            (remaining === -1 ? "" : "s") +
            ".";
  const yesterday = shift(date, -1);
  const inactivity = days.has(date)
    ? "Active today"
    : days.has(yesterday)
      ? "Last active 1 day ago"
      : days.has(shift(date, -2))
        ? "Last active 2 days ago"
        : "No activity logged for 3 days. Time to move!";
  let streak = 0;
  let cursor = days.has(date) ? date : yesterday;
  while (days.has(cursor)) {
    streak++;
    cursor = shift(cursor, -1);
  }
  return { total, active, byType, goalAlert, inactivity, streak };
}
