import React, { useState } from 'react';
import { useList } from '../store';
import { AddButton, Panel, RemoveButton, TextField } from './ui';

function SlotView({ slot }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-12 shrink-0 text-right text-xs font-semibold tabular-nums ${slot.active ? 'text-accent' : 'text-ink-faint'}`}>
        {slot.time}
      </div>
      <div
        className={`flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm ${
          slot.active ? 'bg-accent-soft ring-1 ring-accent/30' : 'bg-subtle'
        }`}
      >
        {slot.active && (
          <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">
            Now
          </span>
        )}
        <span className="font-medium text-ink">{slot.label}</span>
        {slot.detail && <span className="text-ink-muted">· {slot.detail}</span>}
      </div>
    </div>
  );
}

function SlotEditor({ slot, onChange, onToggleNow, onRemove }) {
  return (
    <div className="flex items-center gap-1.5">
      <TextField
        value={slot.time}
        onChange={time => onChange({ time })}
        aria-label="Time"
        placeholder="Time"
        className="w-14"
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
      <button
        type="button"
        onClick={onToggleNow}
        aria-pressed={slot.active}
        title="Mark as the current block"
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          slot.active ? 'bg-accent text-white' : 'bg-subtle text-ink-muted hover:text-accent'
        }`}
      >
        Now
      </button>
      <RemoveButton label={slot.label} onClick={onRemove} />
    </div>
  );
}

export default function SchedulePanel() {
  const [schedule, { add, update, remove, setAll }] = useList('schedule');
  const [editing, setEditing] = useState(false);

  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = days[new Date().getDay()];

  // Only one block can be "now"; clicking the current one clears it.
  const toggleNow = (id) =>
    setAll(list => list.map(s => ({ ...s, active: s.id === id ? !s.active : false })));

  return (
    <Panel
      title={`Today's Campaign · ${today}`}
      delay={0.15}
      editing={editing}
      onToggleEdit={() => setEditing(e => !e)}
    >
      <div className="space-y-1.5">
        {schedule.map(slot =>
          editing ? (
            <SlotEditor
              key={slot.id}
              slot={slot}
              onChange={patch => update(slot.id, patch)}
              onToggleNow={() => toggleNow(slot.id)}
              onRemove={() => remove(slot.id)}
            />
          ) : (
            <SlotView key={slot.id} slot={slot} />
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => add({ time: '', label: 'New block', detail: '', active: false })}>
          Add block
        </AddButton>
      )}
    </Panel>
  );
}
