import React, { useEffect, useState } from 'react';

// In the desktop app: a banner when a newer version is on GitHub. (The
// browser version has no /app/info, so this shows nothing there.)
export default function UpdateBanner() {
  const [info, setInfo] = useState(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const check = () => fetch('/app/info', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .catch(() => null)
      .then(data => { if (!cancelled && data?.desktop) setInfo(data); });
    check();
    const timer = setInterval(check, 60 * 60 * 1000);
    return () => { cancelled = true; clearInterval(timer); };
  }, []);

  if (!info?.update || hidden) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm text-ink">
      <span aria-hidden>✨</span>
      <span className="flex-1">
        <span className="font-semibold">Version {info.update.version}</span> of Conor/OS is available (you have {info.version}).
        {' '}Download it, then replace this app with the new one. Your data stays as it is.
      </span>
      <a href={info.update.url} target="_blank" rel="noopener noreferrer" className="rounded-md bg-accent px-3 py-1 font-semibold text-on-accent hover:opacity-90">
        Download
      </a>
      <button type="button" onClick={() => setHidden(true)} aria-label="Hide until next time" className="text-ink-muted hover:text-ink">×</button>
    </div>
  );
}
