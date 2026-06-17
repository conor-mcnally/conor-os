import React from 'react';
import { TREASURY } from '../data';

export default function TreasuryPanel() {
  const total = TREASURY.income + TREASURY.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="panel animate-in" style={{ animationDelay: '0.3s' }}>
      <div className="panel-corner tl" />
      <div className="panel-corner br" />
      <div className="panel-title">Treasury · {TREASURY.month}</div>

      <div className="flex justify-between py-[5px] border-b border-[var(--border-faint)] text-[13px]">
        <span className="italic text-[var(--text-muted)]">Spoils of labour</span>
        <span className="text-[12px] text-[var(--success)]" style={{ fontFamily: 'var(--font-title)' }}>
          +£{TREASURY.income.toLocaleString()}
        </span>
      </div>

      {TREASURY.expenses.map((e, i) => (
        <div key={i} className="flex justify-between py-[5px] border-b border-[var(--border-faint)] text-[13px]">
          <span className="italic text-[var(--text-muted)]">{e.label}</span>
          <span
            className={`text-[12px] ${e.amount < -200 ? 'text-[var(--danger)]' : 'text-[var(--warn)]'}`}
            style={{ fontFamily: 'var(--font-title)' }}
          >
            £{e.amount.toLocaleString()}
          </span>
        </div>
      ))}

      <div className="mt-[8px] pt-[8px] border-t border-[var(--border-mid)] flex justify-between text-[13px] text-[var(--ice)]" style={{ fontFamily: 'var(--font-title)' }}>
        <span>Remaining gold</span>
        <span>£{total.toLocaleString()}</span>
      </div>
    </div>
  );
}