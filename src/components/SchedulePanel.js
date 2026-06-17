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
        <div key={i} className={`flex gap-[10px] items-start ${i < SCHEDULE.length - 1 ? 'mb-[6px]' : ''}`}>
          <div
            className={`text-[10px] min-w-[38px] pt-[4px] tracking-[1px] ${slot.active ? 'text-[var(--ice)]' : 'text-[var(--text-dim)]'}`}
            style={{ fontFamily: 'var(--font-title)' }}
          >
            {slot.time}
          </div>
          <div
            className={`flex-1 px-[9px] py-[4px] italic text-[12px] border-l-2 ${slot.active ? 'bg-[rgba(40,70,110,0.3)] border-[var(--ice)] text-[var(--text-bright)]' : 'bg-[rgba(18,28,44,0.5)] border-[var(--border-main)] text-[var(--text-muted)]'}`}
          >
            {slot.active && (
              <span className="text-[var(--ice)] not-italic font-semibold text-[10px]" style={{ fontFamily: 'var(--font-title)' }}>
                NOW → {' '}
              </span>
            )}
            <span className={`not-italic font-semibold ${slot.active ? 'text-[var(--ice)]' : 'text-[var(--text-main)]'}`}>
              {slot.label}
            </span>
            {slot.detail && (
              <span className={slot.active ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)]'}>
                {' '}— {slot.detail}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}