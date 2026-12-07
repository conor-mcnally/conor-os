// Garmin data for the dashboard. The dev server runs the sync script
// (garmin/sync.py) on request and serves its output at /garmin.json.
//
// Syncs by itself when the dashboard opens, and when you come back to the
// tab, if the data is more than 30 minutes old. Nothing runs in between.
import { useCallback, useEffect, useRef, useState } from 'react';
import { dateKey, useNow } from './time';

const AUTO_SYNC_AFTER_MS = 30 * 60 * 1000;

async function readFile() {
  try {
    const res = await fetch('/garmin.json', { cache: 'no-store' });
    const data = res.ok ? await res.json() : null;
    return data && data.date ? data : null;
  } catch {
    return null; // network error, or HTML instead of JSON
  }
}

// Returns:
//   status    'loading' | 'missing' (never synced) | 'old' (not from today) | 'ok'
//   data      today's numbers, or null
//   syncedAt  when the last sync ran
//   syncing   a sync is in progress
//   error     why the last sync failed, or null
//   sync()    sync now
export function useGarmin() {
  const [file, setFile] = useState({ loaded: false, data: null });
  const [run, setRun] = useState({ syncing: false, error: null });
  const now = useNow(60 * 1000);

  const fileRef = useRef(file);
  fileRef.current = file;
  const lastAttempt = useRef(0);

  const load = useCallback(async () => {
    const data = await readFile();
    const next = { loaded: true, data };
    fileRef.current = next; // so the age check right after loading sees it
    setFile(next);
    return data;
  }, []);

  const sync = useCallback(async () => {
    lastAttempt.current = Date.now();
    setRun({ syncing: true, error: null });
    try {
      const res = await fetch('/garmin/sync', { method: 'POST', headers: { 'X-Requested-With': 'conor-os' } });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Sync failed (${res.status})`);
      await load();
      setRun({ syncing: false, error: null });
    } catch (err) {
      setRun({ syncing: false, error: err.message });
    }
  }, [load]);

  useEffect(() => {
    // Sync if the data is old, but don't retry a failing sync more than every 30 min
    const syncIfOld = () => {
      if (document.visibilityState !== 'visible') return;
      const data = fileRef.current.data;
      const age = data ? Date.now() - new Date(data.syncedAt) : Infinity;
      if (age > AUTO_SYNC_AFTER_MS && Date.now() - lastAttempt.current > AUTO_SYNC_AFTER_MS) sync();
    };
    load().then(syncIfOld);
    document.addEventListener('visibilitychange', syncIfOld);
    return () => document.removeEventListener('visibilitychange', syncIfOld);
  }, [load, sync]);

  const base = { syncing: run.syncing, error: run.error, sync };
  if (!file.loaded) return { ...base, status: 'loading', data: null, syncedAt: null };
  if (!file.data) return { ...base, status: 'missing', data: null, syncedAt: null };
  const isToday = file.data.date === dateKey(now);
  return {
    ...base,
    status: isToday ? 'ok' : 'old',
    data: isToday ? file.data : null,
    syncedAt: new Date(file.data.syncedAt),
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
