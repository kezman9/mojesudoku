import { expect, it } from 'vitest';
import { parseBoard, ROWS, type Board } from './board.ts';
import { applyStep, createCandidateGrid } from './candidates.ts';
import { confine, gridWith } from './candidates.test-data.ts';
import { stepHolds, stepsToNextDigit } from './hint.ts';
import { LEVEL_TECHNIQUES, LEVELS, solveLogically } from './logic.ts';
import { createRandom } from './random.ts';
import { PUZZLE, randomPuzzle, SOLUTION } from './samples.test-data.ts';
import { xWing } from './techniques/xWing.ts';
import { xyWing } from './techniques/xyWing.ts';

const techniques = LEVELS.flatMap((level) => LEVEL_TECHNIQUES[level]);

it('na łatwej planszy od razu wpisuje poprawną cyfrę', () => {
  const steps = stepsToNextDigit(parseBoard(PUZZLE))!;
  expect(steps).toHaveLength(1);
  const [{ cell, digit }] = steps[0]!.placements as [{ cell: number; digit: number }];
  expect(digit).toBe(parseBoard(SOLUTION)[cell]);
});

it('zwraca null, gdy żadnej cyfry nie da się ustalić', () => {
  expect(stepsToNextDigit(parseBoard('.'.repeat(81)))).toBeNull();
  expect(stepsToNextDigit(parseBoard(SOLUTION))).toBeNull();
});

it('rozpoznaje każdy krok znaleziony przez techniki', () => {
  const random = createRandom('hint');
  const missed: unknown[] = [];
  for (let i = 0; i < 40; i++) {
    let grid = createCandidateGrid(randomPuzzle(random).puzzle);
    for (const step of solveLogically(grid.cells).steps) {
      for (const technique of techniques) {
        const found = technique(grid);
        if (found !== null && !stepHolds(grid, found)) missed.push(found);
      }
      grid = applyStep(grid, step);
    }
  }
  expect(missed).toEqual([]);
}, 30_000);

it('odrzuca krok, którego wzorca nie ma na planszy', () => {
  const rows = confine(5, ROWS[4]!, [37, 43], confine(5, ROWS[0]!, [1, 7]));
  expect(stepHolds(confine(5, ROWS[0]!, [1, 7]), xWing(rows)!)).toBe(false);
  const wing = xyWing(gridWith({ 0: [1, 2], 4: [1, 3], 36: [2, 3] }))!;
  expect(stepHolds(gridWith({ 0: [1, 2], 4: [1, 3], 36: [2, 3, 4] }), wing)).toBe(false);
});

it('prowadzi do rozwiązania i podaje tylko potrzebne kroki', () => {
  const random = createRandom('hint path');
  let shortened = 0;
  let longest = 0;
  for (let i = 0; i < 40; i++) {
    const { puzzle, solution } = randomPuzzle(random);
    if (!solveLogically(puzzle).solved) continue;
    let board: Board = puzzle;
    for (let steps = stepsToNextDigit(board); steps !== null; steps = stepsToNextDigit(board)) {
      let grid = createCandidateGrid(board);
      const valid = steps.every((step) => {
        const holds = stepHolds(grid, step);
        grid = applyStep(grid, step);
        return holds;
      });
      expect(valid).toBe(true);
      longest = Math.max(longest, steps.length);
      const all = solveLogically(board).steps.findIndex((step) => step.placements.length > 0) + 1;
      if (steps.length < all) shortened++;
      board = grid.cells;
    }
    expect(board).toEqual(solution);
  }
  expect(longest).toBeGreaterThan(1);
  expect(shortened).toBeGreaterThan(0);
}, 30_000);
