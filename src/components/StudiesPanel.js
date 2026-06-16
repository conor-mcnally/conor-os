import React from 'react';
import { STUDIES } from '../data';

export default function StudiesPanel() {
  return (
    <div className="panel animate-in" style={{ animationDelay: '0.35s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Arcane Studies</div>

      {STUDIES.map((s, i) => (
        <div key={s.id} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 0',
          borderBottom: i < STUDIES.length - 1 ? '1px solid var(--border-faint)' : 'none',
        }}>
          {/* Hex sigil */}
          <div style={{
            width: 30, height: 30,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-mid)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14,
            clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
            flexShrink: 0,
          }}>
            {s.icon}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontStyle: 'italic', fontSize: 12, color: 'var(--text-main)', marginBottom: 2 }}>
              {s.label}
            </div>
            <div style={{
              fontFamily: 'var(--font-title)',
              fontSize: 9,
              letterSpacing: 1,
              color: s.streak > 0 ? 'var(--gold-dim)' : 'var(--text-dim)',
            }}>
              {s.streak > 0 ? `${s.streak}-day vigil` : 'no vigil kept'}
            </div>
          </div>

          <div style={{
            fontFamily: 'var(--font-title)',
            fontSize: 12,
            color: 'var(--ice)',
            flexShrink: 0,
          }}>
            {s.progress}%
          </div>
        </div>
      ))}
    </div>
  );
}
