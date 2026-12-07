// Dev-server hooks (Create React App loads this automatically).
//
//   GET  /garmin.json   the file written by the Garmin sync (garmin/garmin.json).
//                       It lives outside public/ so a sync doesn't reload the page.
//   POST /garmin/sync   runs garmin/sync.py once and waits for it.
//
// Both only answer requests from this computer: the dev server is reachable
// from other devices on the network, and this is personal health data.
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const ROOT = path.join(__dirname, '..');
const GARMIN_FILE = path.join(ROOT, 'garmin', 'garmin.json');
const PYTHON = path.join(ROOT, 'garmin', '.venv', 'bin', 'python');
const SCRIPT = path.join(ROOT, 'garmin', 'sync.py');

const LOCAL = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const isLocal = req => LOCAL.has(req.socket.remoteAddress);
const forbidden = res => res.status(403).json({ error: 'Garmin data is only available on this computer' });

let running = null; // one sync at a time; extra requests wait for the same run

function runSync() {
  if (!running) {
    running = new Promise(resolve => {
      execFile(PYTHON, [SCRIPT], { cwd: ROOT, timeout: 90 * 1000 }, (err, stdout, stderr) => {
        running = null;
        resolve({ err, stdout, stderr });
      });
    });
  }
  return running;
}

// The script's error message, without its per-endpoint warnings ("  ! …")
const errorText = (stderr, err) =>
  stderr.split('\n').filter(l => l.trim() && !l.startsWith('  !')).join(' ').trim() || err.message;

module.exports = function (app) {
  app.get('/garmin.json', (req, res) => {
    if (!isLocal(req)) return forbidden(res);
    fs.readFile(GARMIN_FILE, (err, contents) => {
      if (err) return res.status(404).json({ error: 'Garmin has not synced yet' });
      res.set('Cache-Control', 'no-store').type('application/json').send(contents);
    });
  });

  app.post('/garmin/sync', async (req, res) => {
    if (!isLocal(req)) return forbidden(res);
    // A custom header means other websites can't trigger this from your browser
    if (req.get('X-Requested-With') !== 'conor-os') return res.status(400).json({ error: 'Bad request' });
    if (!fs.existsSync(PYTHON)) {
      return res.status(500).json({ error: "Garmin sync isn't set up. Run: npm run garmin:setup" });
    }
    const { err, stdout, stderr } = await runSync();
    if (err) return res.status(502).json({ error: errorText(stderr, err) });
    res.json({ ok: true, message: stdout.trim() });
  });
};
