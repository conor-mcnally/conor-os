import React from 'react';
import { SCHEDULE } from '../data';

export default function SchedulePanel() {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = days[new Date().getDay()];

  return (
    <div className="panel animate-in" style={{ animationDelay: '0.15s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Today's Campaign · {today}</div>

      {SCHEDULE.map((slot, i) => (
        <div key={i} style={{
          display: 'flex',
          gap: 10,
          marginBottom: i < SCHEDULE.length - 1 ? 6 : 0,
          alignItems: 'flex-start',
        }}>
          <div style={{
            fontFamily: 'var(--font-title)',
            fontSize: 10,
            color: slot.active ? 'var(--ice)' : 'var(--text-dim)',
            minWidth: 38,
            paddingTop: 4,
            letterSpacing: 1,
          }}>
            {slot.time}
          </div>
          <div style={{
            flex: 1,
            padding: '4px 9px',
            background: slot.active ? 'rgba(40,70,110,0.3)' : 'rgba(18,28,44,0.5)',
            borderLeft: `2px solid ${slot.active ? 'var(--ice)' : 'var(--border-main)'}`,
            fontSize: 12,
            color: slot.active ? 'var(--text-bright)' : 'var(--text-muted)',
            fontStyle: 'italic',
          }}>
            {slot.active && (
              <span style={{ color: 'var(--ice)', fontStyle: 'normal', fontWeight: 600, fontFamily: 'var(--font-title)', fontSize: 10 }}>
                NOW →{' '}
              </span>
            )}
            <span style={{ color: slot.active ? 'var(--ice)' : 'var(--text-main)', fontStyle: 'normal', fontWeight: 600 }}>
              {slot.label}
            </span>
            {slot.detail && (
              <span style={{ color: slot.active ? 'var(--text-main)' : 'var(--text-muted)' }}>
                {' '}— {slot.detail}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
