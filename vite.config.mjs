import { createRequire } from 'node:module';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import express from 'express';

const require = createRequire(import.meta.url);
const addRoutes = require('./server/routes.js');

// The dashboard's local routes (Garmin, calendars: see server/routes.js) on
// Vite's server, for both `npm start` and `npm run preview`
function localRoutes() {
  const app = express();
  addRoutes(app);
  return {
    name: 'conor-os-local-routes',
    configureServer(server) { server.middlewares.use(app); },
    configurePreviewServer(server) { server.middlewares.use(app); },
  };
}

export default defineConfig({
  plugins: [react(), localRoutes()],
  // localhost only: the routes above serve personal data
  server: { host: 'localhost', port: 3000, open: process.env.BROWSER !== 'none' },
  preview: { host: 'localhost', port: 3000 },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{js,jsx}', 'server/**/*.test.js'],
    setupFiles: ['src/test/setup.js'],
  },
});
