// Calendars for the Schedule panel: which are connected, events for the days
// on show, and the Calendars dialog's actions. The dev server does the work
// (server/calendar.js); this just asks it.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dateKey, useNow } from './time';

const REFRESH_MS = 5 * 60 * 1000;
const HEADERS = { 'X-Requested-With': 'conor-os', 'Content-Type': 'application/json' };

async function request(url, body) {
  const res = await fetch(url, body === undefined
    ? { cache: 'no-store' }
    : { method: 'POST', headers: HEADERS, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const EMPTY_STATUS = { loaded: false, apple: null, links: [], savedIn: null };

const CalendarContext = createContext(null);

export function CalendarProvider({ children }) {
  const [status, setStatus] = useState(EMPTY_STATUS);
  const [day, setDay] = useState({ key: null, events: [], errors: [], loading: false });
  const [dialogOpen, setDialogOpen] = useState(false);
  const today = dateKey(useNow(60 * 1000));
  // The days the Schedule panel is showing: { start: "YYYY-MM-DD", days }
  const [range, setRangeState] = useState({ start: today, days: 1 });
  const rangeKey = `${range.start}+${range.days}`;

  const chosen = [...(status.apple?.calendars ?? []), ...status.links].filter(c => c.selected);
  const active = chosen.length > 0;

  const loadStatus = useCallback(async () => {
    try {
      const s = await request('/calendar/status');
      setStatus({ loaded: true, apple: s.apple, links: s.links, savedIn: s.savedIn });
    } catch {
      setStatus({ ...EMPTY_STATUS, loaded: true });
    }
  }, []);

  const loadEvents = useCallback(async (fresh = false) => {
    setDay(d => ({ ...d, loading: true }));
    try {
      const r = await request(`/calendar/events?day=${range.start}&days=${range.days}${fresh ? '&fresh=1' : ''}`);
      setDay({ key: rangeKey, events: r.events, errors: r.errors, loading: false });
    } catch (err) {
      setDay({ key: rangeKey, events: [], errors: [err.message], loading: false });
    }
  }, [range.start, range.days, rangeKey]);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  // Events for the days on show: when they change, every 5 minutes, and when
  // you come back to the tab
  const activeKey = chosen.map(c => c.id).join(',');
  useEffect(() => {
    if (!activeKey) { setDay({ key: rangeKey, events: [], errors: [], loading: false }); return undefined; }
    loadEvents();
    const timer = setInterval(() => loadEvents(), REFRESH_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') loadEvents(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [activeKey, rangeKey, loadEvents]);

  // Every change returns the new status; events are then re-fetched fresh
  const apply = useCallback(async (promise) => {
    const s = await promise;
    setStatus({ loaded: true, apple: s.apple, links: s.links, savedIn: s.savedIn });
    return s;
  }, []);

  const value = useMemo(() => ({
    status,
    active,            // at least one calendar chosen
    events: day.events,
    errors: day.errors,
    loading: day.loading,
    refresh: () => loadEvents(true),
    // Ask for events from `start` ("YYYY-MM-DD") for `days` days
    setRange: (start, days) => setRangeState(r => (r.start === start && r.days === days ? r : { start, days })),
    dialogOpen,
    openDialog: () => setDialogOpen(true),
    closeDialog: () => setDialogOpen(false),
    connectApple: (email, password) => apply(request('/calendar/apple', { email, password })),
    disconnectApple: () => apply(request('/calendar/apple/disconnect', {})),
    addLink: (url) => apply(request('/calendar/links', { url })),
    removeLink: (id) => apply(request('/calendar/links/remove', { id })),
    setSelected: (id, selected) => apply(request('/calendar/select', { id, selected })),
  }), [status, active, day, dialogOpen, loadEvents, apply]);

  return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>;
}

export function useCalendar() {
  return useContext(CalendarContext);
}
