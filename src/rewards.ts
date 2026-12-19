export const choices = ["Walk", "Ride", "Play", "Rest"] as const;
export type Plan = (typeof choices)[number];
export const levelOf = (xp: number) => 1 + Math.floor(xp / 50);
export function rewards(
  dates: string[],
  plans: Record<string, Plan>,
  day: string,
) {
  const unique = [...new Set(dates.filter((d) => d <= day))].sort();
  let previous = -Infinity,
    run = 0,
    best = 0,
    bonus = 0,
    todayBonus = 0;
  for (const d of unique) {
    const index = Date.parse(d) / 86400000;
    run = index === previous + 1 ? run + 1 : 1;
    previous = index;
    best = Math.max(best, run);
    const extra = run % 7 === 0 ? 15 : run > 1 ? 5 : 0;
    bonus += extra;
    if (d === day) todayBonus = extra;
  }
  const planned = Object.keys(plans).filter(
    (d) => d <= day && choices.includes(plans[d]),
  ).length;
  const xp = unique.length * 10 + bonus + planned * 5;
  return { xp, level: levelOf(xp), best, bonus, todayBonus };
}
