import React from 'react';
import { SCHEDULE } from '../data';
import { Panel } from './ui';

export default function SchedulePanel() {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const today = days[new Date().getDay()];

  return (
    <Panel title={`Today's Campaign · ${today}`} delay={0.15}>
      <div className="space-y-1.5">
        {SCHEDULE.map((slot, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <div className={`min-w-[38px] pt-1 font-title text-[10px] tracking-[1px] ${slot.active ? 'text-ice' : 'text-ink-dim'}`}>
              {slot.time}
            </div>
            <div
              className={`flex-1 border-l-2 px-[9px] py-1 text-[12px] italic ${
                slot.active
                  ? 'border-ice bg-[rgb(40_70_110/0.3)] text-ink-bright'
                  : 'border-edge bg-card/50 text-ink-muted'
              }`}
            >
              {slot.active && (
                <span className="font-title text-[10px] font-semibold not-italic text-ice">
                  NOW →{' '}
                </span>
              )}
              <span className={`font-semibold not-italic ${slot.active ? 'text-ice' : 'text-ink'}`}>
                {slot.label}
              </span>
              {slot.detail && (
                <span className={slot.active ? 'text-ink' : 'text-ink-muted'}>
                  {' '}— {slot.detail}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
