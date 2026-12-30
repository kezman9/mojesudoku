import type { Board } from './board.ts';
import { findSolutions } from './bruteforce.ts';
import { MIN_GIVENS, type GeneratedPuzzle } from './generator.ts';
import { LEVELS, solveLogically } from './logic.ts';

export type PuzzleProblem =
  | 'solutionMismatch'
  | 'notUnique'
  | 'notSolvedLogically'
  | 'wrongLevel'
  | 'solvedByLowerLevel'
  | 'tooFewGivens';

/** Sprawdza planszę obydwoma solverami. Pusta lista oznacza planszę poprawną. */
export function verifyPuzzle({ level, puzzle, solution }: GeneratedPuzzle): PuzzleProblem[] {
  const problems: PuzzleProblem[] = [];
  const solutions = findSolutions(puzzle);
  if (solutions.length !== 1) problems.push('notUnique');
  if (!solutions.some((found) => sameBoard(found, solution))) problems.push('solutionMismatch');

  const logic = solveLogically(puzzle);
  if (!logic.solved || !sameBoard(logic.board, solution)) problems.push('notSolvedLogically');
  if (logic.level !== level) problems.push('wrongLevel');
  const lower = LEVELS[LEVELS.indexOf(level) - 1];
  if (lower !== undefined && solveLogically(puzzle, lower).solved) {
    problems.push('solvedByLowerLevel');
  }

  if (puzzle.filter((value) => value !== 0).length < MIN_GIVENS[level]) {
    problems.push('tooFewGivens');
  }
  return problems;
}

const sameBoard = (a: Board, b: Board): boolean => a.every((value, cell) => value === b[cell]);
