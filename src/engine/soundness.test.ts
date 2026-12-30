import { expect, it } from 'vitest';
import { formatBoard, type Board } from './board.ts';
import { applyStep, createCandidateGrid, maskOf } from './candidates.ts';
import { LEVEL_TECHNIQUES, LEVELS, solveLogically } from './logic.ts';
import { createRandom } from './random.ts';
import { randomPuzzle } from './samples.test-data.ts';
import type { Step, TechniqueId } from './step.ts';

/** Czy krok jest zgodny z rozwiązaniem i coś zmienia na planszy. */
function isSound(step: Step, candidates: readonly number[], solution: Board): boolean {
  return (
    step.placements.length + step.eliminations.length > 0 &&
    step.placements.every(({ cell, digit }) => digit === solution[cell]) &&
    step.eliminations.every(
      ({ cell, digit }) =>
        digit !== solution[cell] && (candidates[cell]! & maskOf(digit)) !== 0,
    )
  );
}

it('żadna technika nie skreśla cyfry z rozwiązania', () => {
  const techniques = LEVELS.flatMap((level) => LEVEL_TECHNIQUES[level]);
  const checked = new Set<TechniqueId>();
  const unsound: { puzzle: string; step: Step }[] = [];
  const random = createRandom('soundness');
  for (let i = 0; i < 150; i++) {
    const { puzzle, solution } = randomPuzzle(random);
    let grid = createCandidateGrid(puzzle);
    // Na każdym etapie sprawdzamy wszystkie techniki, a nie tylko tę, którą wybrałby solver.
    for (const step of solveLogically(puzzle).steps) {
      for (const technique of techniques) {
        const found = technique(grid);
        if (found === null) continue;
        if (!isSound(found, grid.candidates, solution)) {
          unsound.push({ puzzle: formatBoard(puzzle), step: found });
        }
        checked.add(found.technique);
      }
      grid = applyStep(grid, step);
    }
  }
  expect(unsound).toEqual([]);
  expect(checked.size).toBe(techniques.length);
}, 30_000);
