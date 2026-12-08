import React, { useEffect, useState } from 'react';
import { useCalendar } from '../calendar';
import { useCopy } from '../copy';
import { useList } from '../store';
import {
  allDayOn, EVERY_DAY, fromKey, fromServer, isSameDay, layoutDay, plusDays, routineOn, startOfDay,
  visibleHours, weekOf,
} from '../schedule';
import { dateKey, toMinutes, useNow } from '../time';
import { AddButton, named, Panel, RemoveButton, TextField, TimeField } from './ui';

// The Schedule panel is a small calendar: a day or week on an hour grid,
// showing your calendar events (read-only) and your routine blocks.

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const clock = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const byTime = (a, b) => (toMinutes(a.time) ?? Infinity) - (toMinutes(b.time) ?? Infinity);

// ── Toolbar ────────────────────────────────────────────────

function Toolbar({ mode, days, onMove, onToday, onMode, isToday }) {
  const first = days[0];
  const last = days[days.length - 1];
  const month = (d) => d.toLocaleDateString('en-GB', { month: 'short' });
  const label = mode === 'day'
    ? first.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : `${first.getDate()} ${month(first)} – ${last.getDate()} ${month(last)}`;
  const navButton = 'flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-subtle hover:text-ink';

  return (
    <div className="mb-3 flex items-center gap-1">
      <button type="button" onClick={() => onMove(-1)} aria-label={`Previous ${mode}`} className={navButton}>‹</button>
      <button
        type="button"
        onClick={onToday}
        disabled={isToday}
        className="rounded-md border border-line px-2 py-0.5 text-xs font-medium text-ink-muted hover:text-ink disabled:opacity-50"
      >
        Today
      </button>
      <button type="button" onClick={() => onMove(1)} aria-label={`Next ${mode}`} className={navButton}>›</button>
      <span className="ml-1 flex-1 truncate text-sm font-medium text-ink">{label}</span>
      <div className="flex rounded-md border border-line p-0.5 text-xs" role="radiogroup" aria-label="View">
        {['day', 'week'].map(m => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => onMode(m)}
            className={`rounded px-2 py-0.5 font-medium capitalize ${mode === m ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Grid ───────────────────────────────────────────────────

function Item({ placed, hourPx, firstHour, now, compact }) {
  const { item, startMin, endMin, col, cols } = placed;
  const top = (startMin / 60 - firstHour) * hourPx;
  const height = Math.max(((endMin - startMin) / 60) * hourPx - 2, 16);
  const current = item.start <= now && now < item.end;
  const past = item.end <= now;
  const time = `${clock(item.start)}–${clock(item.end)}`;
  const extra = item.location || item.detail;

  const style = {
    top,
    height,
    left: `calc(${(col / cols) * 100}% + 2px)`,
    width: `calc(${100 / cols}% - 4px)`,
    // Calendar events take their calendar's colour; routine blocks are dashed
    ...(item.routine ? {} : { background: `${item.color}2e`, borderLeftColor: item.color }),
  };

  return (
    <div
      className={`absolute overflow-hidden rounded-md px-1.5 py-0.5 text-xs leading-tight ${
        item.routine ? 'border border-dashed border-line-strong bg-subtle text-ink-muted' : 'border-l-[3px] text-ink'
      } ${current ? 'ring-2 ring-accent' : ''} ${past ? 'opacity-55' : ''}`}
      style={style}
      title={[item.title, time, extra, item.routine ? 'Routine' : item.calendar].filter(Boolean).join(' · ')}
    >
      <div className="truncate font-medium">{item.title}</div>
      {!compact && height >= 32 && (
        <div className="truncate text-ink-muted">{time}{extra ? ` · ${extra}` : ''}</div>
      )}
    </div>
  );
}

function AllDayChips({ items, max }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {items.slice(0, max).map(e => (
        <span
          key={e.id}
          title={`${e.title} · ${e.calendar}`}
          className="flex max-w-full items-center gap-1 truncate rounded-full bg-subtle px-2 py-0.5 text-xs font-medium text-ink"
        >
          <span className="size-2 shrink-0 rounded-full" style={{ background: e.color }} aria-hidden />
          <span className="truncate">{e.title}</span>
        </span>
      ))}
      {items.length > max && <span className="px-1 text-xs text-ink-faint">+{items.length - max}</span>}
    </div>
  );
}

function Grid({ days, laidOut, allDay, now, mode, onPickDay }) {
  const [firstHour, lastHour] = visibleHours(laidOut);
  const hourPx = mode === 'day' ? 40 : 34;
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i);
  const height = hours.length * hourPx;
  const nowTop = ((now.getHours() * 60 + now.getMinutes()) / 60 - firstHour) * hourPx;

  return (
    <div>
      {/* Week: day headings (click one to open that day) */}
      {mode === 'week' && (
        <div className="mb-1 flex pl-11">
          {days.map((d, i) => {
            const today = isSameDay(d, now);
            return (
              <button
                key={dateKey(d)}
                type="button"
                onClick={() => onPickDay(d)}
                title={`Open ${DAY_NAMES[i]}`}
                className={`flex-1 rounded-md py-0.5 text-center text-xs hover:bg-subtle ${today ? 'font-bold text-accent' : 'font-medium text-ink-muted'}`}
              >
                {DAY_LETTERS[i]} {d.getDate()}
              </button>
            );
          })}
        </div>
      )}

      {/* All-day events */}
      {allDay.some(list => list.length) && (
        <div className="mb-2 flex gap-1 pl-11">
          {allDay.map((list, i) => (
            <div key={dateKey(days[i])} className="min-w-0 flex-1">
              <AllDayChips items={list} max={mode === 'day' ? 6 : 2} />
            </div>
          ))}
        </div>
      )}

      <div className="relative flex" style={{ height }}>
        {/* Hour labels */}
        <div className="relative w-11 shrink-0" aria-hidden>
          {hours.map((h, i) => (
            <div key={h} className="absolute right-2 -translate-y-1/2 text-xs tabular-nums text-ink-faint" style={{ top: i * hourPx }}>
              {i === 0 ? '' : `${String(h).padStart(2, '0')}:00`}
            </div>
          ))}
        </div>

        {days.map((d, i) => {
          const today = isSameDay(d, now);
          return (
            <div
              key={dateKey(d)}
              data-day={dateKey(d)}
              className={`relative flex-1 border-l border-line ${today && mode === 'week' ? 'bg-accent-soft/40' : ''}`}
            >
              {hours.map((h, j) => (
                <div key={h} className="absolute inset-x-0 border-t border-line/70" style={{ top: j * hourPx }} />
              ))}
              {laidOut[i].map(p => (
                <Item key={p.item.id} placed={p} hourPx={hourPx} firstHour={firstHour} now={now} compact={mode === 'week'} />
              ))}
              {today && nowTop >= 0 && nowTop <= height && (
                <div className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: nowTop }} data-now-line>
                  <span className="-ml-1 size-2 rounded-full bg-danger" />
                  <span className="h-0.5 flex-1 bg-danger" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Routine editor (Edit) ──────────────────────────────────

function RoutineEditor({ block, onChange, onRemove, focus }) {
  const days = block.days ?? EVERY_DAY;
  const toggleDay = (d) => onChange({ days: days.includes(d) ? days.filter(x => x !== d) : [...days, d].sort() });

  return (
    <div className="space-y-1.5 py-2">
      <div className="flex items-center gap-1.5">
        <TimeField value={block.time} onChange={time => onChange({ time })} aria-label="Start time" autoFocus={focus} className="w-[6.5rem]" />
        <span className="text-ink-faint">–</span>
        <TimeField value={block.end ?? ''} onChange={end => onChange({ end })} aria-label="End time" className="w-[6.5rem]" />
        <TextField value={block.label} onChange={label => onChange({ label })} aria-label="Block name" placeholder="New block" className="min-w-0 flex-1 font-medium" />
        <RemoveButton label={block.label || 'block'} onClick={onRemove} />
      </div>
      <div className="flex items-center gap-1.5">
        <div className="flex gap-0.5" role="group" aria-label={`${block.label || 'Block'} days`}>
          {DAY_LETTERS.map((letter, d) => (
            <button
              key={DAY_NAMES[d]}
              type="button"
              aria-pressed={days.includes(d)}
              aria-label={DAY_NAMES[d]}
              onClick={() => toggleDay(d)}
              className={`size-6 rounded-full text-xs font-semibold ${days.includes(d) ? 'bg-accent text-on-accent' : 'bg-subtle text-ink-faint hover:text-ink'}`}
            >
              {letter}
            </button>
          ))}
        </div>
        <TextField value={block.detail ?? ''} onChange={detail => onChange({ detail })} aria-label="Detail" placeholder="Detail (optional)" className="min-w-0 flex-1 text-xs" />
      </div>
    </div>
  );
}

// ── Panel ──────────────────────────────────────────────────

export default function SchedulePanel() {
  const cal = useCalendar();
  const copy = useCopy();
  const now = useNow(30000);
  const [routine, { add, update, remove, setAll }] = useList('schedule');
  const [mode, setMode] = useState('day');
  const [anchor, setAnchor] = useState(null); // a chosen day ("YYYY-MM-DD"), or null to follow today
  const [editing, setEditing] = useState(false);
  const [focusId, setFocusId] = useState(null);

  const base = anchor ? fromKey(anchor) : startOfDay(now);
  const days = mode === 'day' ? [base] : weekOf(base);
  const rangeStart = dateKey(days[0]);

  // Ask the calendar provider for events covering the days on show
  const { setRange } = cal;
  useEffect(() => { setRange(rangeStart, days.length); }, [setRange, rangeStart, days.length]);

  const events = cal.active ? fromServer(cal.events) : [];
  const laidOut = days.map(d => layoutDay([...events, ...routineOn(routine, d)], d));
  const allDay = days.map(d => allDayOn(events, d));
  const showsToday = days.some(d => isSameDay(d, now));

  const move = (step) => setAnchor(dateKey(plusDays(base, step * (mode === 'day' ? 1 : 7))));
  const toggleEdit = () => {
    // Blocks added but never named are dropped; the rest settle into time order
    if (editing) setAll(list => list.filter(named).sort(byTime));
    setFocusId(null);
    setEditing(e => !e);
  };

  return (
    <Panel title={copy.schedule} delay={0.15} editing={editing} onToggleEdit={toggleEdit}>
      {editing ? (
        <>
          <p className="mb-1 text-xs text-ink-muted">
            Your routine: repeating blocks shown on the calendar next to your events.
          </p>
          <div className="divide-y divide-line">
            {routine.map(block => (
              <RoutineEditor
                key={block.id}
                block={block}
                onChange={patch => update(block.id, patch)}
                onRemove={() => remove(block.id)}
                focus={block.id === focusId}
              />
            ))}
          </div>
          <AddButton onClick={() => setFocusId(add({ time: '', end: '', label: '', detail: '', days: EVERY_DAY }))}>
            Add block
          </AddButton>
        </>
      ) : (
        <>
          <Toolbar
            mode={mode}
            days={days}
            isToday={mode === 'day' ? isSameDay(base, now) : showsToday}
            onMove={move}
            onToday={() => setAnchor(null)}
            onMode={setMode}
          />
          <Grid
            days={days}
            laidOut={laidOut}
            allDay={allDay}
            now={now}
            mode={mode}
            onPickDay={d => { setAnchor(dateKey(d)); setMode('day'); }}
          />
          {cal.errors.map(err => (
            <p key={err} className="mt-2 text-xs text-warn">Couldn't load {err}</p>
          ))}
          <p className="mt-3 text-center text-xs text-ink-faint">
            {cal.loading ? 'Updating… · ' : ''}
            <button type="button" onClick={cal.openDialog} className="rounded px-1 font-medium text-accent hover:bg-accent-soft">
              {cal.active ? 'Calendars' : 'Connect a calendar'}
            </button>
            {!cal.active && ' to add your events'}
          </p>
        </>
      )}
    </Panel>
  );
}
