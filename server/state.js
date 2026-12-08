// Your dashboard data, saved as a file: ~/.conor-os/data.json
// The browser keeps a copy too (so the theme applies instantly), but this
// file is the real one, shared with the desktop app.
const fs = require('fs');
const path = require('path');
const { DATA_DIR, display, writeJsonFile } = require('./paths');

const STATE_FILE = path.join(DATA_DIR, 'data.json');

// { version, savedAt, data } or null if nothing's been saved yet
function readState() {
  try {
    const saved = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return saved && typeof saved === 'object' && saved.data ? saved : null;
  } catch {
    return null;
  }
}

function writeState(saved) {
  if (!saved || typeof saved !== 'object' || !saved.data || typeof saved.data !== 'object') {
    throw new Error('Nothing to save');
  }
  const record = { version: saved.version ?? 0, savedAt: saved.savedAt || new Date().toISOString(), data: saved.data };
  if (saved.fresh === true) record.fresh = true; // untouched starting data (see newer() in src/store.jsx)
  writeJsonFile(STATE_FILE, record);
  return record;
}

module.exports = { STATE_FILE, STATE_LABEL: display(STATE_FILE), readState, writeState };
