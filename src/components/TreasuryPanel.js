import React, { useState } from 'react';
import { newId, useSection } from '../store';
import { AddButton, NumberField, Panel, RemoveButton, TextField } from './ui';

const ROW = 'flex items-center justify-between gap-1.5 border-b border-edge-faint py-[5px] text-[13px]';

export default function TreasuryPanel() {
  const [treasury, setTreasury] = useSection('treasury');
  const [editing, setEditing] = useState(false);

  const total = treasury.income + treasury.expenses.reduce((s, e) => s + e.amount, 0);

  const set = (patch) => setTreasury(t => ({ ...t, ...patch }));
  const setExpenses = (fn) => setTreasury(t => ({ ...t, expenses: fn(t.expenses) }));
  const updateExpense = (id, patch) => setExpenses(list => list.map(e => (e.id === id ? { ...e, ...patch } : e)));

  return (
    <Panel
      title={`Treasury · ${treasury.month}`}
      delay={0.3}
      editing={editing}
      onToggleEdit={() => setEditing(e => !e)}
    >
      {editing && (
        <div className={ROW}>
          <span className="italic text-ink-muted">Month</span>
          <TextField
            value={treasury.month}
            onChange={month => set({ month })}
            aria-label="Month"
            className="w-24 text-right font-title text-[12px]"
          />
        </div>
      )}

      <div className={ROW}>
        <span className="italic text-ink-muted">Spoils of labour</span>
        {editing ? (
          <span className="flex items-center gap-1 font-title text-[12px] text-success">
            +£
            <NumberField
              min={0}
              value={treasury.income}
              onChange={income => set({ income })}
              aria-label="Income"
              className="w-20 text-right"
            />
          </span>
        ) : (
          <span className="font-title text-[12px] text-success">
            +£{treasury.income.toLocaleString()}
          </span>
        )}
      </div>

      {treasury.expenses.map(e =>
        editing ? (
          <div key={e.id} className={ROW}>
            <TextField
              value={e.label}
              onChange={label => updateExpense(e.id, { label })}
              aria-label="Expense"
              className="flex-1 italic"
            />
            <span className="flex items-center gap-1 font-title text-[12px] text-warn">
              −£
              <NumberField
                min={0}
                value={Math.abs(e.amount)}
                onChange={n => updateExpense(e.id, { amount: -n })}
                aria-label={`${e.label} amount`}
                className="w-16 text-right"
              />
            </span>
            <RemoveButton label={e.label} onClick={() => setExpenses(list => list.filter(x => x.id !== e.id))} />
          </div>
        ) : (
          <div key={e.id} className={ROW}>
            <span className="italic text-ink-muted">{e.label}</span>
            <span className={`font-title text-[12px] ${e.amount < -200 ? 'text-danger' : 'text-warn'}`}>
              £{e.amount.toLocaleString()}
            </span>
          </div>
        )
      )}

      {editing && (
        <AddButton onClick={() => setExpenses(list => [...list, { id: newId(), label: 'New expense', amount: 0 }])}>
          add expense
        </AddButton>
      )}

      <div className="mt-2 flex justify-between border-t border-edge-mid pt-2 font-title text-[13px] text-ice">
        <span>Remaining gold</span>
        <span>£{total.toLocaleString()}</span>
      </div>
    </Panel>
  );
}
