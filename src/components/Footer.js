import React from 'react';
import { MOTTO } from '../data';

export default function Footer() {
  return (
    <div className="border-t border-[var(--border-faint)] pt-3 flex items-center justify-between">
      <div className='italic text-xs text-[var(--text-dim)] tracking-wide'>
        "{MOTTO}"
      </div>
      <div className='font-[var(--font-title)] text-[8px] text-[var(--border-faint)] tracking-[3px] uppercase'>
        Codex v0.1 · Conor's Chronicle
      </div>
    </div>
  );
}
