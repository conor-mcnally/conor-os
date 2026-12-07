import React, { useState } from 'react';
import { newId, useSection } from '../store';
import { dateKey, monthLabel, monthRange, shortDay } from '../time';
import { AddButton, DateField, InlineEdit, NumberField, Panel, RemoveButton, TextField } from './ui';

// £1,234 — or £12.50 when there are pence
function money(n) {
  const abs = Math.abs(n);
  const pence = Math.round(abs * 100) % 100 !== 0;
  return `£${abs.toLocaleString('en-GB', { minimumFractionDigits: pence ? 2 : 0, maximumFractionDigits: 2 })}`;
}
const sum = list => list.reduce((s, x) => s + x.amount, 0);

const SUBHEAD = 'flex items-baseline justify-between text-sm font-medium text-ink';
const ROW = 'flex items-center justify-between gap-2 py-1.5 text-sm';

function PayForm({ month, onAdd, onClose }) {
  const { first, last } = monthRange(month);
  const today = dateKey(new Date());
  const [date, setDate] = useState(today >= first && today <= last ? today : first);
  const [amount, setAmount] = useState('');

  const value = Number(amount);
  const valid = amount.trim() !== '' && Number.isFinite(value) && value > 0 && date >= first && date <= last;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onAdd({ date, amount: value });
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
      className="mt-2 flex items-center gap-1.5 rounded-lg bg-subtle p-2"
    >
      <DateField value={date} onChange={setDate} min={first} max={last} aria-label="Pay date" className="w-[8.75rem]" />
      <span className="text-ink-muted">£</span>
      <TextField
        value={amount}
        onChange={setAmount}
        inputMode="decimal"
        placeholder="Amount"
        aria-label="Pay amount"
        autoFocus
        className="w-0 flex-1 tabular-nums"
      />
      <button
        type="submit"
        disabled={!valid}
        className="rounded-md bg-accent px-3 py-1 text-xs font-semibold text-white transition-opacity disabled:opacity-40"
      >
        Add
      </button>
    </form>
  );
}

