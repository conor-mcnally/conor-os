// ============================================================
//  Garmin helper: finds Python, installs the Garmin library, and runs
//  garmin/sync.py. Works on macOS, Windows and Linux.
//
//  Used by the dev server (src/setupProxy.js) and the npm scripts
//  (scripts/garmin.js).
// ============================================================
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync, spawn } = require('child_process');

// ── This computer ───────────────────────────────────────────

const PLATFORM = process.platform === 'darwin' ? 'mac' : process.platform === 'win32' ? 'windows' : 'linux';
const PLATFORM_NAME = { mac: 'macOS', windows: 'Windows', linux: 'Linux' }[PLATFORM];

// A path in the home folder, written the way people on this system expect
const homeLabel = (name) => (PLATFORM === 'windows' ? `%USERPROFILE%\\${name}` : `~/${name}`);

// ── Paths ───────────────────────────────────────────────────

const { DATA_DIR } = require('./paths');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'garmin', 'sync.py');
const REQUIREMENTS = path.join(ROOT, 'garmin', 'requirements.txt');

// Your Garmin data and the Python helper live in the shared data folder
// (~/.lifeos/garmin), so the browser dashboard and the desktop app share them
const GARMIN_DIR = path.join(DATA_DIR, 'garmin');
const GARMIN_FILE = path.join(GARMIN_DIR, 'garmin.json');
const HISTORY_FILE = path.join(GARMIN_DIR, 'history.json');
const VENV = path.join(GARMIN_DIR, '.venv');

// The Python environment keeps its programs in Scripts\ on Windows, bin/ elsewhere
const venvPython = (venv) => (PLATFORM === 'windows'
  ? path.join(venv, 'Scripts', 'python.exe')
  : path.join(venv, 'bin', 'python'));
const NEW_PYTHON = venvPython(VENV);
// Installs made before the data folder existed live in the project's garmin/
// folder; keep using one of those rather than making you reinstall
const OLD_PYTHON = venvPython(path.join(ROOT, 'garmin', '.venv'));
const pythonPath = () => (fs.existsSync(NEW_PYTHON) || !fs.existsSync(OLD_PYTHON) ? NEW_PYTHON : OLD_PYTHON);

// Move synced data from the project's garmin/ folder into the data folder (once)
for (const name of ['garmin.json', 'history.json']) {
  const from = path.join(ROOT, 'garmin', name);
  const to = path.join(GARMIN_DIR, name);
  try {
    if (fs.existsSync(from) && !fs.existsSync(to)) {
      fs.mkdirSync(GARMIN_DIR, { recursive: true, mode: 0o700 });
      fs.copyFileSync(from, to);
    }
  } catch { /* leave it; the next sync writes a fresh one */ }
}

const TOKEN_DIR = process.env.GARMINTOKENS
  ? process.env.GARMINTOKENS.replace(/^~/, os.homedir())
  : path.join(os.homedir(), '.garminconnect');
const TOKEN_FILE = path.join(TOKEN_DIR, 'garmin_tokens.json');
const TOKEN_LABEL = process.env.GARMINTOKENS || homeLabel('.garminconnect');

const isInstalled = () => fs.existsSync(pythonPath());
const isConnected = () => fs.existsSync(TOKEN_FILE);

// ── Finding Python ──────────────────────────────────────────

const MIN_PYTHON = [3, 12]; // what the garminconnect library needs

// Tried in order. Windows has the `py` launcher; elsewhere a versioned name
// often points at a newer Python than plain `python3` (macOS's own is older).
const CANDIDATES = PLATFORM === 'windows'
  ? [['py', ['-3']], ['python', []], ['python3', []]]
  : [['python3.14', []], ['python3.13', []], ['python3.12', []], ['python3', []], ['python', []]];

const INSTALL_HINT = {
  mac: 'Install it from python.org, or with Homebrew: brew install python',
  windows: 'Install it from python.org (tick “Add python.exe to PATH”) or the Microsoft Store, then restart npm start',
  linux: 'Install it with your package manager, e.g. on Ubuntu: sudo apt install python3.12 python3.12-venv',
}[PLATFORM];

function pythonVersion(cmd, args) {
  return new Promise(resolve => {
    execFile(cmd, [...args, '-c', 'import sys; print("%d.%d" % sys.version_info[:2])'],
      { timeout: 10 * 1000, windowsHide: true },
      (err, stdout) => {
        const match = !err && /^(\d+)\.(\d+)/.exec(String(stdout).trim());
        resolve(match ? [Number(match[1]), Number(match[2])] : null);
      });
  });
}

