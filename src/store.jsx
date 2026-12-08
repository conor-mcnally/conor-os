// ============================================================
//  CONOR/OS — STORE
//  Holds all dashboard data and saves it to the browser
//  (localStorage). The first time the app opens, it starts
//  from the defaults in data.js.
//
//  Only load() and save() touch storage, so the desktop app
//  can later swap them for reading/writing a file.
// ============================================================
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as seed from './data';
import { applyTheme, followSystemTheme } from './themes';
import { cleanLayout, DEFAULT_LAYOUT, introduceModules } from './layout';
import { dateKey, fromMinutes, isMonthKey, monthKey, romanToTime, toMinutes, useNow, weekKey } from './time';

const STORAGE_KEY = 'conor-os';
const VERSION = 12;

const EMPTY_ARCHIVE = { habits: [], treasury: [], vitals: [] };

export function defaultState(now = new Date()) {
  // Deep copy so edits never mutate the seed data
  const state = JSON.parse(JSON.stringify({
    hero:       seed.HERO,
    habits:     seed.HABITS,
    habitsWeek: weekKey(now),            // the Monday the habit pips belong to
    vitals:     seed.VITALS,
    vitalsDate: dateKey(now),            // the day the vitals values belong to
    schedule:   seed.SCHEDULE,
    quests:     seed.QUESTS,
    campaigns:  seed.CAMPAIGNS,
    treasury:   seed.TREASURY,
    motto:      seed.MOTTO,
    theme:      'light',
    countdowns: seed.COUNTDOWNS,
    // Which sections the weekly review shows
    review:     { sections: { sleep: true, habits: true, health: true, money: true, mood: false, insights: true } },
    glance:     { show: true },           // Today at a glance strip under the header
    moods:      [],                       // { date, score 1–5, note }, one per day
    weather:    { place: null },          // { name, detail, lat, lon } once chosen
    layout:     DEFAULT_LAYOUT,          // which modules show, in which column (see layout.js)
    archive:    EMPTY_ARCHIVE,           // past days, weeks and months
  }));
  state.treasury.month = monthKey(now);
  return state;
}

const SECTIONS = Object.keys(defaultState());

// v4 → v5: the original starting text was Skyrim-themed. Items still using
// it get the plain version from data.js; anything you've changed is left alone.
// { section: { id: { field: [old text, new text] } } }
const RETEXT = {
  habits: {
    1: { label: ['Dawn run', 'Morning run'] },
    3: { label: ['Study tome', 'Study'] },
    4: { label: ['Temperance', 'No alcohol'] },
    5: { label: ['Chronicle', 'Journal'] },
  },
  schedule: {
    1: { label: ['Dawn protocol', 'Morning routine'], detail: ['run & chronicle', 'run & journal'] },
    2: { label: ['Deep craft', 'Deep work'], detail: ['forge the dashboard', 'build the dashboard'] },
    3: { label: ['Midday rest', 'Lunch'], detail: ['& wandering', 'and a walk'] },
    4: { label: ['Council of allies', 'Meetings'] },
    5: { label: ['Apprenticeship hour', 'Learning'], detail: ['learning block', 'study block'] },
    6: { label: ['Evening vigil', 'Evening'], detail: ['wind-down', 'wind down'] },
  },
  quests: {
    1: { label: ['Finish the dashboard artefact', 'Finish the dashboard'] },
    2: { label: ['Dispatch payment to Liam', 'Send payment to Liam'] },
    3: { label: ['Review the treasury ledger', "Review this month's budget"] },
    4: { label: ["Seek the healer's counsel", "Book a doctor's appointment"] },
    5: { label: ['Rewrite the scrolls of record', 'Tidy up my records'] },
    6: { label: ['Study chapters four and five', 'Study chapters 4 and 5'] },
  },
  campaigns: {
    1: { label: ['Build the war chest — £10k', 'Save £10k'] },
    2: { label: ['Conquer the half-marathon', 'Run a half-marathon'] },
    3: { label: ['Launch the side venture', 'Launch the side project'] },
    4: { label: ['Master the arcane React arts', 'Get good at React'] },
  },
  expenses: {
    1: { label: ['Keep & lodging', 'Rent'] },
    2: { label: ['Provisions', 'Groceries'] },
    3: { label: ['Guild subscriptions', 'Subscriptions'] },
  },
};
const OLD_HERO_TITLE = 'Dovahkiin of the Northern Reaches';
const OLD_MOTTO = 'There is no greater glory than to forge your own path.';

