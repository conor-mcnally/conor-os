<<<<<<< HEAD
# conor-os
A web app that acts as a personal dashboard, including to-do lists, daily tracking, financials &amp; health monitoring. Potentially more to be added soon
=======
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

## Customising Your Dashboard

**All your personal data lives in one file: `src/data.js`**

Open it and edit freely — no React knowledge needed:

- `HERO` — your name and title
- `HABITS` — your 7-day habit pips (true/false per day)
- `VITALS` — steps, sleep, water, calories targets
- `SCHEDULE` — your daily time blocks (set `active: true` for the current one)
- `QUESTS` — your tasks (can also tick these off live in the UI)
- `CAMPAIGNS` — long-term goals with progress %
- `TREASURY` — income + expenses for the month
- `STUDIES` — learning tracks with streak + progress
- `MOTTO` — the quote in the footer

---

## File Structure

```
src/
  data.js                  ← EDIT THIS — all your content
  index.css                ← global styles + Skyrim palette
  App.js                   ← layout
  components/
    Header.js              ← live clock + title
    HabitsPanel.js         ← daily rites
    VitalsPanel.js         ← steps, sleep, water, calories
    SchedulePanel.js       ← today's time blocks
    QuestsPanel.js         ← tasks (click diamond to tick off)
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

## Garmin Sync (Coming Soon)

The Vitals panel is ready to receive live data.
A Python sync script will pull steps, sleep, HRV etc. from Garmin Connect
and write to `src/garmin.json` — the dashboard will read it automatically.
>>>>>>> af49e80 (Initial Commit)
