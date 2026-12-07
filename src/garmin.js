// Reads the file written by the Garmin sync (see garmin/sync.py), served by
// the dev server at /garmin.json. Checked every minute.
import { useEffect, useState } from 'react';
import { dateKey, useNow } from './time';

const POLL_MS = 60 * 1000;
const STALE_MS = 45 * 60 * 1000; // sync runs every 15 min, so 45 min means it's stopped

// Returns { status, data, syncedAt }:
//   'loading'  first check hasn't finished
//   'missing'  never synced (or not running the dev server)
//   'stale'    last sync was a while ago, or is from an earlier day: data is null
//   'ok'       data is today's
export function useGarmin() {
  const [file, setFile] = useState({ loaded: false, data: null });
  const now = useNow(POLL_MS);

  useEffect(() => {
    let cancelled = false;
    fetch('/garmin.json', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .catch(() => null) // network error, or HTML instead of JSON
      .then(data => {
        if (!cancelled) setFile({ loaded: true, data: data && data.date ? data : null });
      });
    return () => { cancelled = true; };
  }, [now]);

  if (!file.loaded) return { status: 'loading', data: null, syncedAt: null };
  if (!file.data) return { status: 'missing', data: null, syncedAt: null };

  const syncedAt = new Date(file.data.syncedAt);
  const isToday = file.data.date === dateKey(now);
  const recent = now - syncedAt < STALE_MS;
  return {
    status: isToday && recent ? 'ok' : 'stale',
    data: isToday ? file.data : null,
    syncedAt,
  };
}

// "just now", "5 min ago", "2 h ago", "yesterday 18:04"
export function ago(date, now = new Date()) {
  const mins = Math.round((now - date) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (dateKey(date) === dateKey(now)) return `${Math.floor(mins / 60)} h ago`;
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  return dateKey(date) === dateKey(yesterday)
    ? `yesterday ${time}`
    : `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${time}`;
}
