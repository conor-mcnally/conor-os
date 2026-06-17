import React from 'react';
import { VITALS } from '../data';

function VitalCard({ label, value, target, unit }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-faint)] p-[8px] text-center">
      <div
        className="text-[8px] tracking-[2px] text-[var(--text-dim)] uppercase mb-[3px]"
        style={{ fontFamily: 'var(--font-title)' }}
      >
        {label}
      </div>
      <div
        className={`text-[16px] mb-[2px] ${pct >= 80 ? 'text-[var(--ice)]' : pct >= 50 ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)]'}`}
        style={{ fontFamily: 'var(--font-title)' }}
      >
        {typeof value === 'number' && value >= 1000 ? value.toLocaleString() : value}
      </div>
      <div className="italic text-[10px] text-[var(--text-dim)]">
        {unit !== 'steps' ? `of ${target}${unit}` : `/ ${target.toLocaleString()}`}
      </div>
      <div className="xp-track mt-[5px]">
        <div className="xp-fill ice" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function VitalsPanel() {
  return (
    <div className="panel animate-in" style={{ animationDelay: '0.1s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Vitals &amp; Endurance</div>

      <div className="grid grid-cols-2 gap-[7px]">
        <VitalCard label="Steps"       {...VITALS.steps}    />
        <VitalCard label="Slumber"     {...VITALS.sleep}    />
        <VitalCard label="Water"       {...VITALS.water}    />
        <VitalCard label="Nourishment" {...VITALS.calories} />
      </div>

      <div className="mt-[10px] italic text-[11px] text-[var(--text-dim)] text-center tracking-[1px]">
        Garmin sync — coming soon
      </div>
    </div>
  );
}