// Which days each habit was done, across this week and past weeks in the archive
import { addDays } from './time';

// Each week a habit appears in: { weekStart, pips }, current week included
function weeksOf(habit, week, archive) {
  const weeks = [{ weekStart: week, pips: habit.pips }];
  for (const past of archive.habits ?? []) {
    const old = past.habits.find(h => h.id === habit.id);
    if (old) weeks.push({ weekStart: past.week, pips: old.pips });
  }
  return weeks;
}

// Every day the habit was done ("YYYY-MM-DD")
export function doneDays(habit, week, archive) {
  return weeksOf(habit, week, archive).flatMap(({ weekStart, pips }) =>
    pips.flatMap((on, i) => (on ? [addDays(weekStart, i)] : [])));
}

// Every day the habit was being tracked, up to `today`
export function trackedDays(habit, week, archive, today) {
  return weeksOf(habit, week, archive).flatMap(({ weekStart }) =>
    [0, 1, 2, 3, 4, 5, 6].map(i => addDays(weekStart, i))).filter(day => day <= today);
}
