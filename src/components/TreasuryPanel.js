import React from 'react';
import { TREASURY } from '../data';

export default function TreasuryPanel() {
  const total = TREASURY.income + TREASURY.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="panel animate-in" style={{ animationDelay: '0.3s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Treasury · {TREASURY.month}</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border-faint)', fontSize: 13 }}>
        <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Spoils of labour</span>
        <span style={{ fontFamily: 'var(--font-title)', fontSize: 12, color: 'var(--success)' }}>
          +£{TREASURY.income.toLocaleString()}
        </span>
      </div>

      {TREASURY.expenses.map((e, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border-faint)', fontSize: 13 }}>
          <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>{e.label}</span>
          <span style={{
            fontFamily: 'var(--font-title)',
            fontSize: 12,
            color: e.amount < -200 ? 'var(--danger)' : 'var(--warn)',
          }}>
            £{e.amount.toLocaleString()}
          </span>
        </div>
      ))}

      <div style={{
        marginTop: 8,
        paddingTop: 8,
        borderTop: '1px solid var(--border-mid)',
        display: 'flex',
        justifyContent: 'space-between',
        fontFamily: 'var(--font-title)',
        fontSize: 13,
        color: 'var(--ice)',
      }}>
        <span>Remaining gold</span>
        <span>£{total.toLocaleString()}</span>
      </div>
    </div>
  );
}
