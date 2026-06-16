import React from 'react';
import { CAMPAIGNS } from '../data';

export default function CampaignsPanel() {
  return (
    <div className="panel animate-in" style={{ animationDelay: '0.25s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Long Campaigns</div>

      {CAMPAIGNS.map((c, i) => (
        <div key={c.id} style={{ marginBottom: i < CAMPAIGNS.length - 1 ? 12 : 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontStyle: 'italic', fontSize: 12, color: 'var(--text-main)' }}>
              {c.label}
            </span>
            <span style={{
              fontFamily: 'var(--font-title)',
              fontSize: 11,
              color: 'var(--ice)',
            }}>
              {c.progress}%
            </span>
          </div>
          <div className="xp-track">
            <div className={`xp-fill ${c.color}`} style={{ width: `${c.progress}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
