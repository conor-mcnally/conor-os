// Loading and saving through the local server's data file
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { StoreProvider, useSection, defaultState } from '../store';

let container;
let root;
let file;      // what the "server" has saved
let posts;
const flush = async () => { for (let i = 0; i < 6; i++) await act(async () => { await Promise.resolve(); }); };

function Motto() {
  const [motto, setMotto] = useSection('motto');
  return <button type="button" onClick={() => setMotto('changed')}>{motto}</button>;
}

beforeEach(() => {
  posts = [];
  file = null;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('fetch', vi.fn(async (url, opts = {}) => {
    if (url !== '/state') return { ok: false, status: 404, json: async () => ({}) };
    if (opts.method === 'POST') { file = JSON.parse(opts.body); posts.push(file); return { ok: true, status: 200, json: async () => ({ ok: true }) }; }
    return file ? { ok: true, status: 200, json: async () => file } : { ok: false, status: 404, json: async () => ({}) };
  }));
});
afterEach(() => { act(() => root.unmount()); container.remove(); vi.unstubAllGlobals(); });

const mount = async () => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => { root.render(<StoreProvider><Motto /></StoreProvider>); });
  await flush();
};
const record = (motto, savedAt) => ({ version: 12, savedAt, data: { ...defaultState(), motto } });

test('first run: the browser copy is uploaded to create the file', async () => {
  localStorage.setItem('conor-os', JSON.stringify(record('from the browser', '2026-12-01T00:00:00.000Z')));
  await mount();
  expect(container.textContent).toBe('from the browser');
  await act(async () => { vi.advanceTimersByTime(500); });
  expect(file.data.motto).toBe('from the browser');
});

test('the newer copy wins', async () => {
  file = record('from the file (newer)', '2026-12-08T10:00:00.000Z');
  localStorage.setItem('conor-os', JSON.stringify(record('browser (older)', '2026-12-07T10:00:00.000Z')));
  await mount();
  expect(container.textContent).toBe('from the file (newer)');
});

test('changes save to the file; changes made elsewhere are picked up on return', async () => {
  await mount();
  act(() => container.querySelector('button').click());
  await act(async () => { vi.advanceTimersByTime(500); });
  expect(file.data.motto).toBe('changed');
  expect(JSON.parse(localStorage.getItem('conor-os')).data.motto).toBe('changed');

  // The desktop app saves something newer…
  file = record('edited in the app', new Date(Date.now() + 60000).toISOString());
  await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
  await flush();
  expect(container.textContent).toBe('edited in the app');
});

test('no server (e.g. a plain static build): still works from the browser copy', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  localStorage.setItem('conor-os', JSON.stringify(record('offline copy', '2026-12-01T00:00:00.000Z')));
  await mount();
  expect(container.textContent).toBe('offline copy');
  act(() => container.querySelector('button').click());
  expect(JSON.parse(localStorage.getItem('conor-os')).data.motto).toBe('changed');
});

test('real data beats the untouched starting data, even if that is newer', async () => {
  // e.g. the desktop app was opened first and saved the examples
  file = { ...record('example data', '2026-12-09T09:00:00.000Z'), fresh: true };
  // your existing browser data from before saving to a file (no save time at all)
  localStorage.setItem('conor-os', JSON.stringify({ version: 11, data: { ...defaultState(), motto: 'my real data' } }));
  await mount();
  expect(container.textContent).toBe('my real data');
  await act(async () => { vi.advanceTimersByTime(500); });
  expect(file.data.motto).toBe('my real data');
  expect(file.fresh).toBeUndefined();
});

test('a brand-new install saves its starting data marked fresh, until you change something', async () => {
  await mount();
  await act(async () => { vi.advanceTimersByTime(500); });
  expect(file.fresh).toBe(true);
  act(() => container.querySelector('button').click());
  await act(async () => { vi.advanceTimersByTime(500); });
  expect(file.fresh).toBeUndefined();
});

test('returning to the tab never swaps real data for fresh starting data', async () => {
  localStorage.setItem('conor-os', JSON.stringify(record('mine', '2026-12-01T00:00:00.000Z')));
  await mount();
  file = { ...record('examples', new Date(Date.now() + 60000).toISOString()), fresh: true };
  await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
  await flush();
  expect(container.textContent).toBe('mine');
});
