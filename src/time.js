// Date and time helpers. Everything uses the computer's local time.
import { useEffect, useState } from 'react';

const pad = n => String(n).padStart(2, '0');

// 0 = Monday … 6 = Sunday
export const dayIndex = d => (d.getDay() + 6) % 7;

// "2026-12-07"
export const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// The Monday that starts this week, e.g. "2026-12-07"
export const weekKey = d =>
  dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayIndex(d)));

// "2026-12"
export const monthKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const isMonthKey = s => typeof s === 'string' && /^\d{4}-\d{2}$/.test(s);

// "2026-12-07" plus n days → "2026-12-09"
export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + n));
}

// The `n` days before `date`, newest first: yesterday, the day before, …
export function daysBefore(date, n) {
  return Array.from({ length: n }, (_, i) =>
    dateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1 - i)));
}

// Consecutive logged days up to today. If today isn't logged yet the streak
// still counts up to yesterday: it only breaks after a whole day is missed.
export function streakFrom(loggedDays, today = new Date()) {
  const logged = new Set(loggedDays);
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!logged.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (logged.has(dateKey(day))) {
    count += 1;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

// "2026-12" → "December 2026"
export function monthLabel(key) {
  if (!isMonthKey(key)) return key;
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// "2026-12" → { first: "2026-12-01", last: "2026-12-31" }
export function monthRange(key) {
  const [y, m] = key.split('-').map(Number);
  return { first: `${key}-01`, last: dateKey(new Date(y, m, 0)) };
}

// "2026-12-04" → "Fri 4 Dec"
export function shortDay(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime())
    ? key
    : date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

// 870 → "14:30"
export const fromMinutes = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

// "14:30" → 870 (minutes since midnight), or null if not a valid time
export function toMinutes(time) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time ?? '');
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? h * 60 + m : null;
}

// "XIV" → "14:00", or null if it isn't a Roman numeral hour (used once to
// convert the old schedule format)
export function romanToTime(roman) {
  const values = { I: 1, V: 5, X: 10, L: 50 };
  const s = String(roman ?? '').trim().toUpperCase();
  if (!/^[IVXL]+$/.test(s)) return null;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = values[s[i]];
    total += v < (values[s[i + 1]] ?? 0) ? -v : v;
  }
  return total >= 0 && total < 24 ? `${pad(total)}:00` : null;
}

// Current time, refreshed every `ms` milliseconds.
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
