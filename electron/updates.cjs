// Is there a newer release on GitHub? (Used by the desktop app's main process.)
const RELEASES = 'https://api.github.com/repos/conor-mcnally/conor-os/releases/latest';

const parts = (v) => String(v).replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);

// "1.2.0" newer than "1.1.9"?
function isNewer(latest, current) {
  const [a, b] = [parts(latest), parts(current)];
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  return false;
}

// { version, url } for a newer release, null if up to date, undefined if we couldn't tell
async function latestUpdate(currentVersion, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(RELEASES, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return undefined;
    const release = await res.json();
    if (!release.tag_name || release.draft || release.prerelease) return null;
    return isNewer(release.tag_name, currentVersion)
      ? { version: release.tag_name.replace(/^v/, ''), url: release.html_url }
      : null;
  } catch {
    return undefined; // offline: try again later
  }
}

module.exports = { isNewer, latestUpdate, RELEASES };
