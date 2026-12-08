// Garmin for the dashboard: connection status, today's data, syncing and the
// Connect Garmin dialog's actions. The dev server (src/setupProxy.js) does the
// work by running garmin/sync.py.
//
// Once connected, it syncs by itself when the dashboard opens and when you
// come back to the tab, if the data is more than 30 minutes old.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { dateKey, useNow } from './time';

const AUTO_SYNC_AFTER_MS = 30 * 60 * 1000;
const HEADERS = { 'X-Requested-With': 'conor-os' };

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: body ? { ...HEADERS, 'Content-Type': 'application/json' } : HEADERS,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), data);
  return data;
}

async function readFile() {
  try {
    const res = await fetch('/garmin.json', { cache: 'no-store' });
    const data = res.ok ? await res.json() : null;
    return data && data.date ? data : null;
  } catch {
    return null; // network error, or HTML instead of JSON
  }
}

async function readStatus() {
  try {
    const res = await fetch('/garmin/status', { cache: 'no-store' });
    const s = res.ok ? await res.json() : null;
    return {
      loaded: true,
      installed: Boolean(s?.installed),
      connected: Boolean(s?.connected),
      account: s?.account ?? null,
      platform: s?.platform ?? null,            // 'mac' | 'windows' | 'linux'
      tokenLocation: s?.tokenLocation ?? null,  // where the login token is kept
    };
  } catch {
    return { loaded: true, installed: false, connected: false, account: null };
  }
}

const GarminContext = createContext(null);

export function GarminProvider({ children }) {
  const [file, setFile] = useState({ loaded: false, data: null });
  const [connection, setConnection] = useState({ loaded: false, installed: false, connected: false, account: null, platform: null, tokenLocation: null });
  const [run, setRun] = useState({ syncing: false, error: null });
  const [dialogOpen, setDialogOpen] = useState(false);
  const now = useNow(60 * 1000);

  // Latest values for the event handlers below
  const fileRef = useRef(file);
  const connectionRef = useRef(connection);
  const lastAttempt = useRef(0);

  const loadFile = useCallback(async () => {
    const next = { loaded: true, data: await readFile() };
    fileRef.current = next;
    setFile(next);
    return next.data;
  }, []);

  const loadStatus = useCallback(async () => {
    const next = await readStatus();
    connectionRef.current = next;
    setConnection(next);
    return next;
  }, []);

  const sync = useCallback(async () => {
    lastAttempt.current = Date.now();
    setRun({ syncing: true, error: null });
    try {
      await post('/garmin/sync');
      await Promise.all([loadFile(), loadStatus()]);
      setRun({ syncing: false, error: null });
    } catch (err) {
      // Not installed / not connected isn't an error to show: the panel offers Connect instead
      const notSetUp = err.notConnected || err.notInstalled;
      if (notSetUp) await loadStatus();
      setRun({ syncing: false, error: notSetUp ? null : err.message });
    }
  }, [loadFile, loadStatus]);

  useEffect(() => {
    // Sync if connected and the data is old, but don't retry a failing sync more than every 30 min
    const syncIfOld = () => {
      if (document.visibilityState !== 'visible' || !connectionRef.current.connected) return;
      const data = fileRef.current.data;
      const age = data ? Date.now() - new Date(data.syncedAt) : Infinity;
      if (age > AUTO_SYNC_AFTER_MS && Date.now() - lastAttempt.current > AUTO_SYNC_AFTER_MS) sync();
    };
    Promise.all([loadFile(), loadStatus()]).then(syncIfOld);
    document.addEventListener('visibilitychange', syncIfOld);
    return () => document.removeEventListener('visibilitychange', syncIfOld);
  }, [loadFile, loadStatus, sync]);

  const actions = useMemo(() => ({
    sync,
    openDialog: () => setDialogOpen(true),
    closeDialog: () => setDialogOpen(false),
    install: async () => { await post('/garmin/setup'); return loadStatus(); },
    login: (email, password) => post('/garmin/login', { email, password }),
    verify: (loginId, code) => post('/garmin/mfa', { loginId, code }),
    // After a successful login: pick up the new status, then fetch today's data
    connected: async () => { await loadStatus(); await sync(); },
    disconnect: async () => {
      await post('/garmin/logout');
      setRun({ syncing: false, error: null });
      await Promise.all([loadFile(), loadStatus()]);
    },
  }), [sync, loadFile, loadStatus]);

  const value = useMemo(() => {
    const base = { ...actions, connection, dialogOpen, syncing: run.syncing, error: run.error };
    if (!file.loaded) return { ...base, status: 'loading', data: null, syncedAt: null };
    if (!file.data) return { ...base, status: 'missing', data: null, syncedAt: null };
    const isToday = file.data.date === dateKey(now);
    return {
      ...base,
      status: isToday ? 'ok' : 'old',
      data: isToday ? file.data : null,
      syncedAt: new Date(file.data.syncedAt),
    };
  }, [actions, connection, dialogOpen, run, file, now]);

  return <GarminContext.Provider value={value}>{children}</GarminContext.Provider>;
}

// Returns:
//   status      'loading' | 'missing' (never synced) | 'old' (not from today) | 'ok'
//   data        today's numbers, or null
//   syncedAt    when the last sync ran
//   syncing     a sync is in progress;  error: why the last sync failed, or null
//   connection  { loaded, installed, connected, account, platform, tokenLocation }
//   dialogOpen, openDialog(), closeDialog()
//   sync(), install(), login(email, password), verify(loginId, code), connected(), disconnect()
export function useGarmin() {
  return useContext(GarminContext);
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
