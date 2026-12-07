import React from 'react';
import { CAMPAIGNS } from '../data';
import { Panel, ProgressBar } from './ui';

export default function CampaignsPanel() {
  return (
    <Panel title="Long Campaigns" delay={0.25}>
      <div className="space-y-3">
        {CAMPAIGNS.map(c => (
          <div key={c.id}>
            <div className="mb-1 flex justify-between">
              <span className="text-[12px] italic text-ink">{c.label}</span>
              <span className="font-title text-[11px] text-ice">{c.progress}%</span>
            </div>
            <ProgressBar value={c.progress} color={c.color} />
          </div>
        ))}
      </div>
    </Panel>
  );
}
