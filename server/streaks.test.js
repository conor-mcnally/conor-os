// @vitest-environment node
// Duolingo and Chess.com streaks, with the two sites faked
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { streakFor, gameDays, currentRun, cleanUsername } = require('./streaks.js');

const t = (y, m, d, h = 12) => Math.floor(new Date(y, m - 1, d, h).getTime() / 1000);
const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));
const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; vi.useRealTimers(); });

test('helpers', () => {
  expect(gameDays([{ end_time: t(2026, 12, 8, 9) }, { end_time: t(2026, 12, 8, 20) }, { end_time: t(2026, 12, 6) }]))
    .toEqual(['2026-12-08', '2026-12-06']);
  expect(currentRun(['2026-12-07', '2026-12-06', '2026-12-04'], '2026-12-08')).toEqual(['2026-12-07', '2026-12-06']);
  expect(currentRun(['2026-12-06'], '2026-12-08')).toEqual([]);
  expect(cleanUsername(' Hikaru ')).toBe('Hikaru');
  expect(() => cleanUsername('../etc')).toThrow(/valid username/);
});

test('duolingo: reads the current streak', async () => {
  global.fetch = vi.fn(() => json({ users: [{ username: 'Conor', streak: 41, streakData: { currentStreak: { length: 42, startDate: '2026-10-28', endDate: '2026-12-08' } } }] }));
  expect(await streakFor('duolingo', 'conor-duo-test')).toEqual({ username: 'Conor', streak: 42, start: '2026-10-28', end: '2026-12-08' });
  global.fetch = vi.fn(() => json({ users: [] }));
  await expect(streakFor('duolingo', 'nobody-here')).rejects.toThrow(/No Duolingo user/);
});

test('chess: follows a run back across months', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 3, 15));
  const base = 'https://api.chess.com/pub/player/runner/games';
  const pages = {
    [`${base}/archives`]: { archives: [`${base}/2026/10`, `${base}/2026/11`, `${base}/2026/12`] },
    // Played 1–3 Dec, all of November, and 31 Oct; not 30 Oct
    [`${base}/2026/12`]: { games: [1, 2, 3].map(d => ({ end_time: t(2026, 12, d) })) },
    [`${base}/2026/11`]: { games: Array.from({ length: 30 }, (_, i) => ({ end_time: t(2026, 11, i + 1) })) },
    [`${base}/2026/10`]: { games: [{ end_time: t(2026, 10, 31) }, { end_time: t(2026, 10, 20) }] },
  };
  global.fetch = vi.fn(url => (pages[url] ? json(pages[url]) : json({}, 404)));
  const { days } = await streakFor('chess', 'Runner');
  expect(days).toHaveLength(34);
  expect(days[0]).toBe('2026-10-31');
  expect(days.at(-1)).toBe('2026-12-03');
  await expect(streakFor('chess', 'ghost')).rejects.toThrow(/No Chess.com user/);
  await expect(streakFor('myspace', 'x')).rejects.toThrow(/Unknown/);
});
