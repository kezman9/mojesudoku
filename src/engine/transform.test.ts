import { describe, expect, it } from 'vitest';
import { DIGITS, formatBoard, isSolved, parseBoard } from './board.ts';
import { findSolutions } from './bruteforce.ts';
import { createRandom } from './random.ts';
import { PUZZLE, SOLUTION } from './samples.test-data.ts';
import { applyTransform, randomTransform, type Transform } from './transform.ts';

const LINES = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const IDENTITY: Transform = { digits: DIGITS, rows: LINES, columns: LINES, transpose: false };

const puzzle = parseBoard(PUZZLE);
const solution = parseBoard(SOLUTION);
const firstRow = (change: Partial<Transform>): string =>
  formatBoard(applyTransform(solution, { ...IDENTITY, ...change })).slice(0, 9);

describe('applyTransform', () => {
  it('bez zmian zwraca tę samą planszę', () => {
    expect(applyTransform(puzzle, IDENTITY)).toEqual(puzzle);
  });

  // Pierwszy rząd przed zmianą: 534678912.
  it.each<[string, Partial<Transform>, string]>([
    ['zamienia cyfry', { digits: [2, 1, 3, 4, 5, 6, 7, 8, 9] }, '534678921'],
    ['przestawia rzędy', { rows: [1, 0, 2, 3, 4, 5, 6, 7, 8] }, '672195348'],
    ['przestawia kolumny', { columns: [3, 4, 5, 0, 2, 1, 6, 7, 8] }, '678543912'],
    ['zamienia rzędy z kolumnami', { transpose: true }, '561847923'],
  ])('%s', (_name, change, expected) => {
    expect(firstRow(change)).toBe(expected);
  });
});

describe('randomTransform', () => {
  it('zachowuje jedyność rozwiązania i przekształca je tak samo jak planszę', () => {
    const random = createRandom('2026');
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const transform = randomTransform(random);
      const changed = applyTransform(puzzle, transform);
      const changedSolution = applyTransform(solution, transform);
      expect(isSolved(changedSolution)).toBe(true);
      expect(findSolutions(changed)).toEqual([changedSolution]);
      seen.add(formatBoard(changed));
    }
    expect(seen.size).toBe(100);
  });

  // Zmiana tych wartości zmieniłaby opublikowane codzienne wyzwania.
  it('dla tego samego ziarna jest zawsze takie samo', () => {
    expect(randomTransform(createRandom('2026-01-01'))).toEqual({
      digits: [8, 6, 7, 2, 3, 5, 1, 4, 9],
      rows: [2, 1, 0, 4, 5, 3, 6, 8, 7],
      columns: [4, 5, 3, 7, 8, 6, 2, 1, 0],
      transpose: false,
    });
  });
});
