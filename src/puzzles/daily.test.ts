import { describe, expect, it } from 'vitest';
import { formatBoard, LEVELS, verifyPuzzle } from '#engine';
import { dailyPuzzle } from './daily.ts';

const daily = (date: string, level: (typeof LEVELS)[number]): string =>
  formatBoard(dailyPuzzle(date, level).puzzle);

describe('codzienne wyzwanie', () => {
  it('dla tej samej daty i poziomu jest takie samo', () => {
    expect(daily('2026-05-04', 'medium')).toBe(daily('2026-05-04', 'medium'));
  });

  it('jest inne każdego dnia i na każdym poziomie', () => {
    const days = Array.from({ length: 28 }, (_, i) => `2026-02-${String(i + 1).padStart(2, '0')}`);
    const puzzles = days.flatMap((day) => LEVELS.map((level) => daily(day, level)));
    expect(new Set(puzzles).size).toBe(28 * LEVELS.length);
  });

  it('jest poprawną planszą swojego poziomu', () => {
    for (const level of LEVELS) expect(verifyPuzzle(dailyPuzzle('2026-05-04', level))).toEqual([]);
  });

  // Zmiana którejkolwiek z tych plansz oznacza zmianę wyzwań z przeszłości.
  it('nie zmienia się między wersjami aplikacji', () => {
    expect(LEVELS.map((level) => daily('2026-01-01', level))).toMatchInlineSnapshot(`
      [
        "...3..2745.784.91.93...76.5.4....7.26.9...54...8.64.3...26..3577..4.3.9...6..5.2.",
        "..2.68.79.8..942.6....27....549.....3.9.4.5..67...13..2.5....8...7.159..4...8....",
        "3.1.9..8.....82.....4.......1.9......5.6.3.4......1..5.458....6....4...2.....57..",
        "......1..9.43.78....38........7....9..9..2...17...4......6....5.4...9723.8..2....",
        "....17....4.59.2..5....3.86.32...4..7..3..........25.....95...2.5.6..89..81......",
        "98...1...25..9.43.........2..92.........765...1.3...7...68.......7.4..2.125......",
      ]
    `);
  });
});
