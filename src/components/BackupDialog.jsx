import React, { useCallback, useEffect, useState } from 'react';
import { parseBackup, useStore } from '../store';
import { ErrorText, FORM_FIELD, Modal, PRIMARY_BUTTON, SECONDARY_BUTTON } from './ui';

// Backups: where your data lives, how often it's backed up and where, and
// restoring from a backup. The local server does the work (server/backups.js).

const HEADERS = { 'X-Requested-With': 'conor-os', 'Content-Type': 'application/json' };
const post = async (url, body) => {
  const res = await fetch(url, { method: 'POST', headers: HEADERS, body: JSON.stringify(body ?? {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { data });
  return data;
};
const dayLabel = (key) => new Date(`${key}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const size = (bytes) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export default function BackupDialog({ open, onClose }) {
  const { setState } = useStore();
  const [status, setStatus] = useState(null);
  const [folder, setFolder] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [note, setNote] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/backup/status', { cache: 'no-store' });
      if (!res.ok) throw new Error();
      const s = await res.json();
      setStatus(s);
      setFolder(s.folderLabel);
    } catch {
      setStatus(false); // no local server: backups aren't available
    }
  }, []);

  useEffect(() => { if (open) { setError(null); setNote(null); load(); } }, [open, load]);

  const run = async (fn) => {
    setBusy(true);
    setError(null);
    setNote(null);
    try { await fn(); } catch (err) { setError(err.message); if (err.data?.status) setStatus(err.data.status); } finally { setBusy(false); }
  };
  const saveSettings = (patch) => run(async () => { const s = await post('/backup/settings', patch); setStatus(s); setFolder(s.folderLabel); });
  const backupNow = () => run(async () => { const r = await post('/backup/now'); setStatus(r.status); setNote(`Backed up as ${r.name}`); });
  const restore = (b) => run(async () => {
    if (!window.confirm(`Restore the backup from ${dayLabel(b.date)}? Everything on the dashboard will be replaced with it.`)) return;
    const res = await fetch(`/backup/file?name=${encodeURIComponent(b.name)}`, { cache: 'no-store' });
    if (!res.ok) throw new Error("Couldn't read that backup.");
    setState(parseBackup(await res.text()));
    setNote(`Restored the backup from ${dayLabel(b.date)}.`);
  });

  return (
    <Modal open={open} onClose={onClose} id="backup-dialog" title="Backups" className="max-w-md">
      {status === null && <p className="text-sm text-ink-muted">Checking…</p>}
      {status === false && (
        <p className="text-sm text-ink-muted">Backups need the local server: run the dashboard with <code>npm start</code> or the desktop app.</p>
      )}
      {status && (
        <div className="space-y-4">
          <p className="text-xs text-ink-muted">
            Your data is saved on this computer in <code className="text-ink">{status.dataFile}</code>. Backups are copies of it.
          </p>

          <div className="space-y-1.5">
            <div className="text-sm font-medium text-ink">Back up</div>
            <div className="flex rounded-md border border-line p-0.5 text-sm" role="radiogroup" aria-label="How often">
              {['daily', 'weekly', 'off'].map(f => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={status.frequency === f}
                  disabled={busy}
                  onClick={() => saveSettings({ frequency: f })}
                  className={`flex-1 rounded px-2 py-1 font-medium capitalize ${status.frequency === f ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              Keep the latest
              <select
                value={status.keep}
                onChange={e => saveSettings({ keep: Number(e.target.value) })}
                className="rounded-md border border-line-strong bg-surface px-2 py-1 text-ink"
              >
                {[...new Set([7, 14, 30, 90, status.keep])].sort((a, b) => a - b).map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              backups
            </label>
          </div>

          <form onSubmit={e => { e.preventDefault(); saveSettings({ folder }); }} className="space-y-1.5">
            <div className="text-sm font-medium text-ink">Folder</div>
            <div className="flex gap-2">
              <input value={folder} onChange={e => setFolder(e.target.value)} aria-label="Backup folder" className={`${FORM_FIELD} min-w-0 flex-1 font-mono text-xs`} />
              <button type="submit" disabled={busy || folder === status.folderLabel} className={SECONDARY_BUTTON}>Save</button>
            </div>
            <p className="text-xs text-ink-faint">
              A folder in iCloud Drive or Dropbox keeps a copy off this computer too. Default: {status.defaultFolder}
            </p>
          </form>

          {status.error && <ErrorText>Last backup failed: {status.error.message}</ErrorText>}
          <ErrorText>{error}</ErrorText>
          {note && <p className="rounded-md bg-success-soft px-3 py-2 text-sm text-success">{note}</p>}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Backups ({status.backups.length})</span>
              <button type="button" onClick={backupNow} disabled={busy} className={PRIMARY_BUTTON}>Back up now</button>
            </div>
            {status.backups.length === 0 ? (
              <p className="text-sm text-ink-muted">None yet.</p>
            ) : (
              <div className="max-h-48 divide-y divide-line overflow-y-auto rounded-lg border border-line">
                {status.backups.map(b => (
                  <div key={b.name} className="flex items-center gap-2 px-3 py-1.5 text-sm">
                    <span className="flex-1 text-ink">{dayLabel(b.date)}</span>
                    <span className="text-xs text-ink-faint">{size(b.size)}</span>
                    <button type="button" onClick={() => restore(b)} disabled={busy} className="rounded px-1.5 text-xs font-medium text-accent hover:bg-accent-soft">
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
