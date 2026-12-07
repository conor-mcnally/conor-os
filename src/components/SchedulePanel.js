import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList } from '../store';
import { toMinutes, useNow } from '../time';
import { AddButton, Panel, RemoveButton, TextField, TimeField } from './ui';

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

function SlotEditor({ slot, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-1.5">
      <TimeField
        value={slot.time}
        onChange={time => onChange({ time })}
        aria-label="Start time"
        className="w-[6.5rem]"
      />
      <TextField
        value={slot.label}
        onChange={label => onChange({ label })}
        aria-label="Block name"
        placeholder="Block"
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

export default function SchedulePanel() {
  const [schedule, { add, update, remove, setAll }] = useList('schedule');
  const [editing, setEditing] = useState(false);
  const now = useNow(15000);
  const copy = useCopy();

  const today = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const sorted = [...schedule].sort(byTime);
  const currentId = currentSlotId(sorted, now);
  const currentIndex = sorted.findIndex(s => s.id === currentId);

  const toggleEdit = () => {
    // Rows keep their place while editing, then settle into time order
    if (editing) setAll(list => [...list].sort(byTime));
    setEditing(e => !e);
  };

  return (
    <Panel title={`${copy.schedule} · ${today}`} delay={0.15} editing={editing} onToggleEdit={toggleEdit}>
      <div className="space-y-1.5">
        {editing
          ? schedule.map(slot => (
              <SlotEditor
                key={slot.id}
                slot={slot}
                onChange={patch => update(slot.id, patch)}
                onRemove={() => remove(slot.id)}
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

      {editing && (
        <AddButton onClick={() => add({ time: '', label: 'New block', detail: '' })}>
          Add block
        </AddButton>
      )}
    </Panel>
  );
}
