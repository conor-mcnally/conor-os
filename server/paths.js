// Where the dashboard keeps everything on this computer. One folder, shared by
// the browser dashboard (npm start) and the desktop app:
//
//   ~/.conor-os/             (%USERPROFILE%\.conor-os on Windows)
//     data.json              your dashboard data
//     calendar.json          calendar connections
//     backup.json            backup settings
//     garmin/                Garmin history, today's numbers, Python helper
//
// Set CONOR_OS_DIR to use somewhere else (the tests do).
const os = require('os');
const path = require('path');

const DATA_DIR = process.env.CONOR_OS_DIR
  ? path.resolve(process.env.CONOR_OS_DIR.replace(/^~(?=$|[\\/])/, os.homedir()))
  : path.join(os.homedir(), '.conor-os');

// A path written the way people on this system expect (~/… or %USERPROFILE%\…)
function display(p) {
  const home = os.homedir();
  if (!p.startsWith(home)) return p;
  return process.platform === 'win32' ? `%USERPROFILE%${p.slice(home.length)}` : `~${p.slice(home.length)}`;
}

// Write JSON to a temp file then rename it into place, so a crash or a
// reader halfway through never sees half a file. Readable only by you.
function writeJsonFile(file, value) {
  const fs = require('fs');
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

module.exports = { DATA_DIR, display, writeJsonFile };
