import React from 'react';

// Panel frame shared by every dashboard card.
// `delay` (seconds) staggers the fade-in; `aside` sits on the right of the title.
export function Panel({ title, aside, delay = 0, children }) {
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

      <h2 className="mb-2.5 flex justify-between border-b border-edge-faint pb-1.5 font-title text-[9px] font-normal uppercase tracking-[3px] text-ink-muted">
        <span>{title}</span>
        {aside != null && <span className="text-ice-dim">{aside}</span>}
      </h2>

      {children}
    </section>
  );
}

// Written out in full so Tailwind can find every class.
const FILL = {
  ice:   'bg-ice-dim',
  fire:  'bg-fire-dim',
  void:  'bg-arcane/70',
  storm: 'bg-storm',
  gold:  'bg-gold-dim',
};

// Thin XP-style progress bar. `value` is 0–100.
export function ProgressBar({ value, color = 'ice', className = '' }) {
  return (
    <div className={`h-[5px] overflow-hidden rounded-[1px] border border-edge bg-well/90 ${className}`}>
      <div
        className={`h-full rounded-[1px] transition-[width] duration-700 ${FILL[color] ?? FILL.ice}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
