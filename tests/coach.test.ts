import test from "node:test";
import assert from "node:assert/strict";
import { coach } from "../src/coach.ts";

const day = "2026-12-19";
function log(
  created: number,
  energy: number,
  minutes = 20,
  activity = "Walk",
  date = day,
) {
  return { id: String(created), activity, date, minutes, energy, created };
}
test("empty, stale, future and small histories use local fallback", () => {
  for (const entries of [
    [],
    [log(1, 4, 20, "Walk", "2026-12-12"), log(2, 4, 20, "Walk", "2026-12-20")],
  ]) {
    assert.match(coach({ entries, goal: null }, day).insight, /No sessions/);
  }
  assert.match(
    coach({ entries: [log(1, 3)], goal: null }, day).insight,
    /3\/5/,
  );
});
test("nearest sessions exclude the query and distant outliers without sorting input", () => {
  const entries = [
    log(1, 1, 200),
    log(2, 1, 20, "Run"),
    log(3, 4, 21),
    log(4, 5),
    log(5, 3, 19),
    log(6, 3),
  ];
  const result = coach({ entries, goal: null }, day);
  assert.match(result.method, /k-NN/);
  assert.match(result.insight, /4\.0\/5/);
  assert.match(result.suggestion, /Walk/);
  assert.equal(entries[0].created, 1);
});
test("low energy and consecutive active days prioritize rest over goal and model", () => {
  const entries = Array.from({ length: 7 }, (_, i) =>
    log(i, 4, 20, "Run", "2026-12-" + (13 + i)),
  );
  assert.match(coach({ entries, goal: 10 }, day).suggestion, /rest day/);
  entries.shift();
  assert.match(coach({ entries, goal: 10 }, day).suggestion, /target met/);
  entries.push(log(8, 2));
  assert.match(coach({ entries, goal: 10 }, day).suggestion, /rest day/);
});
