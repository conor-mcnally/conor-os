import React, { useState } from 'react';
import { useList } from '../store';
import { AddButton, Panel, RemoveButton, TextField } from './ui';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function Pip({ on, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      title={label}
      className={`size-4 rounded border transition-colors ${
        on ? 'border-accent bg-accent' : 'border-line-strong bg-surface hover:border-accent'
      }`}
    />
  );
}

export default function HabitsPanel() {
  const [habits, { add, update, remove }] = useList('habits');
  const [editing, setEditing] = useState(false);

  const togglePip = (id, day) =>
    update(id, h => ({ pips: h.pips.map((on, i) => (i === day ? !on : on)) }));

  return (
    <Panel title="Daily Rites" delay={0.05} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      {!editing && habits.length > 0 && (
        <div className="mb-1.5 flex justify-end gap-1" aria-hidden>
          {DAYS.map(day => (
            <span key={day} className="w-4 text-center text-xs font-medium text-ink-faint">{day[0]}</span>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {habits.map(habit =>
          editing ? (
            <div key={habit.id} className="flex items-center gap-1.5">
              <TextField
                value={habit.label}
                onChange={label => update(habit.id, { label })}
                aria-label="Habit name"
                className="flex-1"
              />
              <RemoveButton label={habit.label} onClick={() => remove(habit.id)} />
            </div>
          ) : (
            <div key={habit.id} className="flex items-center justify-between gap-2">
              <span className="text-sm text-ink">{habit.label}</span>
              <div className="flex gap-1">
                {habit.pips.map((on, day) => (
                  <Pip
                    key={day}
                    on={on}
                    label={`${habit.label}, ${DAYS[day]}`}
                    onClick={() => togglePip(habit.id, day)}
                  />
                ))}
              </div>
            </div>
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => add({ label: 'New rite', pips: Array(7).fill(false) })}>
          Add rite
        </AddButton>
      )}
    </Panel>
  );
}
