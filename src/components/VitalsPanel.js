import React, { useState } from 'react';
import { useSection } from '../store';
import { InlineEdit, NumberField, Panel, ProgressBar } from './ui';

const CARDS = [
  { key: 'steps',    label: 'Steps' },
  { key: 'sleep',    label: 'Slumber' },
  { key: 'water',    label: 'Water' },
  { key: 'calories', label: 'Nourishment' },
];

const format = n => (n >= 1000 ? n.toLocaleString() : n);

function VitalCard({ label, value, target, unit, editing, onChange }) {
  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  const valueColor = pct >= 80 ? 'text-ice' : pct >= 50 ? 'text-ink' : 'text-ink-muted';

  return (
    <div className="border border-edge-faint bg-card/55 p-2 text-center">
      <div className="mb-[3px] font-title text-[8px] uppercase tracking-[2px] text-ink-dim">
        {label}
      </div>
      <div className={`mb-0.5 font-title text-[16px] ${valueColor}`}>
        <InlineEdit
          type="number"
          min={0}
          value={value}
          onSave={v => onChange('value', v)}
          label={`${label} value`}
          inputClassName="w-20 text-center text-[14px]"
        >
          {format(value)}
        </InlineEdit>
      </div>
      {editing ? (
        <label className="flex items-center justify-center gap-1 text-[10px] italic text-ink-dim">
          target
          <NumberField
            min={0}
            value={target}
            onChange={v => onChange('target', v)}
            className="w-14 text-center text-[10px]"
          />
          {unit}
        </label>
      ) : (
        <div className="text-[10px] italic text-ink-dim">
          {unit !== 'steps' ? `of ${target}${unit}` : `/ ${format(target)}`}
        </div>
      )}
      <ProgressBar value={pct} className="mt-[5px]" />
    </div>
  );
}

export default function VitalsPanel() {
  const [vitals, setVitals] = useSection('vitals');
  const [editing, setEditing] = useState(false);

  const setField = (key, field, value) =>
    setVitals(v => ({ ...v, [key]: { ...v[key], [field]: value } }));

  return (
    <Panel title="Vitals & Endurance" delay={0.1} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      <div className="grid grid-cols-2 gap-[7px]">
        {CARDS.map(({ key, label }) => (
          <VitalCard
            key={key}
            label={label}
            {...vitals[key]}
            editing={editing}
            onChange={(field, value) => setField(key, field, value)}
          />
        ))}
      </div>

      <div className="mt-2.5 text-center text-[11px] italic tracking-[1px] text-ink-dim">
        Click a number to log it · Garmin sync coming soon
      </div>
    </Panel>
  );
}
