import React, { useRef } from 'react';
import { defaultState, downloadBackup, parseBackup, useSection, useStore } from '../store';
import { InlineEdit } from './ui';

const LINK = 'font-title text-[8px] uppercase tracking-[2px] text-ink-dim transition-colors hover:text-ice';

export default function Footer() {
  const { state, setState } = useStore();
  const [motto, setMotto] = useSection('motto');
  const fileInput = useRef(null);

  const importBackup = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // allow picking the same file again later
    if (!file) return;
    try {
      const data = parseBackup(await file.text());
      if (window.confirm('Replace everything on the dashboard with this backup?')) setState(data);
    } catch (err) {
      window.alert(err.message);
    }
  };

  const reset = () => {
    if (window.confirm(
      'Reset the dashboard to the starting data in data.js?\n\n' +
      'This erases everything you have entered. Export a backup first if you want to keep it.'
    )) {
      setState(defaultState());
    }
  };

  return (
    <footer className="flex items-center justify-between gap-4 border-t border-edge-faint pt-3">
      <div className="text-xs italic tracking-wide text-ink-dim">
        "<InlineEdit
          value={motto}
          onSave={setMotto}
          label="the motto"
          className="italic"
          inputClassName="w-96 text-xs italic"
        />"
      </div>

      <div className="flex items-center gap-4">
        <button type="button" className={LINK} onClick={() => downloadBackup(state)}>Export</button>
        <button type="button" className={LINK} onClick={() => fileInput.current.click()}>Import</button>
        <button type="button" className={`${LINK} hover:text-danger`} onClick={reset}>Reset</button>
        <input ref={fileInput} type="file" accept=".json,application/json" onChange={importBackup} className="hidden" />

        <span className="font-title text-[8px] uppercase tracking-[3px] text-edge-faint">
          Codex v0.1 · Conor's Chronicle
        </span>
      </div>
    </footer>
  );
}
