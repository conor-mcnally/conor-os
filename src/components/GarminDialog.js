import React, { useEffect, useState } from 'react';
import { ago, useGarmin } from '../garmin';

// Connect Garmin: install support (first time only) → log in → MFA code if
// Garmin asks → connected (sync now / disconnect).

const FIELD =
  'w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink outline-none ' +
  'placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent/20';
const PRIMARY =
  'rounded-md bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:opacity-50';
const SECONDARY =
  'rounded-md border border-line px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink disabled:opacity-50';

function ErrorText({ children }) {
  return children ? <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">{children}</p> : null;
}

function Install({ onDone }) {
  const garmin = useGarmin();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const install = async () => {
    setBusy(true);
    setError(null);
    try {
      await garmin.install();
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted">
        First, the dashboard needs to install a small Garmin helper on this Mac. This only happens once.
      </p>
      <ErrorText>{error}</ErrorText>
      <button type="button" onClick={install} disabled={busy} className={PRIMARY}>
        {busy ? 'Installing… (can take a minute)' : 'Install Garmin support'}
      </button>
    </div>
  );
}

function Login({ onNeedsCode, onConnected }) {
  const garmin = useGarmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await garmin.login(email, password);
      setPassword(''); // don't keep it around once it's been used
      if (result.status === 'needs_mfa') onNeedsCode(result.loginId);
      else onConnected(result.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block space-y-1">
        <span className="text-xs font-medium text-ink-muted">Garmin email</span>
        <input
          type="email"
          autoComplete="username"
          required
          autoFocus
          value={email}
          onChange={e => setEmail(e.target.value)}
          className={FIELD}
        />
      </label>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-ink-muted">Password</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={e => setPassword(e.target.value)}
          className={FIELD}
        />
      </label>
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy || !email || !password} className={`${PRIMARY} w-full`}>
        {busy ? 'Connecting…' : 'Connect'}
      </button>
      <p className="text-xs text-ink-faint">
        Your password goes only to Garmin, from this Mac, and is never saved. The dashboard keeps a
        login token on this Mac (in ~/.garminconnect) so you don't have to log in again.
      </p>
    </form>
  );
}

function Code({ loginId, onConnected, onRestart }) {
  const garmin = useGarmin();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [expired, setExpired] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await garmin.verify(loginId, code);
      onConnected(result.name);
    } catch (err) {
      setError(err.message);
      setExpired(Boolean(err.expired));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm text-ink-muted">Garmin sent a verification code to your email or phone. Enter it here.</p>
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        maxLength={8}
        aria-label="Verification code"
        placeholder="Code"
        value={code}
        onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
        disabled={expired}
        className={`${FIELD} text-center text-lg tracking-[0.4em] tabular-nums`}
      />
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-2">
        {expired ? (
          <button type="button" onClick={onRestart} className={`${PRIMARY} flex-1`}>Start again</button>
        ) : (
          <>
            <button type="submit" disabled={busy || code.length < 4} className={`${PRIMARY} flex-1`}>
              {busy ? 'Checking…' : 'Verify'}
            </button>
            <button type="button" onClick={onRestart} className={SECONDARY}>Back</button>
          </>
        )}
      </div>
    </form>
  );
}

function Connected({ name }) {
  const garmin = useGarmin();
  const [busy, setBusy] = useState(false);
  const account = name || garmin.connection.account;

  const disconnect = async () => {
    if (!window.confirm('Disconnect Garmin? The dashboard will forget its Garmin login and synced data on this Mac.')) return;
    setBusy(true);
    try { await garmin.disconnect(); } finally { setBusy(false); }
  };

  let lastSync = 'Not synced yet';
  if (garmin.syncing) lastSync = 'Syncing…';
  else if (garmin.syncedAt) lastSync = `Last synced ${ago(garmin.syncedAt)}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-lg bg-success-soft px-3 py-2.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-xs font-bold text-on-accent">✓</span>
        <div className="text-sm">
          <div className="font-medium text-ink">Connected{account ? ` as ${account}` : ''}</div>
          <div className="text-xs text-ink-muted">{lastSync}</div>
        </div>
      </div>
      {garmin.error && <ErrorText>Last sync failed: {garmin.error}</ErrorText>}
      <p className="text-xs text-ink-faint">
        The dashboard syncs when you open it (if the data is over 30 minutes old). It only sees what your
        watch has uploaded to Garmin Connect through the app on your phone.
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={garmin.sync} disabled={garmin.syncing} className={`${PRIMARY} flex-1`}>
          Sync now
        </button>
        <button type="button" onClick={disconnect} disabled={busy} className={`${SECONDARY} hover:text-danger`}>
          Disconnect
        </button>
      </div>
    </div>
  );
}

export default function GarminDialog() {
  const garmin = useGarmin();
  const { dialogOpen, closeDialog, connection } = garmin;
  // null = follow the connection status; otherwise a step forced by the flow
  const [step, setStep] = useState(null);
  const [loginId, setLoginId] = useState(null);
  const [name, setName] = useState(null);

  // Start from the right step each time it opens
  useEffect(() => {
    if (dialogOpen) { setStep(null); setLoginId(null); setName(null); }
  }, [dialogOpen]);

  useEffect(() => {
    if (!dialogOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') closeDialog(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dialogOpen, closeDialog]);

  if (!dialogOpen) return null;

  const current = step
    ?? (!connection.loaded ? 'checking' : !connection.installed ? 'install' : connection.connected ? 'connected' : 'login');

  const onConnected = (accountName) => {
    setName(accountName);
    setStep('connected');
    garmin.connected();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={e => { if (e.target === e.currentTarget) closeDialog(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="garmin-dialog-title"
        className="w-full max-w-sm rounded-xl border border-line bg-surface p-5 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="garmin-dialog-title" className="font-display text-base font-semibold text-ink">
            {current === 'connected' ? 'Garmin' : 'Connect Garmin'}
          </h2>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close"
            className="flex size-7 items-center justify-center rounded-md text-lg text-ink-faint hover:bg-subtle hover:text-ink"
          >
            ×
          </button>
        </div>

        {current === 'checking' && <p className="text-sm text-ink-muted">Checking…</p>}
        {current === 'install' && <Install onDone={() => setStep('login')} />}
        {current === 'login' && (
          <Login onNeedsCode={id => { setLoginId(id); setStep('code'); }} onConnected={onConnected} />
        )}
        {current === 'code' && (
          <Code loginId={loginId} onConnected={onConnected} onRestart={() => { setLoginId(null); setStep('login'); }} />
        )}
        {current === 'connected' && <Connected name={name} />}
      </div>
    </div>
  );
}
