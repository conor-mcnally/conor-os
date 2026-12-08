import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList } from '../store';
import { dateKey, streakFrom, useNow } from '../time';
import { AddButton, Panel, ProgressSlider, RemoveButton, TextField } from './ui';

// Edit mode is only for naming: streaks come from "Log today" and progress
// is set on the bar itself.
function StudyEditor({ study, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-1.5 py-2">
      <TextField
        value={study.icon}
        onChange={icon => onChange({ icon })}
        aria-label="Icon"
        className="w-10 text-center text-base"
      />
      <TextField
        value={study.label}
        onChange={label => onChange({ label })}
        aria-label="Topic"
        className="flex-1"
      />
      <RemoveButton label={study.label} onClick={onRemove} />
    </div>
  );
}

function StudyView({ study, today, onChange }) {
  const copy = useCopy();
  const log = study.log ?? [];
  const doneToday = log.includes(today);
  const streak = streakFrom(log, new Date(`${today}T12:00:00`));

  const toggleToday = () =>
    onChange({ log: doneToday ? log.filter(d => d !== today) : [...log, today] });

  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-subtle text-lg">
        {study.icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm text-ink">{study.label}</span>
          <span className="shrink-0 text-xs font-semibold tabular-nums text-ink">{study.progress}%</span>
        </div>
        <ProgressSlider
          value={study.progress}
          onChange={progress => onChange({ progress })}
          label={`${study.label} progress`}
        />
        <div className={`text-xs ${streak > 0 ? 'font-medium text-warn' : 'text-ink-faint'}`}>
          {streak > 0 ? copy.streak(streak) : copy.noStreak}
        </div>
      </div>

      <button
        type="button"
        onClick={toggleToday}
        aria-pressed={doneToday}
        title={doneToday ? 'Logged for today (click to undo)' : 'Log that you studied today'}
        className={`shrink-0 self-start rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          doneToday
            ? 'bg-success text-on-accent'
            : 'border border-line-strong text-ink-muted hover:border-accent hover:text-accent'
        }`}
      >
        {doneToday ? `✓ ${copy.loggedToday}` : copy.logToday}
      </button>
    </div>
  );
}

export default function StudiesPanel() {
  const [studies, { add, update, remove }] = useList('studies');
  const [editing, setEditing] = useState(false);
  const copy = useCopy();
  const today = dateKey(useNow(60000));

  return (
    <Panel title={copy.learning} delay={0.35} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      <div className="divide-y divide-line">
        {studies.map(s =>
          editing ? (
            <StudyEditor
              key={s.id}
              study={s}
              onChange={patch => update(s.id, patch)}
              onRemove={() => remove(s.id)}
            />
          ) : (
            <StudyView key={s.id} study={s} today={today} onChange={patch => update(s.id, patch)} />
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => add({ label: copy.newTopic, progress: 0, icon: '📚', log: [] })}>
          {copy.addTopic}
        </AddButton>
      )}
    </Panel>
  );
}
