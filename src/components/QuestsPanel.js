import React, { useState } from 'react';
import { QUESTS } from '../data';
import { Panel } from './ui';

const BADGE = {
  urgent: 'border-[#4a1808] bg-[rgb(80_20_10/0.2)] text-[#a03820]',
  soon:   'border-[#4a4010] bg-[rgb(60_50_5/0.2)] text-[#8a7820]',
  low:    'border-edge-faint bg-transparent text-ink-dim',
};

const PRIORITY_ORDER = { urgent: 0, soon: 1, low: 2 };

export default function QuestsPanel() {
  const [quests, setQuests] = useState(QUESTS);

  const toggle = (id) => {
    setQuests(prev => prev.map(q => q.id === id ? { ...q, done: !q.done } : q));
  };

  const sorted = [...quests].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
  });

  return (
    <Panel
      title="Active Quests"
      aside={`${quests.filter(q => q.done).length}/${quests.length}`}
      delay={0.2}
    >
      {sorted.map(quest => (
        <div key={quest.id} className="flex items-start gap-2 border-b border-edge-faint py-1.5">
          <button
            type="button"
            onClick={() => toggle(quest.id)}
            title="Toggle complete"
            aria-label={`Mark "${quest.label}" as ${quest.done ? 'not done' : 'done'}`}
            className={`mt-0.5 flex size-[11px] shrink-0 rotate-45 cursor-pointer items-center justify-center border transition-colors ${
              quest.done
                ? 'border-ice bg-ice-dim/25'
                : 'border-edge-glow bg-well/90 hover:border-ice hover:bg-ice/[0.12]'
            }`}
          >
            {quest.done && (
              <span className="block -rotate-45 text-[6px] text-ice">✦</span>
            )}
          </button>

          <div className={`flex-1 text-[13px] italic leading-[1.4] ${quest.done ? 'text-ink-dim line-through' : 'text-ink'}`}>
            {quest.label}
          </div>

          <div
            className={`shrink-0 border px-[5px] py-0.5 font-title text-[8px] uppercase tracking-[1px] ${BADGE[quest.priority]}`}
          >
            {quest.done ? 'done' : quest.priority}
          </div>
        </div>
      ))}
    </Panel>
  );
}
