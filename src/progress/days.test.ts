import { describe, expect, it } from 'vitest';
import { dayOf, daysIn, monthOf, nextDay, shiftMonth, weekdayOf } from './days.ts';

it('dzień zmienia się o północy czasu lokalnego', () => {
  expect(dayOf(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
  expect(dayOf(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

it('w dni zmiany czasu też liczy się data lokalna', () => {
  // Polska: 29 marca 2026 ma 23 godziny, a 25 października 25.
  expect(dayOf(new Date(2026, 2, 29, 0, 30))).toBe('2026-03-29');
  expect(dayOf(new Date(2026, 2, 29, 23, 30))).toBe('2026-03-29');
  expect(dayOf(new Date(2026, 9, 25, 23, 30))).toBe('2026-10-25');
});

it.each([
  ['zwykły dzień', '2026-05-04', '2026-05-05'],
  ['koniec miesiąca', '2026-04-30', '2026-05-01'],
  ['koniec roku', '2026-12-31', '2027-01-01'],
  ['luty', '2026-02-28', '2026-03-01'],
  ['rok przestępny', '2028-02-28', '2028-02-29'],
  ['początek czasu letniego', '2026-03-29', '2026-03-30'],
  ['koniec czasu letniego', '2026-10-25', '2026-10-26'],
])('następny dzień: %s', (_name, day, next) => {
  expect(nextDay(day)).toBe(next);
});

describe('miesiąc w kalendarzu', () => {
  it('ma właściwą liczbę dni', () => {
    const lengths = ['2026-02', '2028-02', '2026-03', '2026-10', '2026-11'].map(
      (month) => daysIn(month).length,
    );
    expect(lengths).toEqual([28, 29, 31, 31, 30]);
    expect(daysIn('2026-12').at(-1)).toBe('2026-12-31');
  });

  it('zaczyna się we właściwym dniu tygodnia', () => {
    // 1 czerwca 2026 to poniedziałek, a 1 listopada niedziela.
    expect(weekdayOf('2026-06-01')).toBe(0);
    expect(weekdayOf('2026-11-01')).toBe(6);
  });

  it('przechodzi przez koniec roku', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(monthOf('2026-05-04')).toBe('2026-05');
  });
});
