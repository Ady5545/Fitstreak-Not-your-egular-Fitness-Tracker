import type { State } from "./data.ts";

export function coach(state: State, day: string) {
  const start = new Date(Date.parse(day) - 6 * 86400000)
    .toISOString()
    .slice(0, 10);
  const logs = state.entries
    .filter((e) => e.date <= day)
    .sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
  const week = logs.filter((e) => e.date >= start);
  const days = new Set(week.map((e) => e.date)).size;
  const achievement = days
    ? "Active on " + days + " of the last 7 days."
    : "A fresh seven-day window.";
  const method =
    "Local check-in rules. With four or more sessions, the coach can compare activity type and duration.";
  const [latest, ...history] = logs;
  if (!latest || !days)
    return {
      achievement,
      method,
      insight: "No sessions logged in the past 7 days.",
      suggestion:
        "Try an easy five-minute walk if comfortable. Rate your energy afterward.",
    };
  const insight =
    "Last session: " + latest.activity + " · energy " + latest.energy + "/5.";
  if (latest.energy <= 2 || days === 7)
    return {
      achievement,
      insight,
      method,
      suggestion:
        "Consider a rest day. Resume at an easy pace when you feel ready.",
    };
  const minutes = week.reduce((n, e) => n + e.minutes, 0);
  if (state.goal !== null && minutes >= state.goal)
    return {
      achievement,
      insight,
      method,
      suggestion: "Weekly target met. Take a break or choose gentle movement.",
    };
  if (history.length < 3)
    return {
      achievement,
      insight,
      method,
      suggestion:
        "Next time, try a short session at a comfortable pace and log your energy.",
    };

  // One activity mismatch costs as much as doubling the session length.
  const nearest = history
    .map((e) => ({
      e,
      distance:
        Number(e.activity !== latest.activity) +
        Math.abs(Math.log2(e.minutes) - Math.log2(latest.minutes)),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);
  const energy = nearest.reduce((n, x) => n + x.e.energy, 0) / nearest.length;
  const best = nearest.reduce((a, b) => (a.e.energy >= b.e.energy ? a : b)).e;
  return {
    achievement,
    method: "Local k-NN · 3 closest sessions by activity and duration.",
    insight:
      "You averaged " +
      energy.toFixed(1) +
      "/5 energy after the 3 past sessions most like your latest one.",
    suggestion:
      energy < 3 || best.energy < 4
        ? "Try a shorter session next time, or rest if you feel tired."
        : "Next time, consider " +
          best.activity +
          " at an easy pace. You rated your energy " +
          best.energy +
          "/5 after " +
          best.minutes +
          " min.",
  };
}
