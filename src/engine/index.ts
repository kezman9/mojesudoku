/** Solvery, klasyfikator trudności i generator. Opis: docs/SILNIK.md */
export {
  BOXES,
  boxOf,
  columnOf,
  COLUMNS,
  DIGITS,
  formatBoard,
  isSolved,
  parseBoard,
  rowOf,
  ROWS,
} from './board.ts';
export type { Board, CellIndex, CellValue, Digit } from './board.ts';
export { digitsIn, maskOf, PEERS, UNITS } from './candidates.ts';
export type { DigitMask, Unit } from './candidates.ts';
export { findSolutions } from './bruteforce.ts';
export { generatePuzzle, MIN_GIVENS, tryGenerate } from './generator.ts';
export type { GeneratedPuzzle } from './generator.ts';
export { stepsToNextDigit } from './hint.ts';
export { classify, LEVELS, solveLogically } from './logic.ts';
export type { Level, LogicResult } from './logic.ts';
export { createRandom, randomInt, shuffle } from './random.ts';
export type { Random } from './random.ts';
export type { Elimination, Placement, Step, TechniqueId, UnitId } from './step.ts';
export { applyTransform, randomTransform } from './transform.ts';
export type { Transform } from './transform.ts';
export { verifyPuzzle } from './verify.ts';
export type { PuzzleProblem } from './verify.ts';
