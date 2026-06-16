import React from 'react';
import { VITALS } from '../data';

function VitalCard({ label, value, target, unit }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-faint)',
      padding: '8px',
      textAlign: 'center',
    }}>
      <div style={{
        fontFamily: 'var(--font-title)',
        fontSize: 8,
        letterSpacing: 2,
        color: 'var(--text-dim)',
        textTransform: 'uppercase',
        marginBottom: 3,
      }}>
        {label}
      </div>
      <div style={{
        fontFamily: 'var(--font-title)',
        fontSize: 16,
        color: pct >= 80 ? 'var(--ice)' : pct >= 50 ? 'var(--text-main)' : 'var(--text-muted)',
        marginBottom: 2,
      }}>
        {typeof value === 'number' && value >= 1000
          ? value.toLocaleString()
          : value}
      </div>
      <div style={{ fontStyle: 'italic', fontSize: 10, color: 'var(--text-dim)' }}>
        {unit !== 'steps' ? `of ${target}${unit}` : `/ ${target.toLocaleString()}`}
      </div>
      <div className="xp-track" style={{ marginTop: 5 }}>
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

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 7,
      }}>
        <VitalCard label="Steps"       {...VITALS.steps}    />
        <VitalCard label="Slumber"     {...VITALS.sleep}    />
        <VitalCard label="Water"       {...VITALS.water}    />
        <VitalCard label="Nourishment" {...VITALS.calories} />
      </div>

      <div style={{
        marginTop: 10,
        fontStyle: 'italic',
        fontSize: 11,
        color: 'var(--text-dim)',
        textAlign: 'center',
        letterSpacing: 1,
      }}>
        Garmin sync — coming soon
      </div>
    </div>
  );
}