export default function TreasuryPanel() {
  const [treasury, setTreasury] = useSection('treasury');
  const [editing, setEditing] = useState(false);
  const [logging, setLogging] = useState(false);

  const range = monthRange(treasury.month);
  const pay = [...treasury.pay].sort((a, b) => a.date.localeCompare(b.date));
  const paid = sum(pay);
  const spent = sum(treasury.expenses); // negative
  const remaining = paid + spent;

  const setList = (key, fn) => setTreasury(t => ({ ...t, [key]: fn(t[key]) }));
  const updateIn = (key, id, patch) => setList(key, list => list.map(x => (x.id === id ? { ...x, ...patch } : x)));
  const removeFrom = (key, id) => setList(key, list => list.filter(x => x.id !== id));
  const addPay = (entry) => setList('pay', list => [...list, { id: newId(), ...entry }]);

  return (
    <Panel
      title={`Treasury · ${monthLabel(treasury.month)}`}
      delay={0.3}
      editing={editing}
      onToggleEdit={() => setEditing(e => !e)}
    >
      {/* ── Pay ─────────────────────────────── */}
      <div className={SUBHEAD}>
        <span>Spoils of labour</span>
        <span className="font-semibold tabular-nums text-success">+{money(paid)}</span>
      </div>

      {pay.length === 0 && !logging && (
        <p className="mt-0.5 text-xs text-ink-faint">No pay logged yet this month</p>
      )}

      <div className="mt-1">
        {pay.map(p =>
          editing ? (
            <div key={p.id} className="flex items-center gap-1.5 py-1">
              <DateField
                value={p.date}
                onChange={date => updateIn('pay', p.id, { date })}
                min={range.first}
                max={range.last}
                aria-label="Pay date"
                className="w-[8.75rem]"
              />
              <span className="text-ink-muted">£</span>
              <NumberField
                min={0}
                value={p.amount}
                onChange={amount => updateIn('pay', p.id, { amount })}
                aria-label="Pay amount"
                className="w-0 flex-1 text-right"
              />
              <RemoveButton label={`pay on ${shortDay(p.date)}`} onClick={() => removeFrom('pay', p.id)} />
            </div>
          ) : (
            <div key={p.id} className="flex justify-between py-0.5 text-xs text-ink-muted">
              <span>{shortDay(p.date)}</span>
              <span className="tabular-nums">+{money(p.amount)}</span>
            </div>
          )
        )}
      </div>

      {logging ? (
        <PayForm month={treasury.month} onAdd={addPay} onClose={() => setLogging(false)} />
      ) : null}
      <button
        type="button"
        onClick={() => setLogging(l => !l)}
        className="mt-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium text-accent transition-colors hover:bg-accent-soft"
      >
        {logging ? 'Cancel' : '+ Log pay'}
      </button>

      {/* ── Expenses ────────────────────────── */}
      <div className={`${SUBHEAD} mt-3 border-t border-line pt-3`}>
        <span>Expenses</span>
        <span className="font-semibold tabular-nums text-ink-muted">−{money(spent)}</span>
      </div>

      <div className="mt-1 divide-y divide-line">
        {treasury.expenses.map(e =>
          editing ? (
            <div key={e.id} className={ROW}>
              <TextField
                value={e.label}
                onChange={label => updateIn('expenses', e.id, { label })}
                aria-label="Expense"
                className="w-0 flex-1"
              />
              <button
                type="button"
                onClick={() => updateIn('expenses', e.id, { fixed: !e.fixed })}
                aria-pressed={e.fixed}
                title={e.fixed ? 'Fixed: carried over every month' : 'Varies: resets to £0 each month'}
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
                  e.fixed ? 'bg-accent-soft text-accent' : 'bg-subtle text-ink-muted'
                }`}
              >
                {e.fixed ? 'Fixed' : 'Varies'}
              </button>
              <span className="text-ink-muted">£</span>
              <NumberField
                min={0}
                value={Math.abs(e.amount)}
                onChange={n => updateIn('expenses', e.id, { amount: -n })}
                aria-label={`${e.label} amount`}
                className="w-20 text-right"
              />
              <RemoveButton label={e.label} onClick={() => removeFrom('expenses', e.id)} />
            </div>
          ) : (
            <div key={e.id} className={ROW}>
              <span className="flex min-w-0 items-center gap-2 text-ink-muted">
                <span className="truncate">{e.label}</span>
                {e.fixed && (
                  <span className="shrink-0 rounded-full bg-subtle px-1.5 text-xs text-ink-faint">fixed</span>
                )}
              </span>
              <span
                className={`font-medium tabular-nums ${
                  e.amount === 0 ? 'text-ink-faint' : e.amount < -200 ? 'text-danger' : 'text-warn'
                }`}
              >
                <InlineEdit
                  type="number"
                  min={0}
                  value={Math.abs(e.amount)}
                  onSave={n => updateIn('expenses', e.id, { amount: -n })}
                  label={`${e.label} amount`}
                  inputClassName="w-20 text-right"
                >
                  {e.amount === 0 ? money(0) : `−${money(e.amount)}`}
                </InlineEdit>
              </span>
            </div>
          )
        )}
      </div>

      {editing && (
        <AddButton onClick={() => setList('expenses', list => [...list, { id: newId(), label: 'New expense', amount: 0, fixed: false }])}>
          Add expense
        </AddButton>
      )}

      {/* ── Total ───────────────────────────── */}
      <div className="mt-3 rounded-lg bg-subtle px-3 py-2">
        <div className="flex justify-between text-sm font-semibold text-ink">
          <span>Remaining gold</span>
          <span className={`tabular-nums ${remaining < 0 ? 'text-danger' : ''}`}>
            {remaining < 0 ? '−' : ''}{money(remaining)}
          </span>
        </div>
        <div className="text-xs text-ink-muted">Pay so far minus this month's expenses</div>
      </div>
    </Panel>
  );
}
