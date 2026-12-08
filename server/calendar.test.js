// @vitest-environment node
import { createRequire } from 'node:module';

const { eventsBetween } = createRequire(import.meta.url)('./calendar.js');

const ics = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:test',
  'BEGIN:VEVENT', 'UID:standup', 'SUMMARY:Standup', 'DTSTART:20261006T093000', 'DTEND:20261006T094500',
  'RRULE:FREQ=WEEKLY;BYDAY=TU', 'EXDATE:20261215T093000', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:standup', 'RECURRENCE-ID:20261208T093000', 'SUMMARY:Standup (moved)',
  'DTSTART:20261208T110000', 'DTEND:20261208T111500', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:allday', 'SUMMARY:Birthday', 'DTSTART;VALUE=DATE:20261208', 'DTEND;VALUE=DATE:20261209', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:x', 'SUMMARY:Cancelled', 'STATUS:CANCELLED', 'DTSTART:20261208T150000', 'DTEND:20261208T160000', 'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');
const cal = { id: 'c', name: 'Test', color: '#123456' };
const day = (d) => [new Date(2026, 11, d), new Date(2026, 11, d + 1)];
const titles = (d) => eventsBetween(ics, ...day(d), cal).map(e => e.title).sort();

test('repeats, moved and skipped repeats, all-day, cancelled', () => {
  expect(titles(1)).toEqual(['Standup']);
  expect(titles(8)).toEqual(['Birthday', 'Standup (moved)']);
  expect(titles(15)).toEqual([]);
  expect(eventsBetween('junk', ...day(8), cal)).toEqual([]);
});
