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
  const color = pct >= 80 ? 'storm' : pct >= 50 ? 'ice' : 'gold';

  return (
    <div className="rounded-lg bg-subtle p-3">
      <div className="text-xs font-medium text-ink-muted">{label}</div>
      <div className="mt-0.5 text-2xl font-semibold tabular-nums text-ink">
        <InlineEdit
          type="number"
          min={0}
          value={value}
          onSave={v => onChange('value', v)}
          label={`${label} value`}
          inputClassName="w-24 text-lg font-semibold"
        >
          {format(value)}
        </InlineEdit>
      </div>
      {editing ? (
        <label className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
          Target
          <NumberField
            min={0}
            value={target}
            onChange={v => onChange('target', v)}
            className="w-16 py-0.5 text-xs"
          />
          {unit}
        </label>
      ) : (
        <div className="text-xs text-ink-muted">
          of {format(target)} {unit}
        </div>
      )}
      <ProgressBar value={pct} color={color} className="mt-2" />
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
      <div className="grid grid-cols-2 gap-2">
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

      <p className="mt-3 text-center text-xs text-ink-faint">
        Click a number to log it · Garmin sync coming soon
      </p>
    </Panel>
  );
}
