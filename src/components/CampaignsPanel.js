import React from 'react';
import { CAMPAIGNS } from '../data';

export default function CampaignsPanel() {
  return (
    <div className="panel animate-in" style={{ animationDelay: '0.25s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Long Campaigns</div>

      {CAMPAIGNS.map((c, i) => (
        <div key={c.id} className={i < CAMPAIGNS.length - 1 ? 'mb-[12px]' : ''}>
          <div className="flex justify-between mb-[4px]">
            <span className="italic text-[12px] text-[var(--text-main)]">
              {c.label}
            </span>
            <span className="text-[11px] text-[var(--ice)]" style={{ fontFamily: 'var(--font-title)' }}>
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