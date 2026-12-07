// Dev-server hook (Create React App loads this automatically).
// Serves the file written by the Garmin sync (garmin/garmin.json) at
// /garmin.json. It lives outside public/ so each sync doesn't reload the page.
const fs = require('fs');
const path = require('path');

const GARMIN_FILE = path.join(__dirname, '..', 'garmin', 'garmin.json');

module.exports = function (app) {
  app.get('/garmin.json', (req, res) => {
    fs.readFile(GARMIN_FILE, (err, contents) => {
      if (err) return res.status(404).json({ error: 'Garmin has not synced yet' });
      res.set('Cache-Control', 'no-store').type('application/json').send(contents);
    });
  });
};