function retext(list, table) {
  return list.map(item => {
    const change = table[item.id];
    if (!change) return item;
    const patch = {};
    for (const [field, [from, to]] of Object.entries(change)) {
      if (item[field] === from) patch[field] = to;
    }
    return { ...item, ...patch };
  });
}

// v7 → v8: routine blocks gained an end time and the weekdays they happen
// on. Existing blocks end when the next one starts (at most 3 hours later,
// or an hour if it's the last) and happen every day, as they used to show.
function withEndsAndDays(schedule) {
  const starts = schedule.map(b => toMinutes(b.time)).filter(m => m !== null).sort((a, b) => a - b);
  return schedule.map(block => {
    if (Array.isArray(block.days)) return block;
    const start = toMinutes(block.time);
    const next = start === null ? undefined : starts.find(m => m > start);
    const end = start === null ? '' : fromMinutes(Math.min(next ?? start + 60, start + 180, 23 * 60 + 59));
    return { ...block, end: block.end ?? end, days: [0, 1, 2, 3, 4, 5, 6] };
  });
}

// Bring data saved by older versions up to date.
// `savedVersion`: the VERSION the data was saved with (0 if unknown)
function migrate(state, savedVersion) {
  // v1 → v2: schedule times were Roman numeral hours ("XIV") with a manual
  // `active` flag; now they're "14:00" and "now" follows the clock.
  const schedule = state.schedule.map(({ active, ...slot }) => ({
    ...slot,
    time: /^\d{1,2}:\d{2}$/.test(slot.time ?? '') ? slot.time : romanToTime(slot.time) ?? '',
  }));
  // v1 → v2: treasury month was free text ("May"); now it's "2026-12"
  let treasury = isMonthKey(state.treasury.month)
    ? state.treasury
    : { ...state.treasury, month: monthKey(new Date()) };

  // v2 → v3: one `income` number became a list of paydays. An existing
  // income is kept as a single payday on the 1st so nothing is lost.
  if (!Array.isArray(treasury.pay)) {
    const { income, ...rest } = treasury;
    treasury = {
      ...rest,
      pay: income > 0 ? [{ id: newId(), date: `${treasury.month}-01`, amount: income }] : [],
    };
  }
  // v4 → v5: the starting text dropped its Skyrim wording (expenses here,
  // so the `fixed` lookup below finds them by their new names)
  treasury = { ...treasury, expenses: retext(treasury.expenses, RETEXT.expenses) };

  // Paydays gained a `source` (Pay, Tips, Gift…); older ones were all pay
  if (treasury.pay.some(p => !p.source)) {
    treasury = { ...treasury, pay: treasury.pay.map(p => (p.source ? p : { ...p, source: 'Pay' })) };
  }
  // v2 → v3: expenses gained `fixed`. Unchanged starting expenses take their
  // value from data.js; anything else stays fixed, as before.
  if (treasury.expenses.some(e => typeof e.fixed !== 'boolean')) {
    treasury = {
      ...treasury,
      expenses: treasury.expenses.map(e => {
        if (typeof e.fixed === 'boolean') return e;
        const original = seed.TREASURY.expenses.find(s => s.id === e.id && s.label === e.label);
        return { ...e, fixed: original ? original.fixed : true };
      }),
    };
  }

  // v3 → v4: sleep gained a score (0–100, logged or from Garmin), and the
  // archive gained daily vitals
  const vitals = state.vitals.sleep.score === undefined
    ? { ...state.vitals, sleep: { ...state.vitals.sleep, score: null } }
    : state.vitals;
  const archive = { ...EMPTY_ARCHIVE, ...state.archive };

  return {
    ...state,
    hero: state.hero.title === OLD_HERO_TITLE ? { ...state.hero, title: seed.HERO.title } : state.hero,
    motto: state.motto === OLD_MOTTO ? seed.MOTTO : state.motto,
    habits: retext(state.habits, RETEXT.habits),
    schedule: withEndsAndDays(retext(schedule, RETEXT.schedule)),
    quests: retext(state.quests, RETEXT.quests),
    campaigns: retext(state.campaigns, RETEXT.campaigns),
    treasury,
    vitals,
    archive,
    // v8 → v9: customisable layout; tidy whatever was saved
    layout: introduceModules(cleanLayout(state.layout), savedVersion),
  };
}

// Start-of-day vitals: logged values back to zero, targets and units kept
function freshVitals(vitals) {
  return Object.fromEntries(Object.entries(vitals).map(([key, v]) => [
    key,
    key === 'sleep' ? { ...v, value: 0, score: null } : { ...v, value: 0 },
  ]));
}

