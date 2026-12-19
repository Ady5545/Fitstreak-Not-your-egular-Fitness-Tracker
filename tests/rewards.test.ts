import { test } from "node:test";
import assert from "node:assert/strict";
import { rewards } from "../src/rewards.ts";
const day = "2027-01-01";
test("duplicate dates and changing plans cannot stack rewards", () => {
  const dates = [day, day, "2027-01-02"];
  assert.equal(rewards(dates, { [day]: "Walk" }, day).xp, 15);
  assert.equal(rewards(dates, { [day]: "Rest" }, day).xp, 15);
});
test("a week across New Year gives a seventh-day bonus, then a gap preserves earned XP", () => {
  const dates = ["26", "27", "28", "29", "30", "31"]
    .map((d) => "2026-12-" + d)
    .concat(day);
  const r = rewards(dates, {}, day);
  assert.deepEqual(r, {
    xp: 110,
    level: 3,
    best: 7,
    bonus: 40,
    todayBonus: 15,
  });
  assert.equal(rewards([...dates, "2027-01-03"], {}, "2027-01-03").xp, 120);
});
test("backfills repair a streak, deletion reverses it", () => {
  const dates = ["2026-12-29", "2026-12-31", day];
  assert.equal(rewards(dates, {}, day).xp, 35);
  assert.equal(rewards([...dates, "2026-12-30"], {}, day).level, 2);
});
