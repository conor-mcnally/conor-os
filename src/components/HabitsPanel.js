import React from 'react';
import { HABITS } from '../data';

function Pip({ on, half }) {
  return (
    <div className={`pip${on ? ' on' : half ? ' half' : ''}`} />
  );
}

export default function HabitsPanel() {
  return (
    <div className="panel animate-in" style={{ animationDelay: '0.05s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Daily Rites</div>

      {HABITS.map((habit, i) => (
        <div key={habit.id} style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: i < HABITS.length - 1 ? 9 : 0,
        }}>
          <span style={{ fontStyle: 'italic', fontSize: 13, color: 'var(--text-main)' }}>
            {habit.label}
          </span>
          <div style={{ display: 'flex', gap: 3 }}>
            {habit.pips.map((on, j) => (
              <Pip key={j} on={on} half={false} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
