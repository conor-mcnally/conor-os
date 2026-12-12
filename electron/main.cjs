// ============================================================
//  LifeOS desktop app (Electron)
//
//  Runs the same local server as `npm start` (your data file, backups,
//  Garmin, calendars), serves the built dashboard from it, and opens a
//  window onto it. Data lives in ~/.lifeos, shared with the browser
//  version, so nothing moves when you switch.
//
//  Updates: on launch (and every 6 hours) it asks GitHub for the latest
//  release; if it's newer, the dashboard shows an "Update available" banner.
// ============================================================
const path = require('path');
const { app, BrowserWindow, shell, Menu } = require('electron');
const express = require('express');
const addRoutes = require('../server/routes.js');
const garmin = require('../server/garmin.js');
const { latestUpdate } = require('./updates.cjs');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PREFERRED_PORT = 47321;   // fixed, so the browser-side cache keeps the same address
const SMOKE_TEST = process.env.LIFEOS_SMOKE_TEST === '1'; // load, report, quit (used to check builds)

// ── Update check ────────────────────────────────────────────

let update = null; // { version, url } when a newer release exists

async function checkForUpdate() {
  const found = await latestUpdate(app.getVersion());
  if (found !== undefined) update = found; // undefined = couldn't tell (offline): keep what we had
}

// ── The local server ────────────────────────────────────────

function startServer() {
  const server = express();
  // What the dashboard asks the desktop app (version, update banner)
  server.get('/app/info', (req, res) => {
    res.set('Cache-Control', 'no-store').json({ desktop: true, version: app.getVersion(), platform: process.platform, update });
  });
  addRoutes(server);
  server.use(express.static(DIST, { index: 'index.html' }));
  server.use((req, res) => res.sendFile(path.join(DIST, 'index.html'))); // anything else: the app

  const listen = (port) => new Promise((resolve, reject) => {
    const s = server.listen(port, '127.0.0.1', () => resolve(s.address().port));
    s.on('error', reject);
  });
  // The usual port, or any free one if something else has it
  return listen(PREFERRED_PORT).catch(() => listen(0));
}

// ── The window ──────────────────────────────────────────────

function openWindow(url) {
  const win = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 900,
    minHeight: 600,
    title: 'LifeOS',
    show: !SMOKE_TEST,
    backgroundColor: '#f5f5f4',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });

  // Links to other sites open in your normal browser, not in the app
  win.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:\/\//.test(target)) shell.openExternal(target);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, target) => {
    if (!target.startsWith(url)) { event.preventDefault(); shell.openExternal(target); }
  });

  if (SMOKE_TEST) {
    win.webContents.once('did-finish-load', async () => {
      await new Promise(r => setTimeout(r, 1500));
      const titles = await win.webContents.executeJavaScript(
        "[...document.querySelectorAll('section h2 > span:first-child')].map(s => s.textContent).join(' | ')");
      console.log(`SMOKE OK ${url} :: ${titles}`);
      app.quit();
    });
    win.webContents.once('did-fail-load', (e, code, desc) => { console.log(`SMOKE FAIL ${desc}`); app.exit(1); });
  }

  win.loadURL(url);
  return win;
}

// ── Starting up ─────────────────────────────────────────────

if (!app.requestSingleInstanceLock()) {
  app.quit(); // already open: the first copy brings itself forward
} else {
  let mainWindow = null;
  app.on('second-instance', () => {
    if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); }
  });

  app.whenReady().then(async () => {
    if (process.platform === 'darwin') {
      Menu.setApplicationMenu(Menu.buildFromTemplate([
        { role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' },
      ]));
    }
    const port = await startServer();
    const url = `http://127.0.0.1:${port}/`;
    mainWindow = openWindow(url);
    if (!SMOKE_TEST) {
      checkForUpdate();
      setInterval(checkForUpdate, 6 * 60 * 60 * 1000);
    }
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) mainWindow = openWindow(url); });
  });

  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  // Don't leave a Garmin sync running after the app has gone: it would hold
  // files open and stop the installer from updating the app
  app.on('will-quit', () => garmin.stopAll());
}

