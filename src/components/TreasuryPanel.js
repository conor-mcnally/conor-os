import React, { useState } from 'react';
import { useCopy } from '../copy';
import { newId, useSection } from '../store';
import { dateKey, monthLabel, monthRange, shortDay } from '../time';
import { AddButton, DateField, InlineEdit, named, NumberField, Panel, RemoveButton, TextField } from './ui';

// £1,234 — or £12.50 when there are pence
function money(n) {
  const abs = Math.abs(n);
  const pence = Math.round(abs * 100) % 100 !== 0;
  return `£${abs.toLocaleString('en-GB', { minimumFractionDigits: pence ? 2 : 0, maximumFractionDigits: 2 })}`;
}
const sum = list => list.reduce((s, x) => s + x.amount, 0);

const DEFAULT_SOURCES = ['Pay', 'Tips', 'Gift'];

const SUBHEAD = 'flex items-baseline justify-between text-sm font-medium text-ink';
const ROW = 'flex items-center justify-between gap-2 py-1.5 text-sm';
const CHIP = 'rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors';

function PayForm({ month, sources, onAdd, onClose }) {
  const { first, last } = monthRange(month);
  const today = dateKey(new Date());
  const [date, setDate] = useState(today >= first && today <= last ? today : first);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('Pay');
  const [custom, setCustom] = useState(null); // text while "Other" is picked

  const chosen = custom !== null ? custom.trim() : source;
  const value = Number(amount);
  const valid = amount.trim() !== '' && Number.isFinite(value) && value > 0
    && date >= first && date <= last && chosen !== '';

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onAdd({ date, amount: value, source: chosen });
    onClose();
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
      className="mt-2 space-y-2 rounded-lg bg-subtle p-2"
    >
      <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Where it came from">
        {sources.map(s => {
          const on = custom === null && source === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => { setSource(s); setCustom(null); }}
              className={`${CHIP} ${on ? 'bg-accent text-on-accent' : 'bg-surface text-ink-muted hover:text-ink'}`}
            >
              {s}
            </button>
          );
        })}
        {custom === null ? (
          <button type="button" onClick={() => setCustom('')} className={`${CHIP} bg-surface text-ink-muted hover:text-ink`}>
            Other…
          </button>
        ) : (
          <TextField
            value={custom}
            onChange={setCustom}
            placeholder="e.g. Mum"
            aria-label="Where it came from"
            autoFocus
            className="w-28 py-0.5 text-xs"
          />
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <DateField value={date} onChange={setDate} min={first} max={last} aria-label="Date" className="w-[8.75rem]" />
        <span className="text-ink-muted">£</span>
        <TextField
          value={amount}
          onChange={setAmount}
          inputMode="decimal"
          placeholder="Amount"
          aria-label="Amount"
          autoFocus={custom === null}
          className="w-0 flex-1 tabular-nums"
        />
        <button
          type="submit"
          disabled={!valid}
          className="rounded-md bg-accent px-3 py-1 text-xs font-semibold text-on-accent transition-opacity disabled:opacity-40"
        >
          Add
        </button>
      </div>
    </form>
  );
}

