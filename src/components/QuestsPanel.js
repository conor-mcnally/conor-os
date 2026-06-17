import React, { useState } from 'react';
import { QUESTS } from '../data';

const BADGE = {
  urgent: { color: '#a03820', border: '#4a1808', bg: 'rgba(80,20,10,0.2)', label: 'urgent' },
  soon:   { color: '#8a7820', border: '#4a4010', bg: 'rgba(60,50,5,0.2)',  label: 'soon'   },
  low:    { color: 'var(--text-dim)', border: 'var(--border-faint)', bg: 'transparent', label: 'low' },
};

export default function QuestsPanel() {
  const [quests, setQuests] = useState(QUESTS);

  const toggle = (id) => {
    setQuests(prev => prev.map(q => q.id === id ? { ...q, done: !q.done } : q));
  };

  const sorted = [...quests].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const order = { urgent: 0, soon: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  return (
    <div className="panel animate-in" style={{ animationDelay: '0.2s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">
        Active Quests
        <span className="float-right text-[var(--ice-dim)]">
          {quests.filter(q => q.done).length}/{quests.length}
        </span>
      </div>

      {sorted.map(quest => {
        const badge = BADGE[quest.priority];
        return (
          <div key={quest.id} className="flex items-start gap-[8px] py-[6px] border-b border-[var(--border-faint)]">
            <div
              className={`q-mark${quest.done ? ' done' : ''} mt-[2px] cursor-pointer`}
              onClick={() => toggle(quest.id)}
              title="Toggle complete"
            >
              {quest.done && (
                <span className="text-[6px] text-[var(--ice)] block" style={{ transform: 'rotate(-45deg)' }}>✦</span>
              )}
            </div>

            <div className={`italic text-[13px] flex-1 leading-[1.4] ${quest.done ? 'text-[var(--text-dim)] line-through' : 'text-[var(--text-main)]'}`}>
              {quest.label}
            </div>

            <div
              className="text-[8px] tracking-[1px] uppercase px-[5px] py-[2px] flex-shrink-0 border"
              style={{ borderColor: badge.border, background: badge.bg, color: badge.color, fontFamily: 'var(--font-title)' }}
            >
              {quest.done ? 'done' : badge.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}