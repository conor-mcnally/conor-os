import React, { useState } from 'react';
import { useList } from '../store';
import { AddButton, NumberField, Panel, RemoveButton, TextField } from './ui';

function StudyEditor({ study, onChange, onRemove }) {
  return (
    <div className="space-y-1.5 py-2">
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
          aria-label="Study"
          className="flex-1"
        />
        <RemoveButton label={study.label} onClick={onRemove} />
      </div>
      <div className="flex items-center gap-1.5 pl-[46px] text-xs text-ink-muted">
        Streak
        <NumberField
          min={0}
          value={study.streak}
          onChange={streak => onChange({ streak })}
          aria-label="Streak in days"
          className="w-12 py-0.5 text-right text-xs"
        />
        days · Progress
        <NumberField
          min={0}
          max={100}
          value={study.progress}
          onChange={progress => onChange({ progress })}
          aria-label="Progress percent"
          className="w-12 py-0.5 text-right text-xs"
        />
        %
      </div>
    </div>
  );
}

function StudyView({ study }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-subtle text-lg">
        {study.icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-sm text-ink">{study.label}</div>
        <div className={`text-xs ${study.streak > 0 ? 'font-medium text-warn' : 'text-ink-faint'}`}>
          {study.streak > 0 ? `${study.streak}-day vigil` : 'No vigil kept'}
        </div>
      </div>

      <div className="shrink-0 text-sm font-semibold tabular-nums text-ink">{study.progress}%</div>
    </div>
  );
}

export default function StudiesPanel() {
  const [studies, { add, update, remove }] = useList('studies');
  const [editing, setEditing] = useState(false);

  return (
    <Panel title="Arcane Studies" delay={0.35} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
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
            <StudyView key={s.id} study={s} />
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => add({ label: 'New study', streak: 0, progress: 0, icon: '📜' })}>
          Add study
        </AddButton>
      )}
    </Panel>
  );
}
