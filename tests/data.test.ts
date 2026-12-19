import test from "node:test";
import assert from "node:assert/strict";
import {
  shift,
  summary,
  mutate,
  read,
  today,
  type Entry,
} from "../src/data.ts";

const day = "2026-12-19";
function log(
  id: string,
  offset = 0,
  minutes = 30,
  activity = "Cycling",
): Entry {
  return {
    id,
    date: shift(day, offset),
    activity,
    minutes,
    energy: 4,
    created: 1,
  };
}

test("inclusive seven-day window, distinct dates, both alerts and rollover", () => {
  const entries = [
    log("a", -7, 90, "Sports"),
    log("b", -6, 45, "Walking"),
    log("c", -4, 60),
    log("d", -4, 15, "Walking"),
    log("e", -3, 60, "Sports"),
  ];
  const state = { goal: 300, entries };
  assert.deepEqual(summary(state, day), {
    total: 180,
    active: 3,
    byType: { Walking: 60, Sports: 60, Cycling: 60 },
    streak: 0,
    goalAlert: "You’re 120 minutes short of this week’s goal.",
    inactivity: "No activity logged for 3 days. Time to move!",
  });
  const next = summary(state, shift(day, 1));
  assert.equal(next.total, 135);
  assert.equal(next.active, 2);
  entries.push(log("f"));
  const updated = summary(state, day);
  assert.equal(updated.total, 210);
  assert.equal(updated.active, 4);
  assert.equal(updated.inactivity, "Active today");
  entries[5].minutes = 120;
  assert.equal(summary(state, day).goalAlert, "Weekly goal reached!");
  assert.match(
    summary({ ...state, goal: 150 }, day).goalAlert,
    /150 extra minutes/,
  );
});

test("fractions, unknown activity names, empty goal and streak boundaries", () => {
  const entries = [
    log("a", -2, 0.1, "__proto__"),
    log("b", -2, 0.2, "__proto__"),
  ];
  const s = summary({ entries, goal: 0.3 }, day);
  assert.equal(s.total, 0.3);
  assert.equal(s.byType["__proto__"], 0.3);
  assert.match(s.inactivity, /2 days ago/);
  entries.push(log("c", -1));
  assert.equal(summary({ entries, goal: null }, day).streak, 2);
  entries.push(log("d"));
  assert.equal(summary({ entries, goal: null }, day).streak, 3);
  assert.match(summary({ entries: [], goal: null }, day).goalAlert, /Set/);
});

test("calendar arithmetic across leap day, year change and DST", () => {
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
  assert.equal(shift("2026-01-01", -1), "2025-12-31");
  assert.equal(shift("2026-03-08", 1), "2026-03-09");
});

function storage() {
  const db = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => db.get(key) ?? null,
      setItem: (key: string, value: string) => db.set(key, value),
    },
  });
  return db;
}
const entry = { ...log("a"), date: today() };

test("persistence, creation order, stale-tab merge, edit and delete conflicts", async () => {
  storage();
  const empty = read();
  const a = await mutate({ type: "save", entry }, empty);
  await mutate({ type: "save", entry: { ...entry, id: "b" } }, empty);
  const both = await mutate({ type: "goal", goal: 100 }, empty);
  assert.deepEqual(read(), both);
  assert.deepEqual(
    both.entries.map((e) => e.id),
    ["b", "a"],
  );
  await assert.rejects(mutate({ type: "goal", goal: 120 }, empty));
  const edited = await mutate(
    { type: "save", entry: { ...entry, minutes: 40 } },
    a,
  );
  assert.equal(read().entries[1].minutes, 40);
  await assert.rejects(mutate({ type: "delete", id: "a" }, a));
  await mutate({ type: "delete", id: "a" }, edited);
  await assert.rejects(mutate({ type: "save", entry }, edited));
  assert.equal(read().entries.length, 1);
});

test("invalid writes leave storage empty", async () => {
  const db = storage();
  for (const patch of [
    { activity: " " },
    { minutes: 0 },
    { minutes: -1 },
    { minutes: Infinity },
    { date: "2025-02-29" },
    { date: "2025-04-31" },
    { date: shift(today(), 1) },
    { energy: 0 },
    { energy: 6 },
    { energy: 3.5 },
  ]) {
    await assert.rejects(
      mutate({ type: "save", entry: { ...entry, ...patch } }, read()),
    );
  }
  await assert.rejects(mutate({ type: "goal", goal: 0 }, read()));
  assert.equal(db.size, 0);
});

test("corrupt snapshots, quota failure and blocked storage never overwrite prior data", async () => {
  const db = storage();
  const empty = read();
  for (const raw of [
    "{",
    '{"version":2,"entries":[],"goal":null}',
    '{"version":1,"entries":[{}],"goal":0}',
  ]) {
    db.set("fitstreak:v1", raw);
    assert.throws(read);
    await assert.rejects(mutate({ type: "save", entry }, empty));
    assert.equal(db.get("fitstreak:v1"), raw);
  }
  db.clear();
  const saved = await mutate({ type: "save", entry }, empty);
  localStorage.setItem = () => {
    throw new Error("quota");
  };
  await assert.rejects(mutate({ type: "delete", id: "a" }, saved), /quota/);
  assert.deepEqual(read(), saved);
  localStorage.getItem = () => {
    throw new Error("blocked");
  };
  assert.throws(read, /blocked/);
});
