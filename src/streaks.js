// Streaks from Duolingo and Chess.com for the Habits panel. The local server
// fetches them (server/streaks.js); this turns its answer into a streak,
// whether today's done, and which days of a week count.
import { useCallback, useEffect, useState } from 'react';
import { addDays, dateKey, streakFrom } from './time';

const REFRESH_MS = 30 * 60 * 1000;

export const SERVICES = [
  { id: 'duolingo', name: 'Duolingo',  icon: '🦉', url: 'https://www.duolingo.com/learn' },
  { id: 'chess',    name: 'Chess.com', icon: '♟️', url: 'https://www.chess.com/play' },
];

// Server answer → { streak, doneToday, days: Set of "YYYY-MM-DD" }
//   duolingo: { streak, start, end }   chess: { days: [...] }
export function summarise(service, data, now = new Date()) {
  const today = dateKey(now);
  if (service === 'duolingo') {
    // Duolingo's count goes on until a whole day's missed (freezes count as practised)
    const live = data.end && data.end >= addDays(today, -1);
    const days = new Set();
    if (live && data.start) {
      for (let d = data.end; d >= data.start && days.size < 14; d = addDays(d, -1)) days.add(d);
    }
    return { streak: live ? data.streak : 0, doneToday: data.end === today, days };
  }
  const days = new Set(data.days ?? []);
  return { streak: streakFrom(days, now), doneToday: days.has(today), days };
}

async function fetchStreak(service, username, fresh) {
  const params = new URLSearchParams({ username, ...(fresh ? { fresh: '1' } : {}) });
  const res = await fetch(`/streaks/${service}?${params}`, { cache: 'no-store' });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(body?.error || `Couldn't load the streak (${res.status})`);
  return body;
}

// { data, error, loading, reload() } for one service and username (nothing
// if the username is empty). Refreshed every 30 minutes and when you come
// back to the tab.
export function useOnlineStreak(service, username) {
  const [state, setState] = useState({ data: null, error: null, loading: false });
  const name = String(username ?? '').trim();

  const load = useCallback(async (fresh = false) => {
    if (!name) return;
    setState(s => ({ ...s, loading: true }));
    try {
      setState({ data: await fetchStreak(service, name, fresh), error: null, loading: false });
    } catch (err) {
      setState(s => ({ ...s, error: err.message, loading: false }));
    }
  }, [service, name]);

  useEffect(() => {
    setState({ data: null, error: null, loading: false });
    if (!name) return undefined;
    // Wait a moment while the username is being typed
    const first = setTimeout(() => load(), 600);
    const timer = setInterval(() => load(), REFRESH_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearTimeout(first); clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [name, load]);

  return { ...state, reload: () => load(true) };
}
