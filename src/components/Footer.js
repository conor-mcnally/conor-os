import React from 'react';
import { MOTTO } from '../data';

export default function Footer() {
  return (
    <footer className="flex items-center justify-between border-t border-edge-faint pt-3">
      <div className="text-xs italic tracking-wide text-ink-dim">
        "{MOTTO}"
      </div>
      <div className="font-title text-[8px] uppercase tracking-[3px] text-edge-faint">
        Codex v0.1 · Conor's Chronicle
      </div>
    </footer>
  );
}
