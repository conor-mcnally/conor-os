import React from 'react';
import { VITALS } from '../data';
import { Panel, ProgressBar } from './ui';

function VitalCard({ label, value, target, unit }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  const valueColor = pct >= 80 ? 'text-ice' : pct >= 50 ? 'text-ink' : 'text-ink-muted';

  return (
    <div className="border border-edge-faint bg-card/55 p-2 text-center">
      <div className="mb-[3px] font-title text-[8px] uppercase tracking-[2px] text-ink-dim">
        {label}
      </div>
      <div className={`mb-0.5 font-title text-[16px] ${valueColor}`}>
        {typeof value === 'number' && value >= 1000 ? value.toLocaleString() : value}
      </div>
      <div className="text-[10px] italic text-ink-dim">
        {unit !== 'steps' ? `of ${target}${unit}` : `/ ${target.toLocaleString()}`}
      </div>
      <ProgressBar value={pct} className="mt-[5px]" />
    </div>
  );
}

export default function VitalsPanel() {
  return (
    <Panel title="Vitals & Endurance" delay={0.1}>
      <div className="grid grid-cols-2 gap-[7px]">
        <VitalCard label="Steps"       {...VITALS.steps}    />
        <VitalCard label="Slumber"     {...VITALS.sleep}    />
        <VitalCard label="Water"       {...VITALS.water}    />
        <VitalCard label="Nourishment" {...VITALS.calories} />
      </div>

      <div className="mt-2.5 text-center text-[11px] italic tracking-[1px] text-ink-dim">
        Garmin sync — coming soon
      </div>
    </Panel>
  );
}
