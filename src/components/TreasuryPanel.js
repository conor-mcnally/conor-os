import React from 'react';
import { TREASURY } from '../data';
import { Panel } from './ui';

const ROW = 'flex justify-between border-b border-edge-faint py-[5px] text-[13px]';

export default function TreasuryPanel() {
  const total = TREASURY.income + TREASURY.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <Panel title={`Treasury · ${TREASURY.month}`} delay={0.3}>
      <div className={ROW}>
        <span className="italic text-ink-muted">Spoils of labour</span>
        <span className="font-title text-[12px] text-success">
          +£{TREASURY.income.toLocaleString()}
        </span>
      </div>

      {TREASURY.expenses.map((e, i) => (
        <div key={i} className={ROW}>
          <span className="italic text-ink-muted">{e.label}</span>
          <span className={`font-title text-[12px] ${e.amount < -200 ? 'text-danger' : 'text-warn'}`}>
            £{e.amount.toLocaleString()}
          </span>
        </div>
      ))}

      <div className="mt-2 flex justify-between border-t border-edge-mid pt-2 font-title text-[13px] text-ice">
        <span>Remaining gold</span>
        <span>£{total.toLocaleString()}</span>
      </div>
    </Panel>
  );
}
