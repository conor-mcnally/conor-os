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

const STORAGE_KEY = 'conor-os';
const VERSION = 1;

export function defaultState() {
  // Deep copy so edits never mutate the seed data
  return JSON.parse(JSON.stringify({
    hero:      seed.HERO,
    habits:    seed.HABITS,
    vitals:    seed.VITALS,
    schedule:  seed.SCHEDULE,
    quests:    seed.QUESTS,
    campaigns: seed.CAMPAIGNS,
    treasury:  seed.TREASURY,
    studies:   seed.STUDIES,
    motto:     seed.MOTTO,
  }));
}

const SECTIONS = Object.keys(defaultState());

// Keep only known sections, filling any missing ones from the defaults.
function withDefaults(data) {
  const state = defaultState();
  for (const key of SECTIONS) {
    if (data && data[key] !== undefined) state[key] = data[key];
  }
  return state;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? withDefaults(JSON.parse(raw).data) : defaultState();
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
  return withDefaults(data);
}

// ── React wiring ───────────────────────────────────────────

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => { save(state); }, [state]);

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
    add:    (item) => setItems(list => [...list, { id: newId(), ...item }]),
    update: (id, patch) => setItems(list => list.map(it =>
      it.id === id ? { ...it, ...(typeof patch === 'function' ? patch(it) : patch) } : it)),
    remove: (id) => setItems(list => list.filter(it => it.id !== id)),
    setAll: setItems,
  }), [setItems]);
  return [items, actions];
}
