// Saved data: upgrading old saves, day / week / month rollover, backups
import { defaultState, parseBackup, rollover } from '../store';

describe('rollover', () => {
  test('new day resets vitals and archives yesterday', () => {
    const s = defaultState(new Date(2026, 11, 7));
    s.vitals.sleep.score = 79;
    const n = rollover(s, new Date(2026, 11, 8, 0, 1));
    expect(n.vitals.sleep).toMatchObject({ value: 0, score: null, target: 8 });
    expect(n.archive.vitals.at(-1)).toMatchObject({ date: '2026-12-07', sleepScore: 79 });
  });
  test('new week clears habits; new month starts money fresh but keeps fixed costs', () => {
    const s = defaultState(new Date(2026, 11, 27));
    s.treasury.pay = [{ id: 1, date: '2026-12-04', amount: 700, source: 'Pay' }];
    const n = rollover(s, new Date(2027, 0, 1));
    expect(n.habits.every(h => h.pips.every(p => !p))).toBe(true);
    expect(n.treasury.month).toBe('2027-01');
    expect(n.treasury.pay).toEqual([]);
    expect(n.treasury.expenses.find(e => e.label === 'Rent').amount).toBe(-900);
    expect(n.treasury.expenses.find(e => e.label === 'Groceries').amount).toBe(0);
    expect(rollover(n, new Date(2027, 0, 1, 20))).toBe(n);
  });
});

describe('upgrading old saves', () => {
  test('a very old save (v1) comes through', () => {
    const data = parseBackup(JSON.stringify({ version: 1, data: {
      hero: { name: 'Conor', title: 'Dovahkiin of the Northern Reaches' },
      schedule: [{ id: 1, time: 'VII', label: 'Dawn protocol', detail: 'run & chronicle', active: true }],
      treasury: { month: 'May', income: 3200, expenses: [{ id: 2, label: 'Provisions', amount: -280 }] },
      studies: [{ id: 1, label: 'React mastery', streak: 3, progress: 61 }],
    } }));
    expect(data.hero.title).toBe('Personal dashboard');                          // old Skyrim text replaced
    expect(data.schedule[0]).toMatchObject({ time: '07:00', label: 'Morning routine', end: '08:00', days: [0, 1, 2, 3, 4, 5, 6] });
    expect(data.treasury.pay[0]).toMatchObject({ amount: 3200, source: 'Pay' });
    expect(data.treasury.expenses[0]).toMatchObject({ label: 'Groceries', fixed: false });
    expect(data.archive.learning).toHaveLength(1);                               // Learning topics kept in the archive
    expect(data.layout.flat()).toContain('weather');
  });
  test('backups that are not ours are rejected', () => {
    expect(() => parseBackup('nope')).toThrow("isn't valid JSON");
    expect(() => parseBackup('{"foo":1}')).toThrow("doesn't look like");
  });
});
