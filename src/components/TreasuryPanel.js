import React, { useState } from 'react';
import { newId, useSection } from '../store';
import { AddButton, NumberField, Panel, RemoveButton, TextField } from './ui';

const ROW = 'flex items-center justify-between gap-2 py-2 text-sm';
const money = n => `£${Math.abs(n).toLocaleString()}`;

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
      <div className="divide-y divide-line">
        {editing && (
          <div className={ROW}>
            <span className="text-ink-muted">Month</span>
            <TextField
              value={treasury.month}
              onChange={month => set({ month })}
              aria-label="Month"
              className="w-28 text-right"
            />
          </div>
        )}

        <div className={ROW}>
          <span className="text-ink-muted">Spoils of labour</span>
          {editing ? (
            <span className="flex items-center gap-1 font-medium text-success">
              +£
              <NumberField
                min={0}
                value={treasury.income}
                onChange={income => set({ income })}
                aria-label="Income"
                className="w-24 text-right"
              />
            </span>
          ) : (
            <span className="font-medium tabular-nums text-success">+{money(treasury.income)}</span>
          )}
        </div>

        {treasury.expenses.map(e =>
          editing ? (
            <div key={e.id} className={ROW}>
              <TextField
                value={e.label}
                onChange={label => updateExpense(e.id, { label })}
                aria-label="Expense"
                className="flex-1"
              />
              <span className="flex items-center gap-1 font-medium text-ink-muted">
                −£
                <NumberField
                  min={0}
                  value={Math.abs(e.amount)}
                  onChange={n => updateExpense(e.id, { amount: -n })}
                  aria-label={`${e.label} amount`}
                  className="w-20 text-right"
                />
              </span>
              <RemoveButton label={e.label} onClick={() => setExpenses(list => list.filter(x => x.id !== e.id))} />
            </div>
          ) : (
            <div key={e.id} className={ROW}>
              <span className="text-ink-muted">{e.label}</span>
              <span className={`font-medium tabular-nums ${e.amount < -200 ? 'text-danger' : 'text-warn'}`}>
                −{money(e.amount)}
              </span>
            </div>
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => setExpenses(list => [...list, { id: newId(), label: 'New expense', amount: 0 }])}>
          Add expense
        </AddButton>
      )}

      <div className="mt-2 flex justify-between rounded-lg bg-subtle px-3 py-2 text-sm font-semibold text-ink">
        <span>Remaining gold</span>
        <span className={`tabular-nums ${total < 0 ? 'text-danger' : ''}`}>
          {total < 0 ? '−' : ''}{money(total)}
        </span>
      </div>
    </Panel>
  );
}
