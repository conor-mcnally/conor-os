#!/usr/bin/env node
// npm run garmin:setup | garmin:login | garmin
// Runs the Garmin helper with the right Python for macOS, Windows or Linux.
const { spawn } = require('child_process');
const garmin = require('../server/garmin');

const command = process.argv[2] || 'sync';

async function main() {
  if (command === 'setup') {
    await garmin.install(line => console.log(line));
    console.log('Next: npm run garmin:login (or use Connect Garmin in the dashboard).');
    return 0;
  }
  if (!garmin.isInstalled()) {
    console.error("Garmin support isn't installed yet. Run: npm run garmin:setup");
    return 1;
  }
  // login asks for email, password and code, so it needs this terminal
  const args = command === 'login' ? ['login'] : [];
  return new Promise(resolve => {
    const child = spawn(garmin.pythonPath(), [garmin.SCRIPT, ...args], {
      cwd: garmin.ROOT, stdio: 'inherit', env: { ...process.env, CONOR_OS_DIR: garmin.DATA_DIR },
    });
    child.on('error', err => { console.error(err.message); resolve(1); });
    child.on('exit', code => resolve(code ?? 1));
  });
}

main().then(code => { process.exitCode = code; }, err => { console.error(err.message); process.exitCode = 1; });