export default function TreasuryPanel() {
  const [treasury, setTreasury] = useSection('treasury');
  const [archive] = useSection('archive');
  const [editing, setEditing] = useState(false);
  const [logging, setLogging] = useState(false);
  const [focusId, setFocusId] = useState(null); // newly added expense, to focus its name
  const copy = useCopy();

  const range = monthRange(treasury.month);
  const pay = [...treasury.pay].sort((a, b) => a.date.localeCompare(b.date));
  const paid = sum(pay);
  const spent = sum(treasury.expenses); // negative
  const remaining = paid + spent;

  // Defaults first, then any source used before (this month or past months)
  const pastSources = [...treasury.pay, ...archive.treasury.flatMap(m => m.pay ?? [])].map(p => p.source);
  const sources = [...new Set([...DEFAULT_SOURCES, ...pastSources.filter(Boolean)])];

  // Totals per source, in the order they first appear
  const bySource = [...new Set(pay.map(p => p.source))]
    .map(source => ({ source, total: sum(pay.filter(p => p.source === source)) }));

  const setList = (key, fn) => setTreasury(t => ({ ...t, [key]: fn(t[key]) }));
  const updateIn = (key, id, patch) => setList(key, list => list.map(x => (x.id === id ? { ...x, ...patch } : x)));
  const removeFrom = (key, id) => setList(key, list => list.filter(x => x.id !== id));
  const addPay = (entry) => setList('pay', list => [...list, { id: newId(), ...entry }]);

  return (
    <Panel
      title={`${copy.money} · ${monthLabel(treasury.month)}`}
      delay={0.3}
      editing={editing}
      onToggleEdit={() => {
        // Expenses added but never named (and still £0) are dropped
        if (editing) setList('expenses', list => list.filter(e => named(e) || e.amount !== 0));
        setFocusId(null);
        setEditing(x => !x);
      }}
    >
      {/* ── Money in ────────────────────────── */}
      <div className={SUBHEAD}>
        <span>{copy.moneyIn}</span>
        <span className="font-semibold tabular-nums text-success">+{money(paid)}</span>
      </div>

      {bySource.length > 1 && (
        <p className="mt-0.5 text-xs text-ink-muted">
          {bySource.map(({ source, total }) => `${source} ${money(total)}`).join(' · ')}
        </p>
      )}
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
                aria-label="Date"
                className="w-[8.75rem]"
              />
              <TextField
                value={p.source}
                onChange={source => updateIn('pay', p.id, { source })}
                aria-label="Source"
                className="w-16"
              />
              <NumberField
                min={0}
                value={p.amount}
                onChange={amount => updateIn('pay', p.id, { amount })}
                aria-label="Amount"
                className="w-0 flex-1 text-right"
              />
              <RemoveButton label={`${p.source} on ${shortDay(p.date)}`} onClick={() => removeFrom('pay', p.id)} />
            </div>
          ) : (
            <div key={p.id} className="flex gap-2 py-0.5 text-xs text-ink-muted">
              <span className="w-[4.5rem] shrink-0">{shortDay(p.date)}</span>
              <span className="flex-1 truncate">{p.source}</span>
              <span className="tabular-nums">+{money(p.amount)}</span>
            </div>
          )
        )}
      </div>

      {logging && (
        <PayForm month={treasury.month} sources={sources} onAdd={addPay} onClose={() => setLogging(false)} />
      )}
      <button
        type="button"
        onClick={() => setLogging(l => !l)}
        className="mt-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium text-accent transition-colors hover:bg-accent-soft"
      >
        {logging ? 'Cancel' : copy.logPay}
      </button>

      {/* ── Expenses ────────────────────────── */}
      <div className={`${SUBHEAD} mt-3 border-t border-line pt-3`}>
        <span>{copy.expenses}</span>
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
                placeholder="New expense"
                autoFocus={e.id === focusId}
                className="w-0 flex-1"
              />
              <button
                type="button"
                onClick={() => updateIn('expenses', e.id, { fixed: !e.fixed })}
                aria-pressed={e.fixed}
                title={e.fixed ? 'Fixed: carried over every month' : 'Varies: resets to £0 each month'}
                className={`shrink-0 ${CHIP} ${e.fixed ? 'bg-accent-soft text-accent' : 'bg-subtle text-ink-muted'}`}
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
        <AddButton onClick={() => { const id = newId(); setFocusId(id); setList('expenses', list => [...list, { id, label: '', amount: 0, fixed: false }]); }}>
          Add expense
        </AddButton>
      )}

      {/* ── Total ───────────────────────────── */}
      <div className="mt-3 rounded-lg bg-subtle px-3 py-2">
        <div className="flex justify-between text-sm font-semibold text-ink">
          <span>{copy.left}</span>
          <span className={`tabular-nums ${remaining < 0 ? 'text-danger' : ''}`}>
            {remaining < 0 ? '−' : ''}{money(remaining)}
          </span>
        </div>
        <div className="text-xs text-ink-muted">{copy.leftNote}</div>
      </div>
    </Panel>
  );
}
