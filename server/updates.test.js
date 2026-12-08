// @vitest-environment node
import { createRequire } from 'node:module';

const { isNewer, latestUpdate } = createRequire(import.meta.url)('../electron/updates.cjs');
const reply = (body, ok = true) => async () => ({ ok, json: async () => body });

test('version comparison', () => {
  expect(isNewer('v1.2.0', '1.1.9')).toBe(true);
  expect(isNewer('1.10.0', '1.9.0')).toBe(true);
  expect(isNewer('v1.0.0', '1.0.0')).toBe(false);
  expect(isNewer('0.9.0', '1.0.0')).toBe(false);
});

test('update check', async () => {
  expect(await latestUpdate('1.0.0', reply({ tag_name: 'v1.1.0', html_url: 'https://x/r' }))).toEqual({ version: '1.1.0', url: 'https://x/r' });
  expect(await latestUpdate('1.1.0', reply({ tag_name: 'v1.1.0' }))).toBeNull();
  expect(await latestUpdate('1.0.0', reply({ tag_name: 'v2.0.0', prerelease: true }))).toBeNull();
  expect(await latestUpdate('1.0.0', reply({}, false))).toBeUndefined();
  expect(await latestUpdate('1.0.0', async () => { throw new Error('offline'); })).toBeUndefined();
});
