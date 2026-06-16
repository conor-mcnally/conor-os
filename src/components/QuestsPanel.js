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
        <span style={{ float: 'right', color: 'var(--ice-dim)' }}>
          {quests.filter(q => q.done).length}/{quests.length}
        </span>
      </div>

      {sorted.map(quest => {
        const badge = BADGE[quest.priority];
        return (
          <div key={quest.id} style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            padding: '6px 0',
            borderBottom: '1px solid var(--border-faint)',
          }}>
            {/* Diamond checkbox */}
            <div
              className={`q-mark${quest.done ? ' done' : ''}`}
              onClick={() => toggle(quest.id)}
              title="Toggle complete"
              style={{ marginTop: 2, cursor: 'pointer' }}
            >
              {quest.done && (
                <span style={{
                  fontSize: 6,
                  color: 'var(--ice)',
                  transform: 'rotate(-45deg)',
                  display: 'block',
                }}>✦</span>
              )}
            </div>

            <div style={{
              fontStyle: 'italic',
              fontSize: 13,
              color: quest.done ? 'var(--text-dim)' : 'var(--text-main)',
              flex: 1,
              textDecoration: quest.done ? 'line-through' : 'none',
              lineHeight: 1.4,
            }}>
              {quest.label}
            </div>

            <div style={{
              fontFamily: 'var(--font-title)',
              fontSize: 8,
              letterSpacing: 1,
              textTransform: 'uppercase',
              padding: '2px 5px',
              border: `1px solid ${badge.border}`,
              background: badge.bg,
              color: badge.color,
              flexShrink: 0,
            }}>
              {quest.done ? 'done' : badge.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
