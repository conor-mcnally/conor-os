import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useList } from '../store';
import { dateKey, streakFrom, useNow } from '../time';
import { AddButton, LogButton, named, NumberField, Panel, ProgressBar, RemoveButton, TextField } from './ui';

// Each topic has a streak (from "Log today") and an optional target:
//   days  — logged days count towards it, e.g. 12 of 30 days
//   units — counted with a +1 button, e.g. 7 of 24 lessons
const TARGET_TYPES = [
  { id: null,    label: 'None' },
  { id: 'days',  label: 'Days' },
  { id: 'units', label: 'Units' },
];
const DEFAULT_TARGET = {
  days:  { type: 'days', total: 30 },
  units: { type: 'units', total: 10, unit: 'lessons', done: 0 },
};

// How far along a topic is, or null if it has no target
function progressOf(study) {
  const t = study.target;
  if (!t || !(t.total > 0)) return null;
  const done = t.type === 'days' ? (study.log ?? []).length : t.done ?? 0;
  return { done, total: t.total, unit: t.type === 'days' ? 'days' : t.unit || 'units' };
}

function StudyEditor({ study, onChange, onRemove, placeholder, focus }) {
  const t = study.target;
  const setTarget = (patch) => onChange({ target: { ...t, ...patch } });

  return (
    <div className="space-y-2 py-2">
      <div className="flex items-center gap-1.5">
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
          placeholder={placeholder}
          autoFocus={focus}
          className="flex-1"
        />
        <RemoveButton label={study.label} onClick={onRemove} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pl-[46px] text-xs text-ink-muted">
        <span>Target</span>
        <div className="flex rounded-md border border-line p-0.5" role="radiogroup" aria-label={`${study.label} target`}>
          {TARGET_TYPES.map(type => {
            const on = (t?.type ?? null) === type.id;
            return (
              <button
                key={type.label}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange({ target: type.id ? (t?.type === type.id ? t : DEFAULT_TARGET[type.id]) : null })}
                className={`rounded px-2 py-0.5 font-medium transition-colors ${on ? 'bg-accent text-on-accent' : 'hover:text-ink'}`}
              >
                {type.label}
              </button>
            );
          })}
        </div>

        {t?.type === 'days' && (
          <>
            <NumberField min={1} value={t.total} onChange={total => setTarget({ total })} aria-label="Target days" className="w-14 py-0.5 text-right text-xs" />
            days
          </>
        )}
        {t?.type === 'units' && (
          <>
            <NumberField min={0} value={t.done ?? 0} onChange={done => setTarget({ done })} aria-label="Done so far" className="w-12 py-0.5 text-right text-xs" />
            of
            <NumberField min={1} value={t.total} onChange={total => setTarget({ total })} aria-label="Target total" className="w-12 py-0.5 text-right text-xs" />
            <TextField value={t.unit ?? ''} onChange={unit => setTarget({ unit })} aria-label="Unit name" placeholder="lessons" className="w-20 py-0.5 text-xs" />
          </>
        )}
      </div>
    </div>
  );
}

function StudyView({ study, today, onChange }) {
  const copy = useCopy();
  const log = study.log ?? [];
  const doneToday = log.includes(today);
  const streak = streakFrom(log, new Date(`${today}T12:00:00`));
  const progress = progressOf(study);
  const complete = progress && progress.done >= progress.total;

  const toggleToday = () =>
    onChange({ log: doneToday ? log.filter(d => d !== today) : [...log, today] });
  const addUnit = () =>
    onChange({ target: { ...study.target, done: (study.target.done ?? 0) + 1 } });

  return (
    <div className="flex items-start gap-3 py-2">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-subtle text-lg">
        {study.icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm text-ink">{study.label}</div>
        <div className={`text-xs ${streak > 0 ? 'font-medium text-warn' : 'text-ink-faint'}`}>
          {streak > 0 ? copy.streak(streak) : copy.noStreak}
        </div>

        {progress && (
          <div className="mt-1.5">
            <ProgressBar value={(progress.done / progress.total) * 100} color={complete ? 'storm' : 'ice'} />
            <div className="mt-1 flex items-center gap-2 text-xs text-ink-muted">
              <span className="tabular-nums">
                {complete ? `${copy.targetDone} · ` : ''}{copy.count(progress.done, progress.total, progress.unit)}
              </span>
              {study.target.type === 'units' && !complete && (
                <button
                  type="button"
                  onClick={addUnit}
                  aria-label={`Add one ${progress.unit.replace(/s$/, '')} to ${study.label}`}
                  className="rounded px-1.5 font-semibold text-accent transition-colors hover:bg-accent-soft"
                >
                  +1
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <LogButton
        done={doneToday}
        onClick={toggleToday}
        label={copy.logToday}
        doneLabel={copy.loggedToday}
        title={doneToday ? 'Logged for today (click to undo)' : 'Log that you studied today'}
      />
    </div>
  );
}

export default function StudiesPanel() {
  const [studies, { add, update, remove, setAll }] = useList('studies');
  const [focusId, setFocusId] = useState(null); // newly added topic, to focus its name
  const [editing, setEditing] = useState(false);
  const copy = useCopy();
  const today = dateKey(useNow(60000));

  return (
    <Panel title={copy.learning} delay={0.35} editing={editing} onToggleEdit={() => { if (editing) setAll(list => list.filter(named)); setFocusId(null); setEditing(e => !e); }}>
      <div className="divide-y divide-line">
        {studies.map(s =>
          editing ? (
            <StudyEditor
              key={s.id}
              study={s}
              onChange={patch => update(s.id, patch)}
              onRemove={() => remove(s.id)}
              placeholder={copy.newTopic}
              focus={s.id === focusId}
            />
          ) : (
            <StudyView key={s.id} study={s} today={today} onChange={patch => update(s.id, patch)} />
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => setFocusId(add({ label: '', icon: '📚', log: [], target: DEFAULT_TARGET.days }))}>
          {copy.addTopic}
        </AddButton>
      )}
    </Panel>
  );
}
