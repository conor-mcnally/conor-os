// Weekly review maths
import { bedMinutes, buildDays, clockOf, habitSummary, insights, sleepSummary, windowOf } from '../review';
import { addDays } from '../time';

test('bedtimes average across midnight', () => {
  const avg = (bedMinutes('23:30') + bedMinutes('00:30')) / 2;
  expect(clockOf(avg)).toBe('00:00');
  expect(bedMinutes('22:00')).toBe(22 * 60);
  expect(bedMinutes('01:00')).toBe(25 * 60);
});

test('Garmin wins, typed-in scores and moods fill gaps', () => {
  const days = buildDays({
    garminDays: [{ date: '2026-12-07', sleepScore: 80, bedtime: '23:40', steps: 0 }],
    vitalsArchive: [{ date: '2026-12-07', sleepScore: 60, steps: 5000 }, { date: '2026-12-06', sleepScore: 70 }],
    vitals: { sleep: { score: 75, value: 0 }, steps: { value: 0 } }, vitalsDate: '2026-12-08',
    moods: [{ date: '2026-12-08', score: 4 }],
  });
  expect(days.get('2026-12-07')).toMatchObject({ sleepScore: 80, bedtime: '23:40', steps: 5000 }); // Garmin 0 steps doesn't overwrite
  expect(days.get('2026-12-06').sleepScore).toBe(70);
  expect(days.get('2026-12-08')).toMatchObject({ sleepScore: 75, mood: 4 });
});

test('sleep summary for a week', () => {
  const days = buildDays({ garminDays: [
    { date: '2026-12-02', sleepScore: 70, bedtime: '00:30', wakeTime: '08:00', sleepHours: 7 },
    { date: '2026-12-03', sleepScore: 90, bedtime: '23:30', wakeTime: '07:00', sleepHours: 8 },
  ] });
  const s = sleepSummary(days, windowOf('2026-12-08'));
  expect(s).toMatchObject({ nights: 2, avgScore: 80, avgHours: 7.5, avgBedtime: '00:00', avgWake: '07:30', bedtimeSpread: 30 });
  expect(s.best.date).toBe('2026-12-03');
  expect(s.worst.date).toBe('2026-12-02');
  expect(s.bars).toHaveLength(7);
});

test('habit summary counts only days so far', () => {
  const habits = [{ id: 1, label: 'Run', pips: [true, false, true, false, false, false, false] }];
  const r = habitSummary(habits, '2026-12-07', { habits: [] }, windowOf('2026-12-09'), '2026-12-09');
  expect(r.rows[0]).toMatchObject({ done: 2, of: 3 });          // Mon–Wed tracked, Mon & Wed done
});

test('insights need enough nights and a real gap', () => {
  // 4 weeks: a habit done Mon/Wed/Fri; nights after those days score 85, others 70
  const start = '2026-11-09'; // Monday
  const weeks = [0, 1, 2, 3].map(w => addDays(start, 7 * w));
  const pips = [true, false, true, false, true, false, false];
  const habits = [{ id: 1, label: 'Cold plunge', pips }];
  const archive = { habits: weeks.slice(0, 3).map(week => ({ week, habits: [{ id: 1, label: 'Cold plunge', pips }] })) };
  const garminDays = [];
  for (const week of weeks) {
    for (let i = 0; i < 7; i++) {
      garminDays.push({ date: addDays(week, i + 1), sleepScore: pips[i] ? 85 : 70, bedtime: i % 2 ? '00:40' : '23:20' });
    }
  }
  const days = buildDays({ garminDays });
  const found = insights({ days, habits, week: weeks[3], archive, today: addDays(weeks[3], 6) });
  const plunge = found.find(f => f.key === 'habit-1');
  expect(plunge.text).toBe("On days you did Cold plunge, your sleep score that night averaged 85, vs 70 on days you didn't.");
  // too little data → nothing
  expect(insights({ days: buildDays({ garminDays: garminDays.slice(0, 4) }), habits, week: weeks[3], archive, today: weeks[3] })).toEqual([]);
});

test('bedtime insight works when many nights share the same time', () => {
  const garminDays = Array.from({ length: 12 }, (_, i) => ({
    date: addDays('2026-11-20', i), sleepScore: i % 2 ? 60 : 85, bedtime: i % 2 ? '02:30' : '23:30',
  }));
  const found = insights({ days: buildDays({ garminDays }), today: '2026-12-08', week: '2026-12-07' });
  // Six nights at each time: splits evenly at 02:30, so neither half is empty
  expect(found.find(f => f.key === 'bedtime').text).toBe('When you fell asleep before 02:30, your sleep score averaged 85, vs 60 when it was later.');
});
