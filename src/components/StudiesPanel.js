import React from 'react';
import { STUDIES } from '../data';
import { Panel } from './ui';

export default function StudiesPanel() {
  return (
    <Panel title="Arcane Studies" delay={0.35}>
      <div className="divide-y divide-edge-faint">
        {STUDIES.map(s => (
          <div key={s.id} className="flex items-center gap-2.5 py-1.5">
            <div className="flex size-[30px] shrink-0 items-center justify-center border border-edge-mid bg-card/55 text-[14px] [clip-path:polygon(50%_0%,95%_25%,95%_75%,50%_100%,5%_75%,5%_25%)]">
              {s.icon}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-0.5 text-[12px] italic text-ink">{s.label}</div>
              <div className={`font-title text-[9px] tracking-[1px] ${s.streak > 0 ? 'text-gold-dim' : 'text-ink-dim'}`}>
                {s.streak > 0 ? `${s.streak}-day vigil` : 'no vigil kept'}
              </div>
            </div>

            <div className="shrink-0 font-title text-[12px] text-ice">{s.progress}%</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
