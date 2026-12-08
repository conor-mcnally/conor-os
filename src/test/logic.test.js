// Pure logic: dates, streaks, calendar layout, module layout, emojis
import { addDays, monthRange, romanToTime, streakFrom, toMinutes, weekKey } from '../time';
import { allDayOn, layoutDay, routineOn, visibleHours, weekOf } from '../schedule';
import { addModule, cleanLayout, hiddenIds, introduceModules, moveModule, removeModule } from '../layout';
import { emojiFor, eventEmoji } from '../emoji';
import { dateKey } from '../time';

const D = (d, h = 0, m = 0) => new Date(2026, 11, d, h, m); // December 2026; the 7th is a Monday

describe('time', () => {
  test('weeks start on Monday, across year ends too', () => {
    expect(weekKey(D(13, 23))).toBe('2026-12-07');
    expect(weekKey(new Date(2027, 0, 2))).toBe('2026-12-28');
  });
  test('streaks survive until a whole day is missed', () => {
    const today = D(8, 10);
    expect(streakFrom(['2026-12-08', '2026-12-07'], today)).toBe(2);
    expect(streakFrom(['2026-12-07', '2026-12-06'], today)).toBe(2);
    expect(streakFrom(['2026-12-06'], today)).toBe(0);
  });
  test('helpers', () => {
    expect(romanToTime('XIV')).toBe('14:00');
    expect(toMinutes('14:30')).toBe(870);
    expect(toMinutes('25:00')).toBeNull();
    expect(monthRange('2026-02')).toEqual({ first: '2026-02-01', last: '2026-02-28' });
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('schedule', () => {
  test('routine blocks only on their weekdays', () => {
    const routine = [{ id: 1, time: '18:00', end: '19:00', label: 'Gym', days: [0, 2, 4] }, { id: 2, time: '07:00', end: '', label: 'Run' }];
    expect(routineOn(routine, D(7)).map(r => r.title)).toEqual(['Gym', 'Run']);
    expect(routineOn(routine, D(8)).map(r => r.title)).toEqual(['Run']);
  });
  test('overlapping items share the width', () => {
    const ev = (id, s, e) => ({ id, title: id, start: s, end: e });
    const cols = Object.fromEntries(layoutDay([ev('a', D(8, 9), D(8, 10)), ev('b', D(8, 9, 30), D(8, 11)), ev('c', D(8, 14), D(8, 15))], D(8))
      .map(p => [p.item.id, [p.col, p.cols]]));
    expect(cols).toEqual({ a: [0, 2], b: [1, 2], c: [0, 1] });
  });
  test('all-day events, visible hours, weeks', () => {
    expect(allDayOn([{ id: 'x', allDay: true, start: D(8), end: D(9) }], D(9))).toHaveLength(0);
    expect(visibleHours([[]])).toEqual([7, 22]);
    expect(weekOf(D(13)).map(dateKey)[0]).toBe('2026-12-07');
  });
});

describe('module layout', () => {
  const base = [['weather', 'habits'], ['schedule'], ['goals', 'money']];
  test('move, remove, add', () => {
    expect(moveModule(base, 'habits', 'up')).toEqual([['habits', 'weather'], ['schedule'], ['goals', 'money']]);
    expect(moveModule(base, 'money', 'left')).toEqual([['weather', 'habits'], ['schedule', 'money'], ['goals']]);
    expect(moveModule(base, 'weather', 'left')).toBe(base);
    expect(hiddenIds(removeModule(base, 'money'))).toContain('money');
    expect(addModule(base, 'tasks', 1)[1]).toEqual(['schedule', 'tasks']);
  });
  test('clean and introduce new modules once', () => {
    expect(cleanLayout([['habits', 'nope', 'habits'], ['tasks']])).toEqual([['habits'], ['tasks'], []]);
    const old = [['habits'], ['schedule'], ['goals']];
    expect(introduceModules(old, 10)).toEqual([['weather', 'habits'], ['schedule'], ['review', 'countdowns', 'goals']]);
    expect(introduceModules(old, 11)).toEqual([['habits'], ['schedule'], ['review', 'goals']]);
    expect(introduceModules(old, 12)).toBe(old);
  });
});

describe('emojis', () => {
  test.each([['Morning run', '🏃'], ['Cold plunge', '🧊'], ['No alcohol', '🚫'], ['Bed by 11', '😴'], ['Something odd', '⭐']])(
    'habit %s → %s', (name, emoji) => expect(emojiFor(name)).toBe(emoji));
  test.each([['Mum’s birthday', '🎂'], ['Ibiza trip', '✈️'], ['Dentist', '📅']])(
    'event %s → %s', (name, emoji) => expect(eventEmoji(name)).toBe(emoji));
});

describe('streaks from other apps', () => {
  test('duolingo: live until a whole day is missed; dots from the streak days', async () => {
    const { summarise } = await import('../streaks');
    const now = D(8, 10);
    const s = summarise('duolingo', { streak: 5, start: '2026-12-03', end: '2026-12-07' }, now);
    expect([s.streak, s.doneToday, s.days.has('2026-12-03'), s.days.has('2026-12-08')]).toEqual([5, false, true, false]);
    expect(summarise('duolingo', { streak: 5, start: '2026-12-01', end: '2026-12-06' }, now).streak).toBe(0);
    expect(summarise('duolingo', { streak: 1, start: '2026-12-08', end: '2026-12-08' }, now).doneToday).toBe(true);
  });
  test('chess: counts days played in a row', async () => {
    const { summarise } = await import('../streaks');
    const s = summarise('chess', { days: ['2026-12-01', '2026-12-06', '2026-12-07', '2026-12-08'] }, D(8, 10));
    expect([s.streak, s.doneToday]).toEqual([3, true]);
  });
});
