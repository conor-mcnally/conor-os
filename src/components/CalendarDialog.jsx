import React, { useState } from 'react';
import { useCalendar } from '../calendar';
import {
  ErrorText, FORM_FIELD, Modal, PRIMARY_BUTTON, RemoveButton, SECONDARY_BUTTON,
} from './ui';

// Calendars: connect Apple iCloud and/or add Google (or any iCal) links, and
// choose which calendars show in the Schedule panel.

function Steps({ children }) {
  return (
    <details className="rounded-md bg-subtle px-3 py-2 text-xs text-ink-muted">
      <summary className="cursor-pointer font-medium text-ink">How do I get this?</summary>
      <ol className="mt-1.5 list-decimal space-y-1 pl-4">{children}</ol>
    </details>
  );
}

const ExternalLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-accent underline underline-offset-2">
    {children}
  </a>
);

// A calendar's show / hide checkbox
function CalendarRow({ cal, onToggle, onRemove }) {
  return (
    <div className="flex items-center gap-2 py-1">
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={cal.selected}
          onChange={e => onToggle(e.target.checked)}
          className="size-4 accent-accent"
        />
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: cal.color }} aria-hidden />
        <span className="truncate">{cal.name}</span>
      </label>
      {onRemove && <RemoveButton label={cal.name} onClick={onRemove} />}
    </div>
  );
}

// Runs an action with busy / error state
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

function AppleSection() {
  const cal = useCalendar();
  const apple = cal.status.apple;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, run } = useAction();

  if (apple) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-ink-muted">Connected as <span className="font-medium text-ink">{apple.email}</span></p>
        <div>
          {apple.calendars.map(c => (
            <CalendarRow key={c.id} cal={c} onToggle={on => run(() => cal.setSelected(c.id, on))} />
          ))}
        </div>
        <ErrorText>{error}</ErrorText>
        <button
          type="button"
          disabled={busy}
          onClick={() => window.confirm('Disconnect iCloud? Its events will stop showing and the saved password is deleted.')
            && run(cal.disconnectApple)}
          className={`${SECONDARY_BUTTON} hover:text-danger`}
        >
          Disconnect iCloud
        </button>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => cal.connectApple(email, password))) setPassword('');
  };

  return (
    <form onSubmit={submit} className="space-y-2.5">
      <p className="text-sm text-ink-muted">
        Uses your Apple ID and an <strong className="font-medium text-ink">app-specific password</strong>: a separate
        password Apple lets you make for apps like this. It can only read and sync data, and you can revoke it any time.
      </p>
      <Steps>
        <li>Go to <ExternalLink href="https://account.apple.com">account.apple.com</ExternalLink> and sign in.</li>
        <li>Open <strong>Sign-In and Security</strong>, then <strong>App-Specific Passwords</strong>.</li>
        <li>Create one called “LifeOS” and paste it below.</li>
      </Steps>
      <input
        type="email"
        autoComplete="username"
        required
        placeholder="Apple ID email"
        aria-label="Apple ID email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className={FORM_FIELD}
      />
      <input
        type="password"
        autoComplete="off"
        required
        placeholder="App-specific password (xxxx-xxxx-xxxx-xxxx)"
        aria-label="App-specific password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        className={FORM_FIELD}
      />
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy || !email || !password} className={`${PRIMARY_BUTTON} w-full`}>
        {busy ? 'Connecting…' : 'Connect iCloud'}
      </button>
    </form>
  );
}

function LinksSection() {
  const cal = useCalendar();
  const [url, setUrl] = useState('');
  const { busy, error, run } = useAction();

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => cal.addLink(url))) setUrl('');
  };

  return (
    <div className="space-y-2.5">
      {cal.status.links.length > 0 && (
        <div>
          {cal.status.links.map(c => (
            <CalendarRow
              key={c.id}
              cal={c}
              onToggle={on => run(() => cal.setSelected(c.id, on))}
              onRemove={() => window.confirm(`Remove “${c.name}”?`) && run(() => cal.removeLink(c.id))}
            />
          ))}
        </div>
      )}
      <form onSubmit={submit} className="space-y-2.5">
        <Steps>
          <li>Open <ExternalLink href="https://calendar.google.com">Google Calendar</ExternalLink> on a computer and go to <strong>Settings</strong> (⚙︎).</li>
          <li>Under <strong>Settings for my calendars</strong>, pick the calendar.</li>
          <li>Scroll down to <strong>Integrate calendar</strong>. The last box there is the <strong>Secret address in iCal format</strong>. It's hidden behind dots, so click its copy button and paste it below. The right link has <code>private-</code> in it. (Not the Public address. Your calendar doesn't need to be public.)</li>
          <li>Repeat for each calendar you want. Keep these links private: anyone with one can see that calendar. If one gets out, click <strong>Reset</strong> next to it in Google Calendar for a new link.</li>
          <li>No Secret address? Work and school accounts sometimes have it turned off by the admin. A personal Gmail calendar will have it.</li>
        </Steps>
        <div className="flex gap-2">
          <input
            type="url"
            required
            placeholder="https://calendar.google.com/calendar/ical/…"
            aria-label="Calendar link"
            value={url}
            onChange={e => setUrl(e.target.value)}
            className={`${FORM_FIELD} min-w-0 flex-1`}
          />
          <button type="submit" disabled={busy || !url} className={PRIMARY_BUTTON}>
            {busy ? 'Adding…' : 'Add'}
          </button>
        </div>
        <ErrorText>{error}</ErrorText>
      </form>
    </div>
  );
}

export default function CalendarDialog() {
  const cal = useCalendar();
  return (
    <Modal open={cal.dialogOpen} onClose={cal.closeDialog} id="calendar-dialog" title="Calendars" className="max-w-md">
      <div className="space-y-5">
        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-ink">Apple iCloud</h3>
          <AppleSection />
        </section>
        <section className="space-y-2 border-t border-line pt-4">
          <h3 className="text-sm font-semibold text-ink">Google Calendar <span className="font-normal text-ink-muted">or any iCal link</span></h3>
          <LinksSection />
        </section>
        <p className="border-t border-line pt-3 text-xs text-ink-faint">
          Calendar details are saved on this computer only{cal.status.savedIn ? ` (in ${cal.status.savedIn})` : ''},
          never in the project folder, and are only used to read your events.
        </p>
      </div>
    </Modal>
  );
}
