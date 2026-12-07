import React, { useState } from 'react';
import { useList } from '../store';
import { AddButton, Panel, RemoveButton, TextField } from './ui';

function SlotView({ slot }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className={`min-w-[38px] pt-1 font-title text-[10px] tracking-[1px] ${slot.active ? 'text-ice' : 'text-ink-dim'}`}>
        {slot.time}
      </div>
      <div
        className={`flex-1 border-l-2 px-[9px] py-1 text-[12px] italic ${
          slot.active
            ? 'border-ice bg-[rgb(40_70_110/0.3)] text-ink-bright'
            : 'border-edge bg-card/50 text-ink-muted'
        }`}
      >
        {slot.active && (
          <span className="font-title text-[10px] font-semibold not-italic text-ice">
            NOW →{' '}
          </span>
        )}
        <span className={`font-semibold not-italic ${slot.active ? 'text-ice' : 'text-ink'}`}>
          {slot.label}
        </span>
        {slot.detail && (
          <span className={slot.active ? 'text-ink' : 'text-ink-muted'}>
            {' '}— {slot.detail}
          </span>
        )}
      </div>
    </div>
  );
}

function SlotEditor({ slot, onChange, onToggleNow, onRemove }) {
  return (
    <div className="flex items-center gap-1.5 text-[12px]">
      <TextField
        value={slot.time}
        onChange={time => onChange({ time })}
        aria-label="Time"
        placeholder="time"
        className="w-12 font-title text-[10px]"
      />
      <TextField
        value={slot.label}
        onChange={label => onChange({ label })}
        aria-label="Block name"
        placeholder="block"
        className="flex-1 font-semibold"
      />
      <TextField
        value={slot.detail}
        onChange={detail => onChange({ detail })}
        aria-label="Detail"
        placeholder="detail"
        className="flex-1 italic"
      />
      <button
        type="button"
        onClick={onToggleNow}
        aria-pressed={slot.active}
        title="Mark as the current block"
        className={`shrink-0 border px-1.5 py-0.5 font-title text-[8px] uppercase tracking-[1px] transition-colors ${
          slot.active ? 'border-ice text-ice' : 'border-edge text-ink-dim hover:text-ice'
        }`}
      >
        now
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
          add block
        </AddButton>
      )}
    </Panel>
  );
}
