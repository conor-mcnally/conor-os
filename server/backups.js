// Automatic backups: copies of your data file in a folder you choose.
//   conor-os-backup-YYYY-MM-DD.json  (at most one a day; the latest that day wins)
// Daily or weekly, keeping the most recent `keep` of them. A backup is the
// same format as Export, so Import can read it too.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { DATA_DIR, display, writeJsonFile } = require('./paths');
const { readState, STATE_LABEL } = require('./state');

const CONFIG_FILE = path.join(DATA_DIR, 'backup.json');
const DEFAULT_FOLDER = path.join(os.homedir(), 'Documents', 'Conor-OS Backups');
const FREQUENCIES = { daily: 1, weekly: 7, off: null };
const NAME = /^conor-os-backup-(\d{4}-\d{2}-\d{2})\.json$/;
let lastError = null; // why the last backup failed, shown in the Backups dialog

const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function readConfig() {
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')); } catch { /* defaults */ }
  return {
    folder: typeof saved.folder === 'string' && saved.folder ? saved.folder : DEFAULT_FOLDER,
    frequency: saved.frequency in FREQUENCIES ? saved.frequency : 'daily',
    keep: Number.isInteger(saved.keep) && saved.keep >= 1 && saved.keep <= 365 ? saved.keep : 14,
  };
}

// Change settings. The folder must be a full path (~ allowed); it's created if needed.
function saveConfig(patch) {
  const config = { ...readConfig() };
  if (patch.folder !== undefined) {
    let folder = String(patch.folder).trim().replace(/^~(?=$|[\\/])/, os.homedir());
    if (!folder || !path.isAbsolute(folder)) throw new Error('Choose a full folder path, e.g. ~/Documents/Conor-OS Backups');
    folder = path.resolve(folder);
    try { fs.mkdirSync(folder, { recursive: true }); } catch (err) { throw new Error(`Can't use that folder: ${err.message}`); }
    config.folder = folder;
  }
  if (patch.frequency !== undefined) {
    if (!(patch.frequency in FREQUENCIES)) throw new Error('Unknown frequency');
    config.frequency = patch.frequency;
  }
  if (patch.keep !== undefined) {
    const keep = Number(patch.keep);
    if (!Number.isInteger(keep) || keep < 1 || keep > 365) throw new Error('Keep between 1 and 365 backups');
    config.keep = keep;
  }
  writeJsonFile(CONFIG_FILE, config);
  return config;
}

// Backups in the folder, newest first: [{ name, date, size, modified }]
function listBackups(folder = readConfig().folder) {
  let names = [];
  try { names = fs.readdirSync(folder); } catch { return []; }
  return names
    .map(name => ({ name, match: NAME.exec(name) }))
    .filter(x => x.match)
    .map(({ name, match }) => {
      const stat = fs.statSync(path.join(folder, name));
      return { name, date: match[1], size: stat.size, modified: stat.mtime.toISOString() };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// Back up now if one is due (or always, with force). Returns what happened;
// a failure is remembered for the Backups dialog and thrown.
function backup(options = {}) {
  try {
    const result = backupNow(options);
    if (result.done) lastError = null;
    return result;
  } catch (err) {
    lastError = { message: err.message, at: new Date().toISOString() };
    throw err;
  }
}

function backupNow({ force = false, now = new Date() } = {}) {
  const config = readConfig();
  const every = FREQUENCIES[config.frequency];
  if (!force && every === null) return { done: false, reason: 'off' };
  const saved = readState();
  if (!saved) return { done: false, reason: 'nothing saved yet' };

  const latest = listBackups(config.folder)[0];
  if (!force && latest) {
    const daysSince = Math.round((new Date(`${localDay(now)}T12:00:00`) - new Date(`${latest.date}T12:00:00`)) / 86400000);
    if (daysSince < every) return { done: false, reason: 'not due' };
  }

  const name = `conor-os-backup-${localDay(now)}.json`;
  writeJsonFile(path.join(config.folder, name), { ...saved, backedUpAt: now.toISOString() });

  // Keep only the newest `keep` (and only ever touch our own files)
  for (const old of listBackups(config.folder).slice(config.keep)) {
    try { fs.unlinkSync(path.join(config.folder, old.name)); } catch { /* already gone */ }
  }
  return { done: true, name };
}

// The contents of one backup (for restoring). Only our own file names.
function readBackup(name) {
  if (!NAME.test(String(name))) throw new Error('Not a backup file');
  return fs.readFileSync(path.join(readConfig().folder, name), 'utf8');
}

function status() {
  const config = readConfig();
  const backups = listBackups(config.folder);
  return {
    folder: config.folder,
    folderLabel: display(config.folder),
    defaultFolder: display(DEFAULT_FOLDER),
    frequency: config.frequency,
    keep: config.keep,
    latest: backups[0] ?? null,
    backups: backups.slice(0, 30),
    error: lastError,
    dataFile: STATE_LABEL,
  };
}

module.exports = { status, saveConfig, backup, listBackups, readBackup, DEFAULT_FOLDER };
