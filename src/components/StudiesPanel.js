import React, { useState } from 'react';
import { useList } from '../store';
import { AddButton, NumberField, Panel, RemoveButton, TextField } from './ui';

const HEX = '[clip-path:polygon(50%_0%,95%_25%,95%_75%,50%_100%,5%_75%,5%_25%)]';

function StudyEditor({ study, onChange, onRemove }) {
  return (
    <div className="space-y-1 py-1.5">
      <div className="flex items-center gap-1.5">
        <TextField
          value={study.icon}
          onChange={icon => onChange({ icon })}
          aria-label="Icon"
          className="w-9 text-center text-[14px]"
        />
        <TextField
          value={study.label}
          onChange={label => onChange({ label })}
          aria-label="Study"
          className="flex-1 text-[12px] italic"
        />
        <RemoveButton label={study.label} onClick={onRemove} />
      </div>
      <div className="flex items-center gap-1.5 pl-[42px] font-title text-[9px] tracking-[1px] text-ink-dim">
        vigil
        <NumberField
          min={0}
          value={study.streak}
          onChange={streak => onChange({ streak })}
          aria-label="Streak in days"
          className="w-10 text-right"
        />
        days · progress
        <NumberField
          min={0}
          max={100}
          value={study.progress}
          onChange={progress => onChange({ progress })}
          aria-label="Progress percent"
          className="w-10 text-right"
        />
        %
      </div>
    </div>
  );
}

function StudyView({ study }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <div className={`flex size-[30px] shrink-0 items-center justify-center border border-edge-mid bg-card/55 text-[14px] ${HEX}`}>
        {study.icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-0.5 text-[12px] italic text-ink">{study.label}</div>
        <div className={`font-title text-[9px] tracking-[1px] ${study.streak > 0 ? 'text-gold-dim' : 'text-ink-dim'}`}>
          {study.streak > 0 ? `${study.streak}-day vigil` : 'no vigil kept'}
        </div>
      </div>

      <div className="shrink-0 font-title text-[12px] text-ice">{study.progress}%</div>
    </div>
  );
}

export default function StudiesPanel() {
  const [studies, { add, update, remove }] = useList('studies');
  const [editing, setEditing] = useState(false);

  return (
    <Panel title="Arcane Studies" delay={0.35} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      <div className="divide-y divide-edge-faint">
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
          add study
        </AddButton>
      )}
    </Panel>
  );
}
