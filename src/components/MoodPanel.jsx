import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useSection } from '../store';
import { addDays, dateKey, useNow } from '../time';
import { Panel } from './ui';

// A basic daily mood: pick a face, add a note if you like. One entry per day,
// kept forever in `moods` (the weekly review can use it later).

export const MOODS = [
  { score: 1, emoji: '😞', label: 'Awful' },
  { score: 2, emoji: '😕', label: 'Low' },
  { score: 3, emoji: '😐', label: 'Okay' },
  { score: 4, emoji: '🙂', label: 'Good' },
  { score: 5, emoji: '😄', label: 'Great' },
];
const moodFor = (score) => MOODS.find(m => m.score === score);

export default function MoodPanel() {
  const [moods, setMoods] = useSection('moods');
  const copy = useCopy();
  const today = dateKey(useNow(60 * 1000));
  const entry = moods.find(m => m.date === today);
  const [note, setNote] = useState(null); // text being typed, or null

  // Set fields on today's entry (creating it if needed)
  const setToday = (patch) => setMoods(list => {
    const existing = list.find(m => m.date === today);
    if (existing) return list.map(m => (m.date === today ? { ...m, ...patch } : m));
    return [...list, { date: today, score: null, note: '', ...patch }];
  });

  const pick = (score) => setToday({ score: entry?.score === score ? null : score });
  const saveNote = () => {
    if (note !== null && note.trim() !== (entry?.note ?? '')) setToday({ note: note.trim() });
    setNote(null);
  };

  // The last 7 days, oldest first
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map(day => ({
    day,
    letter: new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'narrow' }),
    mood: moodFor(moods.find(m => m.date === day)?.score),
  }));
  const scores = week.map(d => d.mood?.score).filter(Boolean);
  const average = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;

  return (
    <Panel title={copy.mood} delay={0.1}>
      <p className="mb-2 text-sm text-ink-muted">How are you feeling today?</p>
      <div className="flex justify-between gap-1" role="radiogroup" aria-label="Today's mood">
        {MOODS.map(m => {
          const on = entry?.score === m.score;
          return (
            <button
              key={m.score}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => pick(m.score)}
              title={on ? `${m.label} (click to clear)` : m.label}
              className={`flex flex-1 flex-col items-center rounded-lg py-1.5 transition-colors ${
                on ? 'bg-accent-soft ring-2 ring-accent' : 'hover:bg-subtle'
              }`}
            >
              <span className={`text-2xl leading-none ${entry?.score && !on ? 'opacity-40' : ''}`}>{m.emoji}</span>
              <span className={`mt-1 text-xs ${on ? 'font-semibold text-accent' : 'text-ink-muted'}`}>{m.label}</span>
            </button>
          );
        })}
      </div>

      <input
        type="text"
        value={note ?? entry?.note ?? ''}
        onChange={e => setNote(e.target.value)}
        onBlur={saveNote}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
        placeholder="Add a note (optional)"
        aria-label="Mood note"
        className="mt-2.5 w-full rounded-md border border-line-strong bg-surface px-2 py-1 text-sm text-ink outline-none placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent/20"
      />

      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="flex gap-1" aria-label="Last 7 days">
          {week.map(d => (
            <div key={d.day} className="flex w-7 flex-col items-center" title={d.mood ? `${d.day}: ${d.mood.label}` : `${d.day}: not logged`}>
              <span className="text-base leading-none">{d.mood ? d.mood.emoji : <span className="text-ink-faint">·</span>}</span>
              <span className={`mt-1 text-xs ${d.day === today ? 'font-bold text-accent' : 'text-ink-faint'}`}>{d.letter}</span>
            </div>
          ))}
        </div>
        <div className="text-right text-xs text-ink-muted">
          {average ? <>Week: {moodFor(Math.round(average)).emoji} {average.toFixed(1)}</> : 'No moods this week'}
        </div>
      </div>
    </Panel>
  );
}
