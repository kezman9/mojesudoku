import { describe, expect, it } from 'vitest';
import type { Day } from './days.ts';
import {
  averageMs,
  currentStreak,
  EMPTY_PROGRESS,
  recordCompletion,
  type Progress,
} from './progress.ts';

const finish = (days: Day[]): Progress =>
  days.reduce(
    (progress, day) => recordCompletion(progress, { level: 'easy', elapsedMs: 1000, day }),
    EMPTY_PROGRESS,
  );

describe('statystyki', () => {
  it('liczy gry oraz najlepszy i średni czas osobno dla poziomów', () => {
    const day = '2026-05-04';
    let progress = EMPTY_PROGRESS;
    for (const elapsedMs of [3000, 1000, 5000]) {
      progress = recordCompletion(progress, { level: 'hard', elapsedMs, day });
    }
    progress = recordCompletion(progress, { level: 'easy', elapsedMs: 700, day });
    expect(progress.levels).toEqual({
      hard: { completed: 3, bestMs: 1000, totalMs: 9000 },
      easy: { completed: 1, bestMs: 700, totalMs: 700 },
    });
    expect(averageMs(progress.levels.hard!)).toBe(3000);
    expect(EMPTY_PROGRESS.levels).toEqual({});
  });
});

describe('seria dni', () => {
  it.each([
    ['kolejne dni', ['2026-05-04', '2026-05-05', '2026-05-06'], 3],
    ['kilka gier jednego dnia', ['2026-05-04', '2026-05-04', '2026-05-05'], 2],
    ['przerwa zaczyna serię od nowa', ['2026-05-04', '2026-05-05', '2026-05-07'], 1],
    ['zmiana miesiąca', ['2026-04-30', '2026-05-01'], 2],
    ['zmiana roku', ['2026-12-31', '2027-01-01'], 2],
    ['początek czasu letniego', ['2026-03-28', '2026-03-29', '2026-03-30'], 3],
    ['koniec czasu letniego', ['2026-10-24', '2026-10-25', '2026-10-26'], 3],
    ['cofnięty zegar nie psuje serii', ['2026-05-04', '2026-05-05', '2026-05-03'], 2],
  ])('%s', (_name, days, length) => {
    const last = days.reduce((a, b) => (a > b ? a : b));
    expect(currentStreak(finish(days), last)).toBe(length);
  });

  it('trwa do końca następnego dnia', () => {
    const progress = finish(['2026-12-30', '2026-12-31']);
    expect(currentStreak(progress, '2027-01-01')).toBe(2);
    expect(currentStreak(progress, '2027-01-02')).toBe(0);
  });

  it('bez ukończonej gry wynosi zero', () => {
    expect(currentStreak(EMPTY_PROGRESS, '2026-05-04')).toBe(0);
  });
});
