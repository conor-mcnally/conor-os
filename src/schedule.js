// Calendar maths for the Schedule panel: routine blocks on a given day, and
// laying out a day's items on the hour grid (side by side when they overlap).
import { dateKey, dayIndex, toMinutes } from './time';

export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]; // Mon … Sun
const DAY_MS = 24 * 60 * 60 * 1000;

export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const plusDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const fromKey = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };

// The Monday-to-Sunday dates of the week containing `d`
export const weekOf = (d) => {
  const monday = plusDays(startOfDay(d), -dayIndex(d));
  return EVERY_DAY.map(i => plusDays(monday, i));
};

const at = (day, minutes) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);

// Routine blocks that happen on `day`, as items with real start/end times.
// A block without a valid end lasts an hour.
export function routineOn(routine, day) {
  const weekday = dayIndex(day);
  return routine
    .filter(r => (r.days ?? EVERY_DAY).includes(weekday) && toMinutes(r.time) !== null)
    .map(r => {
      const start = toMinutes(r.time);
      let end = toMinutes(r.end);
      if (end === null || end <= start) end = Math.min(start + 60, 24 * 60);
      return {
        id: `routine:${r.id}:${dateKey(day)}`,
        title: r.label || 'Untitled',
        detail: r.detail || null,
        start: at(day, start),
        end: at(day, end),
        routine: true,
      };
    });
}

// Calendar events from the server, with real Date objects
export const fromServer = (events) =>
  events.map(e => ({ ...e, start: new Date(e.start), end: new Date(e.end) }));

const overlapsDay = (item, day) => item.start < plusDays(day, 1) && item.end > day;

export const allDayOn = (items, day) => items.filter(i => i.allDay && overlapsDay(i, day));

// Timed items on `day`, clipped to it, each with a column so overlapping
// items sit side by side: [{ item, startMin, endMin, col, cols }]
export function layoutDay(items, day) {
  const placed = items
    .filter(i => !i.allDay && overlapsDay(i, day))
    .map(item => {
      const startMin = Math.max(0, (item.start - day) / 60000);
      const endMin = Math.min(24 * 60, (item.end - day) / 60000);
      return { item, startMin, endMin: Math.max(endMin, startMin + 15) }; // very short items still get room
    })
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

  const out = [];
  let group = [];
  let groupEnd = -1;
  const finishGroup = () => {
    const columnEnds = [];
    for (const p of group) {
      let col = columnEnds.findIndex(end => end <= p.startMin);
      if (col === -1) { col = columnEnds.length; columnEnds.push(0); }
      columnEnds[col] = p.endMin;
      p.col = col;
    }
    for (const p of group) out.push({ ...p, cols: columnEnds.length });
    group = [];
    groupEnd = -1;
  };
  for (const p of placed) {
    if (group.length && p.startMin >= groupEnd) finishGroup();
    group.push(p);
    groupEnd = Math.max(groupEnd, p.endMin);
  }
  if (group.length) finishGroup();
  return out;
}

// Hours to show: 07:00–22:00, stretched to fit anything earlier or later
export function visibleHours(laidOutDays) {
  let first = 7;
  let last = 22;
  for (const day of laidOutDays) {
    for (const p of day) {
      first = Math.min(first, Math.floor(p.startMin / 60));
      last = Math.max(last, Math.ceil(p.endMin / 60));
    }
  }
  return [Math.max(0, first), Math.min(24, last)];
}

export const isSameDay = (a, b) => Math.abs(startOfDay(a) - startOfDay(b)) < DAY_MS / 2;
