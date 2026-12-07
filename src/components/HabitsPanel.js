import React from 'react';
import { HABITS } from '../data';
import { Panel } from './ui';

function Pip({ on, half }) {
  const state = on
    ? 'border-ice bg-ice-dim'
    : half
      ? 'border-edge-glow bg-ice-dim/30'
      : 'border-edge bg-well/80';
  return <div className={`size-[9px] rotate-45 border transition-colors ${state}`} />;
}

export default function HabitsPanel() {
  return (
    <Panel title="Daily Rites" delay={0.05}>
      <div className="space-y-[9px]">
        {HABITS.map(habit => (
          <div key={habit.id} className="flex items-center justify-between">
            <span className="text-[13px] italic text-ink">{habit.label}</span>
            <div className="flex gap-[3px]">
              {habit.pips.map((on, j) => (
                <Pip key={j} on={on} half={false} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
