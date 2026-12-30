import { describe, expect, it } from 'vitest';
import { formatBoard, parseBoard } from './board.ts';
import { findSolutions } from './bruteforce.ts';
import { classify, LEVELS, solveLogically, type Level } from './logic.ts';
import { createRandom } from './random.ts';
import { PUZZLE, SOLUTION } from './samples.test-data.ts';
import { applyTransform, randomTransform } from './transform.ts';

const SAMPLES: Record<Level, string> = {
  easy: '...4......5.......1...3.....2..75..3...8.9...9.....2754.93..7...8....9.6.3.2....4',
  medium: '...7..91......62..624.......1.8.......9.67.3.4........26...5.498...........4.15..',
  hard: '...6...4..2.9...8.79.......2..5..4.89...627..1..7..39...7.1...5.8...6............',
  expert: '..28.5.6....21..49..9..4....9.........835....7...69....8....5.......2..6.3.1..8..',
  master: '.6.....59..397...2.......1.8..5.6.....2.......9.3.75...2.7.........5.8.6.4.832...',
  extreme: '....5..39.7.....8.1.8.......8..9......2...95...46..2.1........69.728.4..2.54.....',
};
/** Ma jedno rozwiązanie, ale wymaga trudniejszych technik niż nasze. */
const TOO_HARD =
  '4.2.....99.7.4.1..1...3.5.....3....884.9.....2.9.1.......8.6.2.....91..7...5.....';

describe('poziomy', () => {
  it.each(LEVELS)('rozpoznaje poziom: %s', (level) => {
    const board = parseBoard(SAMPLES[level]);
    expect(classify(board)).toBe(level);
    expect([solveLogically(board, level).board]).toEqual(findSolutions(board));
    const lower = LEVELS[LEVELS.indexOf(level) - 1];
    if (lower !== undefined) expect(solveLogically(board, lower).solved).toBe(false);
  });

  it.each(LEVELS)('przekształcenia zachowują poziom: %s', (level) => {
    const random = createRandom(level);
    for (let i = 0; i < 20; i++) {
      const changed = applyTransform(parseBoard(SAMPLES[level]), randomTransform(random));
      expect(classify(changed)).toBe(level);
    }
  });
});

describe('solveLogically', () => {
  it('opisuje całą drogę do rozwiązania', () => {
    const { solved, board, steps } = solveLogically(parseBoard(PUZZLE));
    expect(solved).toBe(true);
    expect(formatBoard(board)).toBe(SOLUTION);
    const placements = steps.flatMap((step) => step.placements);
    expect(placements).toHaveLength(PUZZLE.replace(/\d/g, '').length);
  });

  it.each([
    ['zbyt trudnej', TOO_HARD],
    ['pustej', '.'.repeat(81)],
    ['z powtórzoną cyfrą', `55${PUZZLE.slice(2)}`],
    ['z błędną cyfrą', `531${PUZZLE.slice(3)}`],
  ])('nie rozwiązuje planszy %s', (_name, text) => {
    expect(solveLogically(parseBoard(text)).solved).toBe(false);
    expect(classify(parseBoard(text))).toBeNull();
  });
});
