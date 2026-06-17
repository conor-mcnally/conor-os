import React from 'react';
import { STUDIES } from '../data';

export default function StudiesPanel() {
  return (
    <div className="panel animate-in" style={{ animationDelay: '0.35s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Arcane Studies</div>

      {STUDIES.map((s, i) => (
        <div key={s.id} className={`flex items-center gap-[10px] py-[6px] ${i < STUDIES.length - 1 ? 'border-b border-[var(--border-faint)]' : ''}`}>
          <div
            className="w-[30px] h-[30px] bg-[var(--bg-card)] border border-[var(--border-mid)] flex items-center justify-center text-[14px] flex-shrink-0"
            style={{ clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)' }}
          >
            {s.icon}
          </div>

          <div className="flex-1 min-w-0">
            <div className="italic text-[12px] text-[var(--text-main)] mb-[2px]">{s.label}</div>
            <div
              className={`text-[9px] tracking-[1px] ${s.streak > 0 ? 'text-[var(--gold-dim)]' : 'text-[var(--text-dim)]'}`}
              style={{ fontFamily: 'var(--font-title)' }}
            >
              {s.streak > 0 ? `${s.streak}-day vigil` : 'no vigil kept'}
            </div>
          </div>

          <div className="text-[12px] text-[var(--ice)] flex-shrink-0" style={{ fontFamily: 'var(--font-title)' }}>
            {s.progress}%
          </div>
        </div>
      ))}
    </div>
  );
}