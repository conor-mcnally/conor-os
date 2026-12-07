# Conor/OS — Chronicle Dashboard

Your personal Skyrim-themed life dashboard. Built in React.

---

## Getting Started

### 1. Install dependencies
Make sure you have [Node.js](https://nodejs.org/) installed (v16+), then:

```bash
cd conor-os
npm install
```

### 2. Run locally
```bash
npm start
```
Opens at `http://localhost:3000` in your browser.

---

## Using Your Dashboard

Everything is edited on the dashboard itself and saved in your browser automatically.

- **Daily actions** work straight away:
  - tick quests
  - click habit pips
  - type a new quest and press Enter
  - press `+ Log pay` in the Treasury on payday, and click an expense amount to update it
  - click a vital's number to log it
  - click your name, your title or the motto to change them
- **Everything else**: hit `edit` in a panel's title bar. From there you can rename, add and remove items, change targets, set the current schedule block, cycle quest priority and bar colour, and so on. Hit `done` to go back.
- **Footer**:
  - `Export` downloads a JSON backup of everything.
  - `Import` restores a backup.
  - `Reset` goes back to the starting data.

**Follows the calendar automatically:**
- **Schedule:** the block marked "Now" follows the clock.
- **Habits:** pips run Monday to Sunday for the current week, with today highlighted. They clear every Monday.
- **Treasury:** shows the current month. Each new month starts with no pay logged. Fixed expenses such as rent carry over, and variable ones reset to £0.
- **Archive:** each finished week of habits and month of treasury is kept in `archive`, which is included in exports.

Data is saved per browser (localStorage), so Chrome and Safari each have their own copy. Use Export/Import to move it between them.

`src/data.js` holds the **starting data** for a fresh dashboard. Editing it won't change a dashboard that has already saved data; use `Reset` to reload from it.

---

## File Structure

```
tailwind.config.js         ← theme colours, fonts, animations
garmin/sync.py             ← Garmin → dashboard sync script
src/
  data.js                  ← starting data for a fresh dashboard
  store.js                 ← saving/loading, backups, weekly/monthly rollover
  garmin.js                ← reads the Garmin sync file
  setupProxy.js            ← dev server: serves garmin/garmin.json
  time.js                  ← date & time helpers
  index.css                ← font import + base styles
  App.js                   ← layout
  components/
    ui.js                  ← shared Panel, ProgressBar, form fields
    Header.js              ← live clock + title
    HabitsPanel.js         ← daily rites
    VitalsPanel.js         ← steps, sleep, water, calories
    SchedulePanel.js       ← today's time blocks
    QuestsPanel.js         ← tasks + quick add
    CampaignsPanel.js      ← long-term goal bars
    TreasuryPanel.js       ← finance summary
    StudiesPanel.js        ← learning tracker
    Footer.js              ← motto
```

---

## Making it a Desktop App (Electron)

When you're ready to run this as a proper native window:

```bash
npm install --save-dev electron concurrently wait-on
```

Then add to `package.json`:
```json
"main": "electron/main.js",
"scripts": {
  "electron": "concurrently \"npm start\" \"wait-on http://localhost:3000 && electron .\""
}
```

Create `electron/main.js`:
```js
const { app, BrowserWindow } = require('electron');
app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 1400, height: 860, frame: false });
  win.loadURL('http://localhost:3000');
});
```

Run with `npm run electron`.

---

## Garmin Sync

A Python script pulls today's numbers from Garmin Connect every 15 minutes:
- steps and sleep (they replace the manual values on the Vitals cards)
- water, if you log it in the Garmin app
- resting heart rate, HRV, Body Battery, sleep score, stress and active calories, shown as extra tiles

Nourishment stays manual, because Garmin only tracks calories burned, not eaten.

**One-time setup** (needs Python 3):

```bash
npm run garmin:setup   # creates garmin/.venv and installs the garminconnect library
npm run garmin:login   # asks for your Garmin email, password and MFA code
```

Run `garmin:login` in a normal Terminal window, because it asks you to type things. It saves a login token in `~/.garminconnect` that only you can read. Your password is never saved. If the token ever expires, run `garmin:login` again.

**Every day**, alongside `npm start`, in a second Terminal tab:

```bash
npm run garmin         # syncs now, then every 15 minutes (Ctrl+C to stop)
```

The data is written to `garmin/garmin.json`, which git ignores, and the dashboard checks it every minute. If the sync stops, the Vitals panel says so.

The sync uses [`garminconnect`](https://github.com/cyberjunky/python-garminconnect), an unofficial library, because Garmin has no official API for personal accounts. If Garmin changes their site, it can break until the library is updated (`garmin/.venv/bin/pip install -U garminconnect`).
