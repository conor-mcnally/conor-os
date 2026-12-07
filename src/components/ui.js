import React, { useEffect, useRef, useState } from 'react';

// ── Panel ──────────────────────────────────────────────────
// Frame shared by every dashboard card.
// `delay` (seconds) staggers the fade-in; `aside` sits on the right of the title.
// Pass `onToggleEdit` to show an edit / done switch in the title bar.
export function Panel({ title, aside, delay = 0, editing = false, onToggleEdit, children }) {
  return (
    <section
      className="relative animate-fade-in rounded-sm border border-edge bg-panel px-3.5 py-3"
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Left frost stripe */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-0.5 rounded-l-sm bg-ice/[0.12]" />
      {/* Corner brackets */}
      <div className="absolute -left-px -top-px size-[7px] border-l border-t border-edge-glow" />
      <div className="absolute -bottom-px -right-px size-[7px] border-b border-r border-edge-glow" />

      <h2 className="mb-2.5 flex items-baseline gap-3 border-b border-edge-faint pb-1.5 font-title text-[9px] font-normal uppercase tracking-[3px] text-ink-muted">
        <span className="flex-1">{title}</span>
        {aside != null && <span className="text-ice-dim">{aside}</span>}
        {onToggleEdit && (
          <button
            type="button"
            onClick={onToggleEdit}
            className={`text-[8px] tracking-[2px] uppercase transition-colors hover:text-ice ${editing ? 'text-ice' : 'text-ink-dim'}`}
          >
            {editing ? 'done' : 'edit'}
          </button>
        )}
      </h2>

      {children}
    </section>
  );
}

// ── Progress bar ───────────────────────────────────────────

// Written out in full so Tailwind can find every class.
const FILL = {
  ice:   'bg-ice-dim',
  fire:  'bg-fire-dim',
  void:  'bg-arcane/70',
  storm: 'bg-storm',
  gold:  'bg-gold-dim',
};
export const BAR_COLORS = Object.keys(FILL);

// Thin XP-style progress bar. `value` is 0–100.
export function ProgressBar({ value, color = 'ice', className = '' }) {
  const width = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div className={`h-[5px] overflow-hidden rounded-[1px] border border-edge bg-well/90 ${className}`}>
      <div
        className={`h-full rounded-[1px] transition-[width] duration-700 ${FILL[color] ?? FILL.ice}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export function ColorSwatch({ color, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={`Colour: ${color} (click to change)`}
      aria-label={`Change colour, currently ${color}`}
      className={`size-3 shrink-0 rotate-45 border border-edge-glow ${FILL[color] ?? FILL.ice}`}
    />
  );
}

// ── Form fields ────────────────────────────────────────────

const FIELD =
  'min-w-0 rounded-sm border border-edge bg-well/90 px-1.5 py-0.5 text-ink outline-none ' +
  'placeholder:text-ink-dim focus:border-ice-dim';

export function TextField({ value, onChange, className = '', ...props }) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`${FIELD} ${className}`}
      {...props}
    />
  );
}

function toNumber(text, min, max) {
  if (text.trim() === '') return null;
  const n = Number(text);
  if (!Number.isFinite(n)) return null;
  return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
}

// Number input that lets you type freely (e.g. "1." on the way to "1.5")
// and saves every valid number as you go.
export function NumberField({ value, onChange, min, max, className = '', ...props }) {
  const [draft, setDraft] = useState(null); // null while not focused
  return (
    <input
      type="text"
      inputMode="decimal"
      value={draft ?? String(value)}
      onFocus={() => setDraft(String(value))}
      onChange={e => {
        setDraft(e.target.value);
        const n = toNumber(e.target.value, min, max);
        if (n !== null) onChange(n);
      }}
      onBlur={() => setDraft(null)}
      className={`${FIELD} ${className}`}
      {...props}
    />
  );
}

// Text that turns into an input when clicked. Enter or clicking away saves,
// Escape cancels. `children` is what shows when not editing (defaults to value).
export function InlineEdit({ value, onSave, type = 'text', min, max, label, className = '', inputClassName = '', children }) {
  const [draft, setDraft] = useState(null);
  const inputRef = useRef(null);
  const cancelled = useRef(false);

  useEffect(() => {
    if (draft !== null && inputRef.current && document.activeElement !== inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [draft]);

  if (draft === null) {
    return (
      <button
        type="button"
        onClick={() => { cancelled.current = false; setDraft(String(value)); }}
        title={`Click to edit ${label}`}
        className={`cursor-text decoration-edge-glow decoration-dotted underline-offset-4 hover:underline ${className}`}
      >
        {children ?? value}
      </button>
    );
  }

  const commit = () => {
    if (!cancelled.current) {
      if (type === 'number') {
        const n = toNumber(draft, min, max);
        if (n !== null) onSave(n);
      } else if (draft.trim()) {
        onSave(draft.trim());
      }
    }
    setDraft(null);
  };

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode={type === 'number' ? 'decimal' : undefined}
      aria-label={label}
      value={draft}
      onChange={e => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={e => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') { cancelled.current = true; e.currentTarget.blur(); }
      }}
      className={`${FIELD} ${inputClassName}`}
    />
  );
}

// ── Buttons ────────────────────────────────────────────────

export function RemoveButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Remove ${label}`}
      title="Remove"
      className="shrink-0 px-1 text-[11px] leading-none text-ink-dim transition-colors hover:text-danger"
    >
      ✕
    </button>
  );
}

export function AddButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2.5 w-full border border-dashed border-edge py-1 font-title text-[8px] uppercase tracking-[2px] text-ink-dim transition-colors hover:border-ice-dim hover:text-ice"
    >
      + {children}
    </button>
  );
}