const atLeast = ([a, b], [x, y]) => a > x || (a === x && b >= y);

// The first Python new enough for Garmin, or an error that says what to do
async function findPython(candidates = CANDIDATES) {
  const tooOld = [];
  for (const [cmd, args] of candidates) {
    const version = await pythonVersion(cmd, args);
    if (!version) continue;
    if (atLeast(version, MIN_PYTHON)) return { cmd, args, version: version.join('.') };
    tooOld.push(`${cmd} is ${version.join('.')}`);
  }
  const need = `Python ${MIN_PYTHON.join('.')} or newer`;
  throw new Error(tooOld.length
    ? `Garmin support needs ${need}, but this computer only has older versions (${tooOld.join(', ')}). ${INSTALL_HINT}.`
    : `Garmin support needs ${need}, which isn't installed. ${INSTALL_HINT}.`);
}

// ── Installing ──────────────────────────────────────────────

// Python runs from the home folder, never from the app's own folder: on
// Windows a program's working folder is locked while it runs, and a leftover
// Python there stopped the installer from replacing the app.
const CWD = os.homedir();

// Every Python still running, so quitting the app can stop them (see stopAll)
const children = new Set();
function track(child) {
  children.add(child);
  child.on('exit', () => children.delete(child));
  return child;
}

// Stop any Python still running. On Windows the venv's python.exe starts the
// real Python as a child of its own, so stop the whole tree.
function stopAll() {
  for (const child of children) {
    if (child.exitCode !== null || !child.pid) continue;
    if (PLATFORM === 'windows') {
      try { execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }); } catch { /* already gone */ }
    } else {
      child.kill();
    }
  }
  children.clear();
}

function run(cmd, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    track(execFile(cmd, args, { cwd: CWD, timeout: timeoutMs, windowsHide: true }, (err, _out, stderr) => {
      if (err) reject(Object.assign(err, { stderr: String(stderr || '') }));
      else resolve();
    }));
  });
}

let installing = null;

// Create garmin/.venv with a suitable Python and install the library.
// `log` gets progress lines (the npm script prints them).
function install(log = () => {}) {
  if (!installing) {
    installing = (async () => {
      const python = await findPython();
      log(`Using ${python.cmd} ${python.args.join(' ')} (Python ${python.version}) on ${PLATFORM_NAME}`);
      try {
        fs.mkdirSync(GARMIN_DIR, { recursive: true, mode: 0o700 });
        await run(python.cmd, [...python.args, '-m', 'venv', VENV], 2 * 60 * 1000);
      } catch (err) {
        const linuxHint = PLATFORM === 'linux' && /ensurepip|venv/.test(err.stderr)
          ? ` On Debian/Ubuntu also install the venv package, e.g. sudo apt install python${python.version}-venv.`
          : '';
        throw new Error(`Couldn't create the Python environment: ${(err.stderr || err.message).trim()}${linuxHint}`);
      }
      log('Installing the Garmin library…');
      try {
        await run(NEW_PYTHON, ['-m', 'pip', 'install', '-q', '-r', REQUIREMENTS], 5 * 60 * 1000);
      } catch (err) {
        throw new Error(`Couldn't install the Garmin library: ${(err.stderr || err.message).trim()}`);
      }
      log('Done.');
    })().finally(() => { installing = null; });
  }
  return installing;
}

// ── Running sync.py ─────────────────────────────────────────

// Run sync.py with optional JSON on stdin; resolves { code, stdout, stderr }.
// Passwords travel on stdin, never in arguments.
function runScript(args, input, timeoutMs = 90 * 1000) {
  return new Promise(resolve => {
    const child = track(spawn(pythonPath(), [SCRIPT, ...args], { cwd: CWD, windowsHide: true, env: { ...process.env, LIFEOS_DIR: DATA_DIR } }));
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill(), timeoutMs);
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    child.on('error', err => { clearTimeout(timer); resolve({ code: 1, stdout, stderr: err.message }); });
    child.on('close', code => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
    child.stdin.end(input ? JSON.stringify(input) : '');
  });
}

module.exports = {
  PLATFORM, PLATFORM_NAME, homeLabel,
  ROOT, GARMIN_FILE, HISTORY_FILE, pythonPath, DATA_DIR, SCRIPT, TOKEN_FILE, TOKEN_LABEL,
  isInstalled, isConnected, isInstalling: () => Boolean(installing),
  findPython, install, runScript, stopAll,
};
