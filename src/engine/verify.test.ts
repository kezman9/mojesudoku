import { expect, it } from 'vitest';
import type { Board, CellValue } from './board.ts';
import { MIN_GIVENS, tryGenerate, type GeneratedPuzzle } from './generator.ts';
import { createRandom } from './random.ts';
import { verifyPuzzle } from './verify.ts';

const hard = tryGenerate(createRandom('hard-0'), 'hard')!;
const easy = tryGenerate(createRandom('easy-0'), 'easy')!;

const withCell = (board: Board, cell: number, value: CellValue): Board =>
  board.map((old, i) => (i === cell ? value : old));

it('przyjmuje poprawną planszę', () => {
  expect(verifyPuzzle(hard)).toEqual([]);
});

it.each<[string, GeneratedPuzzle, string[]]>([
  ['za niski poziom', { ...hard, level: 'extreme' }, ['wrongLevel', 'solvedByLowerLevel']],
  ['za wysoki poziom', { ...hard, level: 'medium' }, ['wrongLevel', 'tooFewGivens']],
  [
    'wiele rozwiązań',
    { ...easy, puzzle: easy.puzzle.map(() => 0) },
    ['notUnique', 'solutionMismatch', 'notSolvedLogically', 'tooFewGivens'],
  ],
  [
    'cudze rozwiązanie',
    { ...easy, solution: hard.solution },
    ['solutionMismatch', 'notSolvedLogically'],
  ],
])('wykrywa: %s', (_name, generated, problems) => {
  expect(verifyPuzzle(generated)).toEqual(problems);
});

it('wykrywa zbyt mało cyfr startowych', () => {
  // Generator łatwego poziomu kończy dokładnie na progu, więc każda kolejna luka go przekracza.
  const given = easy.puzzle.findIndex((value) => value !== 0);
  expect(MIN_GIVENS.easy).toBe(38);
  expect(verifyPuzzle({ ...easy, puzzle: withCell(easy.puzzle, given, 0) })).toContain(
    'tooFewGivens',
  );
});