// Keep only known sections, fill missing ones from the defaults, then migrate.
function withDefaults(data, savedVersion = 0) {
  const state = defaultState();
  for (const key of SECTIONS) {
    if (data && data[key] !== undefined) state[key] = data[key];
  }
  // v9 → v10: the Learning module was removed. Its topics are kept in the
  // archive (so they're still in exports) rather than thrown away.
  if (data && Array.isArray(data.studies) && data.studies.length && !state.archive?.learning) {
    state.archive = { ...state.archive, learning: data.studies };
  }
  return migrate(state, savedVersion);
}

// Start a new day / week / month when the date moves on. The finished
// day's vitals, week's habits and month's treasury are kept in `archive`. Returns the same
// object if nothing needs to change.
export function rollover(state, now = new Date()) {
  let next = state;

  const week = weekKey(now);
  if (state.habitsWeek !== week) {
    next = {
      ...next,
      habits: next.habits.map(h => ({ ...h, pips: Array(7).fill(false) })),
      habitsWeek: week,
      archive: {
        ...next.archive,
        habits: [
          ...next.archive.habits,
          { week: state.habitsWeek, habits: state.habits.map(({ id, label, pips }) => ({ id, label, pips })) },
        ],
      },
    };
  }

  const day = dateKey(now);
  if (state.vitalsDate !== day) {
    const logged = Object.fromEntries(Object.entries(state.vitals).map(([key, v]) => [key, v.value]));
    next = {
      ...next,
      vitals: freshVitals(state.vitals),
      vitalsDate: day,
      archive: {
        ...next.archive,
        vitals: [...next.archive.vitals, { date: state.vitalsDate, ...logged, sleepScore: state.vitals.sleep.score }],
      },
    };
  }

  const month = monthKey(now);
  if (state.treasury.month !== month) {
    next = {
      ...next,
      // New month: no pay logged yet; fixed costs carry over, variable ones restart at £0
      treasury: {
        ...state.treasury,
        month,
        pay: [],
        expenses: state.treasury.expenses.map(e => (e.fixed ? e : { ...e, amount: 0 })),
      },
      archive: { ...next.archive, treasury: [...next.archive.treasury, state.treasury] },
    };
  }

  return next;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return rollover(defaultState());
    const saved = JSON.parse(raw);
    return rollover(withDefaults(saved.data, saved.version ?? 0));
  } catch (err) {
    console.error('Could not load saved data, using defaults', err);
    return defaultState();
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, data: state }));
  } catch (err) {
    console.error('Could not save data', err);
  }
}

export function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ── Backups ────────────────────────────────────────────────

export function downloadBackup(state) {
  const json = JSON.stringify({ version: VERSION, exportedAt: new Date().toISOString(), data: state }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `conor-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Throws if the text isn't a backup this app can read.
export function parseBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  const data = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
  if (!data || typeof data !== 'object' || !SECTIONS.some(key => key in data)) {
    throw new Error("That file doesn't look like a Conor/OS backup.");
  }
  return rollover(withDefaults(data, (data === parsed.data && parsed.version) || 0));
}

// ── React wiring ───────────────────────────────────────────

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const now = useNow(60000);

  useEffect(() => { save(state); }, [state]);
  useEffect(() => {
    applyTheme(state.theme);
    return state.theme === 'system' ? followSystemTheme() : undefined;
  }, [state.theme]);

  // Roll over to a new week / month if the app is left open past midnight
  useEffect(() => { setState(s => rollover(s, now)); }, [now]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (e) => { if (e.key === STORAGE_KEY) setState(load()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(() => ({ state, setState }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// Whole store: used for backup / restore / reset.
export function useStore() {
  return useContext(StoreContext);
}

// One section of the store, e.g. useSection('vitals').
// The setter takes a new value or an updater function, like useState.
export function useSection(key) {
  const { state, setState } = useContext(StoreContext);
  const set = useCallback(
    (update) => setState(s => ({ ...s, [key]: typeof update === 'function' ? update(s[key]) : update })),
    [key, setState],
  );
  return [state[key], set];
}

// A section that is a list of items with ids, e.g. useList('quests').
export function useList(key) {
  const [items, setItems] = useSection(key);
  const actions = useMemo(() => ({
    // Returns the new item's id (so a panel can focus its name box)
    add: (item) => {
      const id = newId();
      setItems(list => [...list, { id, ...item }]);
      return id;
    },
    update: (id, patch) => setItems(list => list.map(it =>
      it.id === id ? { ...it, ...(typeof patch === 'function' ? patch(it) : patch) } : it)),
    remove: (id) => setItems(list => list.filter(it => it.id !== id)),
    setAll: setItems,
  }), [setItems]);
  return [items, actions];
}
