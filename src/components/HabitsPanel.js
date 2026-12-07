import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList, useSection } from '../store';
import { dayIndex, useNow } from '../time';
import { AddButton, Panel, RemoveButton, TextField } from './ui';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function Pip({ on, label, isToday, isFuture, onClick }) {
  // Days still to come can't be ticked yet (but a stray tick can be cleared)
  const locked = isFuture && !on;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locked}
      aria-label={label}
      aria-pressed={on}
      title={locked ? `${label} (not yet)` : label}
      className={`size-4 rounded border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        on ? 'border-accent bg-accent' : 'border-line-strong bg-surface enabled:hover:border-accent'
      } ${isToday ? 'ring-2 ring-accent/30 ring-offset-1' : ''}`}
    />
  );
}

// "2026-12-07" → "7 Dec"
function shortDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function HabitsPanel() {
  const [habits, { add, update, remove }] = useList('habits');
  const [week] = useSection('habitsWeek');
  const [editing, setEditing] = useState(false);
  const copy = useCopy();
  const today = dayIndex(useNow(60000));

  const togglePip = (id, day) =>
    update(id, h => ({ pips: h.pips.map((on, i) => (i === day ? !on : on)) }));

  return (
    <Panel
      title={copy.habits}
      aside={`Week of ${shortDate(week)}`}
      delay={0.05}
      editing={editing}
      onToggleEdit={() => setEditing(e => !e)}
    >
      {!editing && habits.length > 0 && (
        <div className="mb-1.5 flex justify-end gap-1" aria-hidden>
          {DAYS.map((day, i) => (
            <span
              key={day}
              className={`w-4 text-center text-xs ${i === today ? 'font-bold text-accent' : 'font-medium text-ink-faint'}`}
            >
              {day[0]}
            </span>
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
                    isToday={day === today}
                    isFuture={day > today}
                    onClick={() => togglePip(habit.id, day)}
                  />
                ))}
              </div>
            </div>
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => add({ label: copy.newHabit, pips: Array(7).fill(false) })}>
          {copy.addHabit}
        </AddButton>
      )}
    </Panel>
  );
}
