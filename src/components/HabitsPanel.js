import React, { useState } from 'react';
import { useCopy } from '../copy';
import { emojiFor, habitEmoji } from '../emoji';
import { useList, useSection } from '../store';
import { addDays, dayIndex, streakFrom, useNow } from '../time';
import { AddButton, LogButton, named, Panel, RemoveButton, TextField } from './ui';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// One day of this week. Green when done, ringed for today, faded for days
// still to come. Past days can be clicked to fill in a day you forgot.
function DayDot({ day, on, isToday, isFuture, habit, onClick }) {
  const locked = isFuture && !on; // can't tick a day that hasn't happened (a stray tick can be cleared)
  const label = `${habit}, ${day}`;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locked}
      aria-label={label}
      aria-pressed={on}
      title={locked ? `${day} (not yet)` : on ? `${label}: done (click to undo)` : label}
      className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
        on
          ? 'bg-success text-on-accent'
          : locked
            ? 'bg-subtle text-ink-faint opacity-50'
            : 'bg-subtle text-ink-muted hover:bg-line hover:text-ink'
      } ${isToday ? 'ring-2 ring-accent ring-offset-1 ring-offset-surface' : ''}`}
    >
      {day[0]}
    </button>
  );
}

// Every day a habit was done: this week's pips plus past weeks in the archive
function doneDays(habit, week, archive) {
  const days = [];
  const add = (weekStart, pips) => pips.forEach((on, i) => { if (on) days.push(addDays(weekStart, i)); });
  add(week, habit.pips);
  for (const past of archive.habits) {
    const old = past.habits.find(h => h.id === habit.id);
    if (old) add(past.week, old.pips);
  }
  return days;
}

// "2026-12-07" → "7 Dec"
function shortDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function HabitsPanel() {
  const [habits, { add, update, remove, setAll }] = useList('habits');
  const [focusId, setFocusId] = useState(null); // newly added habit, to focus its name
  const [week] = useSection('habitsWeek');
  const [archive] = useSection('archive');
  const [editing, setEditing] = useState(false);
  const copy = useCopy();
  const now = useNow(60000);
  const today = dayIndex(now);

  const togglePip = (id, day) =>
    update(id, h => ({ pips: h.pips.map((on, i) => (i === day ? !on : on)) }));

  return (
    <Panel
      title={copy.habits}
      aside={`Week of ${shortDate(week)}`}
      delay={0.05}
      editing={editing}
      onToggleEdit={() => { if (editing) setAll(list => list.filter(named)); setFocusId(null); setEditing(e => !e); }}
    >
      <div className={editing ? 'space-y-2' : 'divide-y divide-line'}>
        {habits.map(habit => {
          if (editing) {
            return (
              <div key={habit.id} className="flex items-center gap-1.5">
                {/* Emoji: leave empty to pick one from the name */}
                <TextField
                  value={habit.icon ?? ''}
                  onChange={icon => update(habit.id, { icon })}
                  aria-label="Emoji"
                  title="Emoji (leave empty to pick one from the name)"
                  placeholder={emojiFor(habit.label)}
                  className="w-10 text-center text-base"
                />
                <TextField
                  value={habit.label}
                  onChange={label => update(habit.id, { label })}
                  aria-label="Habit name"
                  placeholder={copy.newHabit}
                  autoFocus={habit.id === focusId}
                  className="flex-1"
                />
                <RemoveButton label={habit.label} onClick={() => remove(habit.id)} />
              </div>
            );
          }

          const streak = streakFrom(doneDays(habit, week, archive), now);
          return (
            <div key={habit.id} className="py-2">
              <div className="flex items-start gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-subtle text-lg" aria-hidden>
                  {habitEmoji(habit)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-ink">{habit.label}</div>
                  <div className={`text-xs ${streak > 0 ? 'font-medium text-warn' : 'text-ink-faint'}`}>
                    {streak > 0 ? copy.streak(streak) : copy.noStreak}
                  </div>
                </div>
                <LogButton
                  done={habit.pips[today]}
                  onClick={() => togglePip(habit.id, today)}
                  label={copy.habitLog}
                  doneLabel={copy.habitLogged}
                  title={habit.pips[today] ? 'Done today (click to undo)' : `Mark ${habit.label} as done today`}
                />
              </div>
              <div className="mt-1.5 flex gap-1 pl-[46px]">
                {habit.pips.map((on, day) => (
                  <DayDot
                    key={DAYS[day]}
                    day={DAYS[day]}
                    on={on}
                    isToday={day === today}
                    isFuture={day > today}
                    habit={habit.label}
                    onClick={() => togglePip(habit.id, day)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <AddButton onClick={() => setFocusId(add({ label: '', pips: Array(7).fill(false) }))}>
          {copy.addHabit}
        </AddButton>
      )}
    </Panel>
  );
}
