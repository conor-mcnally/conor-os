import React, { useState } from 'react';
import { useCalendar } from '../calendar';
import { useCopy } from '../copy';
import { useList } from '../store';
import { toMinutes, useNow } from '../time';
import { AddButton, named, Panel, RemoveButton, TextField, TimeField } from './ui';

// Blocks in start-time order; ones without a valid time go last.
const byTime = (a, b) => (toMinutes(a.time) ?? Infinity) - (toMinutes(b.time) ?? Infinity);

// The block that has started most recently, or null before the first one.
function currentSlotId(sorted, now) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  let current = null;
  for (const slot of sorted) {
    const start = toMinutes(slot.time);
    if (start !== null && start <= minutes) current = slot.id;
  }
  return current;
}

function SlotView({ slot, state }) {
  const active = state === 'now';
  return (
    <div className="flex items-center gap-3">
      <div className={`w-12 shrink-0 text-right text-xs font-semibold tabular-nums ${active ? 'text-accent' : 'text-ink-faint'}`}>
        {slot.time || '—'}
      </div>
      <div
        className={`flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm ${
          active ? 'bg-accent-soft ring-1 ring-accent/30' : 'bg-subtle'
        } ${state === 'past' ? 'opacity-60' : ''}`}
      >
        {active && (
          <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
            Now
          </span>
        )}
        <span className="font-medium text-ink">{slot.label}</span>
        {slot.detail && <span className="text-ink-muted">· {slot.detail}</span>}
      </div>
    </div>
  );
}

function SlotEditor({ slot, onChange, onRemove, focus }) {
  return (
    <div className="flex items-center gap-1.5">
      <TimeField
        value={slot.time}
        onChange={time => onChange({ time })}
        aria-label="Start time"
        autoFocus={focus}
        className="w-[6.5rem]"
      />
      <TextField
        value={slot.label}
        onChange={label => onChange({ label })}
        aria-label="Block name"
        placeholder="New block"
        className="flex-1 font-medium"
      />
      <TextField
        value={slot.detail}
        onChange={detail => onChange({ detail })}
        aria-label="Detail"
        placeholder="Detail"
        className="flex-1"
      />
      <RemoveButton label={slot.label} onClick={onRemove} />
    </div>
  );
}

// ── Calendar events (when a calendar is connected) ────────

const clock = (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function EventRow({ event, now, dayStart }) {
  const start = new Date(event.start);
  const end = new Date(event.end);
  const fromYesterday = start < dayStart; // e.g. a late-night event carrying on past midnight
  const state = start <= now && now < end ? 'now' : end <= now ? 'past' : 'upcoming';
  const active = state === 'now';
  const when = fromYesterday ? `until ${clock(end)}` : `${clock(start)}–${clock(end)}`;

  return (
    <div className="flex items-center gap-3">
      <div className={`w-12 shrink-0 text-right text-xs font-semibold tabular-nums ${active ? 'text-accent' : 'text-ink-faint'}`}>
        {fromYesterday ? '…' : clock(start)}
      </div>
      <div
        className={`flex flex-1 items-center gap-2 rounded-lg border-l-4 px-3 py-2 text-sm ${
          active ? 'bg-accent-soft' : 'bg-subtle'
        } ${state === 'past' ? 'opacity-60' : ''}`}
        style={{ borderLeftColor: event.color }}
        title={event.calendar}
      >
        {active && (
          <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">Now</span>
        )}
        <div className="min-w-0">
          <div className="truncate font-medium text-ink">{event.title}</div>
          <div className="truncate text-xs text-ink-muted">
            {when}{event.location ? ` · ${event.location}` : ''}
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarEvents({ now }) {
  const cal = useCalendar();
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const allDay = cal.events.filter(e => e.allDay);
  const timed = cal.events.filter(e => !e.allDay);

  return (
    <>
      {allDay.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {allDay.map(e => (
            <span key={e.id} title={e.calendar} className="flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-xs font-medium text-ink">
              <span className="size-2 rounded-full" style={{ background: e.color }} aria-hidden />
              {e.title}
            </span>
          ))}
        </div>
      )}

      <div className="space-y-1.5">
        {timed.map(e => <EventRow key={e.id} event={e} now={now} dayStart={dayStart} />)}
      </div>

      {!cal.events.length && !cal.loading && !cal.errors.length && (
        <p className="py-2 text-sm text-ink-muted">Nothing on your calendar today.</p>
      )}
      {cal.errors.map(err => (
        <p key={err} className="mt-2 text-xs text-warn">Couldn't load {err}</p>
      ))}

      <p className="mt-3 text-center text-xs text-ink-faint">
        {cal.loading ? 'Updating… · ' : ''}
        <button type="button" onClick={cal.openDialog} className="rounded px-1 font-medium text-accent hover:bg-accent-soft">
          Calendars
        </button>
      </p>
    </>
  );
}

// ── Panel ──────────────────────────────────────────────────

export default function SchedulePanel() {
  const cal = useCalendar();
  const now = useNow(15000);
  const copy = useCopy();
  const today = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const title = `${copy.schedule} · ${today}`;

  if (!cal.status.loaded) return <Panel title={title} delay={0.15}>{null}</Panel>;
  if (cal.active) {
    return (
      <Panel title={title} delay={0.15}>
        <CalendarEvents now={now} />
      </Panel>
    );
  }
  return <RoutineBlocks title={title} now={now} onConnect={cal.openDialog} />;
}

// ── Hand-typed blocks (when no calendar is connected) ──────

function RoutineBlocks({ title, now, onConnect }) {
  const [schedule, { add, update, remove, setAll }] = useList('schedule');
  const [editing, setEditing] = useState(false);
  const [focusId, setFocusId] = useState(null); // newly added block, to focus its time

  const sorted = [...schedule].sort(byTime);
  const currentId = currentSlotId(sorted, now);
  const currentIndex = sorted.findIndex(s => s.id === currentId);

  const toggleEdit = () => {
    // Rows keep their place while editing, then settle into time order;
    // blocks added but never named are dropped
    if (editing) setAll(list => list.filter(named).sort(byTime));
    setFocusId(null);
    setEditing(e => !e);
  };

  return (
    <Panel title={title} delay={0.15} editing={editing} onToggleEdit={toggleEdit}>
      <div className="space-y-1.5">
        {editing
          ? schedule.map(slot => (
              <SlotEditor
                key={slot.id}
                slot={slot}
                onChange={patch => update(slot.id, patch)}
                onRemove={() => remove(slot.id)}
                focus={slot.id === focusId}
              />
            ))
          : sorted.map((slot, i) => (
              <SlotView
                key={slot.id}
                slot={slot}
                state={i === currentIndex ? 'now' : i < currentIndex ? 'past' : 'upcoming'}
              />
            ))}
      </div>

      {editing ? (
        <AddButton onClick={() => setFocusId(add({ time: '', label: '', detail: '' }))}>
          Add block
        </AddButton>
      ) : (
        <p className="mt-3 text-center text-xs text-ink-faint">
          <button type="button" onClick={onConnect} className="rounded px-1 font-medium text-accent hover:bg-accent-soft">
            Connect a calendar
          </button>{' '}
          to show your real events here
        </p>
      )}
    </Panel>
  );
}
