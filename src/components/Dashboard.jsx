import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../copy';
import { addModule, COLUMN_WIDTHS, hiddenIds, moveModule, removeModule } from '../layout';
import { MODULES } from '../modules';
import { useSection } from '../store';

// The modules in their columns. In Customise mode each one gets a toolbar to
// move or remove it, and each column can add back removed modules.

const TOOL = 'flex size-7 items-center justify-center rounded-md text-sm text-ink-muted transition-colors hover:bg-subtle hover:text-ink disabled:pointer-events-none disabled:opacity-30';

function ModuleTools({ name, canMove, onMove, onRemove }) {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex justify-center">
      <div className="-mt-3.5 flex items-center gap-0.5 rounded-lg border border-line bg-surface px-1 py-0.5 shadow-md">
        <button type="button" className={TOOL} disabled={!canMove.left} onClick={() => onMove('left')} aria-label={`Move ${name} left`} title="Move left">←</button>
        <button type="button" className={TOOL} disabled={!canMove.up} onClick={() => onMove('up')} aria-label={`Move ${name} up`} title="Move up">↑</button>
        <button type="button" className={TOOL} disabled={!canMove.down} onClick={() => onMove('down')} aria-label={`Move ${name} down`} title="Move down">↓</button>
        <button type="button" className={TOOL} disabled={!canMove.right} onClick={() => onMove('right')} aria-label={`Move ${name} right`} title="Move right">→</button>
        <span className="mx-0.5 h-4 w-px bg-line" aria-hidden />
        <button type="button" className={`${TOOL} hover:bg-danger-soft hover:text-danger`} onClick={onRemove} aria-label={`Remove ${name}`} title="Remove (your data is kept)">×</button>
      </div>
    </div>
  );
}

// "+ Add module" at the bottom of a column, listing the hidden ones
function AddModule({ hidden, onAdd }) {
  const copy = useCopy();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full rounded-xl border-2 border-dashed border-line-strong py-3 text-sm font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
      >
        + Add module
      </button>
      {open && (
        <div role="menu" className="absolute inset-x-0 top-full z-30 mt-2 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
          {hidden.length === 0 && (
            <p className="px-2.5 py-2 text-sm text-ink-muted">Every module is already on your dashboard.</p>
          )}
          {hidden.map(id => (
            <button
              key={id}
              type="button"
              role="menuitem"
              onClick={() => { onAdd(id); setOpen(false); }}
              className="block w-full rounded-lg px-2.5 py-2 text-left hover:bg-subtle"
            >
              <span className="block text-sm font-medium text-ink">{copy[MODULES[id].title]}</span>
              <span className="block text-xs text-ink-muted">{MODULES[id].about}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ customising }) {
  const [layout, setLayout] = useSection('layout');
  const copy = useCopy();

  // Outside Customise, empty columns disappear and the others widen
  const columns = layout
    .map((ids, c) => ({ ids, c }))
    .filter(col => customising || col.ids.length);
  const template = columns.map(col => `minmax(0, ${COLUMN_WIDTHS[col.c]}fr)`).join(' ');
  const hidden = hiddenIds(layout);

  if (!columns.length) {
    return (
      <main className="flex items-center justify-center py-20 text-center text-sm text-ink-muted">
        Your dashboard is empty. Press Customise to add modules.
      </main>
    );
  }

  return (
    <main className="grid items-start gap-5" style={{ gridTemplateColumns: template }}>
      {columns.map(({ ids, c }) => (
        <div key={c} data-column={c} className={`flex min-h-24 flex-col gap-5 ${customising ? 'rounded-2xl bg-subtle/60 p-2 pt-5' : ''}`}>
          {ids.map((id, i) => {
            const { Component, title } = MODULES[id];
            if (!customising) return <Component key={id} />;
            const name = copy[title];
            return (
              <div key={id} data-module={id} className="relative">
                <ModuleTools
                  name={name}
                  canMove={{ up: i > 0, down: i < ids.length - 1, left: c > 0, right: c < layout.length - 1 }}
                  onMove={dir => setLayout(l => moveModule(l, id, dir))}
                  onRemove={() => setLayout(l => removeModule(l, id))}
                />
                {/* The module can't be used while arranging */}
                <div className="pointer-events-none select-none rounded-xl ring-2 ring-accent/40" aria-hidden>
                  <Component />
                </div>
              </div>
            );
          })}
          {customising && <AddModule hidden={hidden} onAdd={id => setLayout(l => addModule(l, id, c))} />}
        </div>
      ))}
    </main>
  );
}
