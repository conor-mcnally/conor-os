import React, { useState } from 'react';
import { useSection } from '../store';
import { ago, useGarmin } from '../garmin';
import { InlineEdit, NumberField, Panel, ProgressBar } from './ui';

// `garmin` picks the card's value out of today's Garmin data (null = not available).
// Nourishment stays manual: Garmin tracks calories burned, not eaten.
const CARDS = [
  { key: 'steps',    label: 'Steps',       garmin: g => g.steps },
  { key: 'sleep',    label: 'Slumber',     garmin: g => g.sleepHours },
  { key: 'water',    label: 'Water',       garmin: g => (g.waterLitres > 0 ? g.waterLitres : null) },
  { key: 'calories', label: 'Nourishment' },
];

const titleCase = s => s.toLowerCase().replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());

// Extra Garmin-only stats shown under the cards
const EXTRAS = [
  { label: 'Resting HR',   value: g => g.restingHr,   unit: 'bpm' },
  {
    // Last night's average, or the 7-day average if there's no reading from last night
    label: 'HRV',
    value: g => g.hrv ?? g.hrvWeekly,
    unit: 'ms',
    note: g => [g.hrv == null && '7-day avg', g.hrvStatus && titleCase(g.hrvStatus)].filter(Boolean).join(' · '),
  },
  { label: 'Body Battery', value: g => g.bodyBattery },
  { label: 'Sleep score',  value: g => g.sleepScore },
  { label: 'Stress',       value: g => g.stress },
  { label: 'Active kcal',  value: g => g.activeCalories },
];

const format = n => (n >= 1000 ? n.toLocaleString() : n);

function VitalCard({ label, value, target, unit, fromGarmin, editing, onChange }) {
  const shown = fromGarmin ?? value;
  const pct = target > 0 ? Math.min(100, Math.round((shown / target) * 100)) : 0;
  const color = pct >= 80 ? 'storm' : pct >= 50 ? 'ice' : 'gold';

  return (
    <div className="rounded-lg bg-subtle p-3">
      <div className="flex items-center justify-between gap-1 text-xs font-medium text-ink-muted">
        {label}
        {fromGarmin != null && <span className="text-accent" title="From Garmin">Garmin</span>}
      </div>
      <div className="mt-0.5 text-2xl font-semibold tabular-nums text-ink">
        {fromGarmin != null ? (
          format(fromGarmin)
        ) : (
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
        )}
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

function SyncNote({ garmin }) {
  const now = new Date();
  switch (garmin.status) {
    case 'ok':
      return <>Synced from Garmin {ago(garmin.syncedAt, now)}</>;
    case 'stale':
      return (
        <span className="text-warn">
          Garmin last synced {ago(garmin.syncedAt, now)}. Is <code>npm run garmin</code> running?
        </span>
      );
    case 'missing':
      return <>Click a number to log it · Garmin not connected (see README)</>;
    default:
      return null;
  }
}

export default function VitalsPanel() {
  const [vitals, setVitals] = useSection('vitals');
  const [editing, setEditing] = useState(false);
  const garmin = useGarmin();
  const g = garmin.data; // today's Garmin numbers, or null

  const setField = (key, field, value) =>
    setVitals(v => ({ ...v, [key]: { ...v[key], [field]: value } }));

  const extras = g ? EXTRAS.filter(x => x.value(g) != null) : [];

  return (
    <Panel title="Vitals & Endurance" delay={0.1} editing={editing} onToggleEdit={() => setEditing(e => !e)}>
      <div className="grid grid-cols-2 gap-2">
        {CARDS.map(({ key, label, garmin: pick }) => (
          <VitalCard
            key={key}
            label={label}
            {...vitals[key]}
            fromGarmin={g && pick ? pick(g) ?? null : null}
            editing={editing}
            onChange={(field, value) => setField(key, field, value)}
          />
        ))}
      </div>

      {extras.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          {extras.map(x => (
            <div key={x.label} className="rounded-lg border border-line px-2 py-1.5">
              <div className="text-xs text-ink-muted">{x.label}</div>
              <div className="text-sm font-semibold tabular-nums text-ink">
                {format(x.value(g))}
                {x.unit && <span className="ml-0.5 text-xs font-normal text-ink-muted">{x.unit}</span>}
              </div>
              {x.note?.(g) && <div className="text-xs text-ink-faint">{x.note(g)}</div>}
            </div>
          ))}
        </div>
      )}

      <p className="mt-3 text-center text-xs text-ink-faint">
        <SyncNote garmin={garmin} />
      </p>
    </Panel>
  );
}
